// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LiveFeedbackContext } from "@/lib/live/live-feedback";

const context: LiveFeedbackContext = {
  timerMode: "countdown",
  durationSeconds: 300,
  endBehavior: "hold",
  templateId: "obs-break-timer",
  uiLocale: "en",
  linkId: "0123456789abcdef0123456789abcdef",
};
const send = vi.fn<typeof fetch>();
const bodies = () => send.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));

// A fresh module stands in for a page reload.
async function load() {
  vi.resetModules();
  return import("@/lib/live/live-feedback-client");
}

describe("live feedback client", () => {
  beforeEach(() => {
    window.localStorage.clear();
    send.mockReset().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", send);
    window.gtag = vi.fn();
  });

  afterEach(() => {
    delete window.gtag;
    vi.unstubAllGlobals();
  });

  it("asks twice at most when ignored", async () => {
    let client = await load();
    expect(client.shouldAskLiveFeedback()).toBe(true);
    client.markLiveFeedbackShown(context.linkId);
    client = await load();
    expect(client.shouldAskLiveFeedback()).toBe(true);
    client.markLiveFeedbackShown(context.linkId);
    client = await load();
    expect(client.shouldAskLiveFeedback()).toBe(false);
  });

  it("never asks again after a skip or an answer, even if saving failed", async () => {
    (await load()).markLiveFeedbackSkipped("use_case", context.linkId);
    expect((await load()).shouldAskLiveFeedback()).toBe(false);

    window.localStorage.clear();
    send.mockRejectedValue(new Error("offline"));
    const client = await load();
    await expect(client.submitLiveUseCase("other", context)).resolves.toBe(false);
    expect((await load()).shouldAskLiveFeedback()).toBe(false);
  });

  it("works without storage for the life of the page", async () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    const client = await load();
    expect(client.shouldAskLiveFeedback()).toBe(true);
    client.markLiveFeedbackSkipped("use_case", context.linkId);
    expect(client.shouldAskLiveFeedback()).toBe(false);
  });

  it("reports only the selected use case to analytics and sends details to the feedback endpoint", async () => {
    const client = await load();
    await client.submitLiveUseCase("intermission", context);
    await client.submitLiveFeedback(
      { painPoint: "secret words", contact: "me@example.test" },
      context,
    );

    expect(vi.mocked(window.gtag!).mock.calls).toEqual([
      ["event", "live_link_use_case_answered", { useCase: "intermission" }],
    ]);
    expect(bodies()).toEqual([
      { kind: "use_case", useCase: "intermission", context },
      { kind: "feedback", painPoint: "secret words", contact: "me@example.test", context },
    ]);
    expect(send.mock.calls[0][1]).toMatchObject({ keepalive: true });
  });

  it("sends the second answer only after the first has finished", async () => {
    let finishFirst: (response: Response) => void = () => undefined;
    send.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)));
    const client = await load();
    void client.submitLiveUseCase("other", context);
    const second = client.submitLiveFeedback({ painPoint: "x", contact: "" }, context);
    await Promise.resolve();
    expect(send).toHaveBeenCalledTimes(1);

    finishFirst(new Response("{}", { status: 502 }));
    await expect(second).resolves.toBe(true);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("sends nothing when both answers are empty", async () => {
    const client = await load();
    await expect(
      client.submitLiveFeedback({ painPoint: " ", contact: "" }, context),
    ).resolves.toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("does not send prompt or skip events to gtag", async () => {
    const client = await load();
    client.markLiveFeedbackShown(context.linkId);
    client.markLiveFeedbackSkipped("feedback", context.linkId);

    expect(window.gtag).not.toHaveBeenCalled();
  });

  describe("pvuv", () => {
    const pvuvEvents = () =>
      vi.mocked(window.pvuv!).mock.calls.map(([, name, props]) => [name, props]);

    beforeEach(() => {
      vi.stubEnv("NODE_ENV", "production");
      window.pvuv = vi.fn<(...args: unknown[]) => void>();
    });

    afterEach(() => {
      vi.unstubAllEnvs();
      delete window.pvuv;
    });

    it("gets the prompt, the skip and the answer with the link number", async () => {
      const client = await load();
      client.markLiveFeedbackShown(context.linkId);
      client.markLiveFeedbackSkipped("use_case", context.linkId);
      client.markLiveFeedbackSkipped("feedback", context.linkId);
      await client.submitLiveUseCase("pre_stream", context);

      expect(pvuvEvents()).toEqual([
        ["live_link_question_shown", { linkId: context.linkId }],
        ["live_link_question_skipped", { step: "use_case", linkId: context.linkId }],
        ["live_link_question_skipped", { step: "feedback", linkId: context.linkId }],
        ["live_link_use_case_answered", { useCase: "pre_stream", linkId: context.linkId }],
      ]);
      expect(vi.mocked(window.gtag!).mock.calls).toEqual([
        ["event", "live_link_use_case_answered", { useCase: "pre_stream" }],
      ]);
    });

    it("leaves out the link number when there is none, and never sends the written answers", async () => {
      const client = await load();
      client.markLiveFeedbackShown(null);
      await client.submitLiveUseCase("other", { ...context, linkId: null });
      await client.submitLiveFeedback(
        { painPoint: "secret words", contact: "me@example.test" },
        context,
      );

      expect(pvuvEvents()).toEqual([
        ["live_link_question_shown", {}],
        ["live_link_use_case_answered", { useCase: "other" }],
      ]);
      expect(JSON.stringify(vi.mocked(window.pvuv!).mock.calls)).not.toMatch(
        /secret words|example\.test/,
      );
    });
  });
});
