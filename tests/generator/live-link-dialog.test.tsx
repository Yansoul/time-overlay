// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("posthog-js", () => ({ default: { capture: vi.fn() } }));
import posthog from "posthog-js";

import { LiveLinkDialog } from "@/components/generator/live-link-dialog";
import { createGeneratorSettings } from "@/lib/generator/defaults";
import type { GeneratorSettings } from "@/lib/generator/types";

let root: Root;
let container: HTMLDivElement;
const onClose = vi.fn();
const onUnlockPro = vi.fn();
const writeText = vi.fn();

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function renderDialog({
  open = true,
  settings = createGeneratorSettings(),
  isPro = false,
  locale = "en",
}: {
  open?: boolean;
  settings?: GeneratorSettings;
  isPro?: boolean;
  locale?: string;
} = {}) {
  await act(async () => {
    root.render(
      <LiveLinkDialog
        open={open}
        settings={settings}
        isPro={isPro}
        locale={locale}
        onClose={onClose}
        onUnlockPro={onUnlockPro}
      />,
    );
  });
}

function button(label: string): HTMLButtonElement {
  const match = [...container.querySelectorAll("button")].find(
    (element) => element.textContent?.trim() === label,
  );
  if (!match) {
    throw new Error(`Button not found: ${label}`);
  }
  return match;
}

function linkInput(): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>("input[readonly]");
  if (!input) {
    throw new Error("Link input not found");
  }
  return input;
}

describe("LiveLinkDialog", () => {
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    delete window.gtag;
    vi.clearAllMocks();
  });

  it("renders nothing while closed", async () => {
    await renderDialog({ open: false });

    expect(container.innerHTML).toBe("");
  });

  it("opens on countdown with the generator duration in the link", async () => {
    await renderDialog({
      settings: createGeneratorSettings({ timer: { durationSeconds: 45 } }),
    });

    expect(linkInput().value).toContain("/live?v=1&mode=countdown&duration=45&");
    expect(container.textContent).toContain("Live timer for OBS");
  });

  it("blocks an until time in the past and disables copy", async () => {
    await renderDialog();

    await act(async () => button("Count down to a time").click());
    const until = container.querySelector<HTMLInputElement>(
      'input[type="datetime-local"]',
    );
    if (!until) {
      throw new Error("Until input not found");
    }
    await act(async () => setInputValue(until, "2020-01-01T00:00"));

    expect(container.textContent).toContain("Pick a time in the future.");
    expect(button("Copy").disabled).toBe(true);
    expect(button("Preview in a new tab").disabled).toBe(true);
  });

  it("resets an ending message to hold when switching to count up", async () => {
    await renderDialog();

    const endSelect = container.querySelector<HTMLSelectElement>("select");
    if (!endSelect) {
      throw new Error("End behavior select not found");
    }
    await act(async () => {
      endSelect.value = "message";
      endSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => button("Count up").click());

    expect(new URL(linkInput().value).searchParams.get("end")).toBe("hold");
    expect(new URL(linkInput().value).searchParams.get("message")).toBeNull();
  });

  it("locks a Pro template for a free user and calls onUnlockPro", async () => {
    await renderDialog({
      settings: createGeneratorSettings({
        templateId: "editor-amber-timecode",
      }),
      isPro: false,
    });

    expect(container.textContent).toContain("is a Pro template");
    expect(container.querySelector("input[readonly]")).toBeNull();
    await act(async () => button("Unlock Pro").click());
    expect(onUnlockPro).toHaveBeenCalledTimes(1);
  });

  it("adds the license for a Pro user with a stored token", async () => {
    window.localStorage.setItem(
      "timeoverlay.pro.v1",
      JSON.stringify({ token: "v1.test.token", savedAt: Date.now() }),
    );
    await renderDialog({
      settings: createGeneratorSettings({
        templateId: "editor-amber-timecode",
      }),
      isPro: true,
    });

    expect(linkInput().value).toContain("license=v1.test.token");
  });

  it("uses the Simplified Chinese copy for zh-hans", async () => {
    await renderDialog({ locale: "zh-hans" });

    expect(container.textContent).toContain("OBS 实时计时器");
    expect(container.textContent).toContain("你的链接");
    expect(container.textContent).toContain("复制");
  });

  it("copies the link and shows the copied state", async () => {
    await renderDialog();

    await act(async () => button("Copy").click());

    expect(writeText).toHaveBeenCalledWith(linkInput().value);
    expect(container.textContent).toContain("Copied");
  });

  function copiedLinkIds() {
    return writeText.mock.calls.map(([link]) =>
      new URL(link as string).searchParams.get("lid"),
    );
  }

  function copiedEvents() {
    return vi
      .mocked(posthog.capture)
      .mock.calls.filter(([name]) => name === "live_link_copied")
      .map(([, properties]) => properties);
  }

  it("keeps one link number across repeat copies, new settings and reopening", async () => {
    await renderDialog();
    await act(async () => button("Copy").click());
    await act(async () => button("Count up").click());
    await act(async () => button("Copied").click());
    await renderDialog({ open: false });
    await renderDialog();
    await act(async () => button("Copy").click());

    const ids = copiedLinkIds();
    expect(ids).toHaveLength(3);
    expect(ids[0]).toMatch(/^[0-9a-f]{32}$/);
    expect(new Set(ids).size).toBe(1);
    expect(copiedEvents().map((event) => event?.linkId)).toEqual(ids);
    // The second copy is a count up, which has no length.
    expect(copiedEvents()[1]).toMatchObject({ mode: "countup", durationSeconds: undefined });
  });

  it("sends the number to PostHog only, and never the link itself", async () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    await renderDialog({
      settings: createGeneratorSettings({ timer: { durationSeconds: 45 } }),
    });
    await act(async () => button("Copy").click());

    const [event] = copiedEvents();
    expect(event).toEqual({
      mode: "countdown",
      durationSeconds: 45,
      templateId: expect.any(String),
      endBehavior: "hold",
      resolution: expect.any(String),
      isPro: false,
      proTemplate: false,
      linkId: copiedLinkIds()[0],
    });
    expect(JSON.stringify(gtag.mock.calls)).not.toContain(copiedLinkIds()[0]);
  });

  it("still copies when analytics throws", async () => {
    vi.mocked(posthog.capture).mockImplementation(() => {
      throw new Error("analytics broken");
    });
    await renderDialog();
    await act(async () => button("Copy").click());
    vi.mocked(posthog.capture).mockReset();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("Copied");
  });

  describe("question after copying", () => {
    const send = vi.fn<typeof fetch>();
    const names = () =>
      vi.mocked(posthog.capture).mock.calls.map(([name]) => name as string);
    const sent = () => send.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    const has = (text: string) => container.textContent?.includes(text) ?? false;
    const wait = (ms: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
      });
    const copyLink = async () => {
      await act(async () => button("Copy").click());
      await wait(400);
    };
    const type = async (selector: string, value: string) => {
      const field = container.querySelector<HTMLTextAreaElement | HTMLInputElement>(selector)!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set?.call(
          field,
          value,
        );
        field.dispatchEvent(new Event("input", { bubbles: true }));
      });
      return field;
    };
    const contactSelector = 'input[placeholder^="Email"]';

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      vi.resetModules();
      send.mockResolvedValue(new Response("{}"));
      vi.stubGlobal("fetch", send);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      send.mockReset();
    });

    // The "done" memory lives in the module, so each case mounts a fresh copy.
    async function open(locale = "en") {
      const fresh = await import("@/components/generator/live-link-dialog");
      const render = (isOpen: boolean) =>
        act(async () =>
          root.render(
            <fresh.LiveLinkDialog
              isPro={false}
              locale={locale}
              onClose={onClose}
              onUnlockPro={onUnlockPro}
              open={isOpen}
              settings={createGeneratorSettings({ timer: { durationSeconds: 45 } })}
            />,
          ),
        );
      await render(true);
      return render;
    }

    it("appears 0.4 seconds after a copy without taking focus", async () => {
      await open();
      button("Copy").focus();
      await act(async () => button("Copy").click());
      expect(container.querySelector('[role="status"]')?.textContent).toContain(
        "one optional question",
      );
      await wait(399);
      expect(has("What's this timer for?")).toBe(false);
      await wait(1);

      const group = container.querySelector('[role="group"]')!;
      expect(group.closest('[data-clarity-mask="true"]')).not.toBeNull();
      const name = document.getElementById(group.getAttribute("aria-labelledby")!);
      expect(name?.textContent).toBe("What's this timer for?");
      expect([...group.querySelectorAll("button")].map((item) => item.textContent)).toEqual([
        "Before going live",
        "Break",
        "Game or challenge",
        "Talk or event",
        "Other",
        "Skip",
      ]);
      expect(document.activeElement).toBe(button("Copied"));
      expect(names().filter((name) => name === "live_link_question_shown")).toHaveLength(1);
    });

    it("stays away when the copy has to be done by hand", async () => {
      writeText.mockRejectedValueOnce(new Error("denied"));
      await open();
      await act(async () => button("Copy").click());
      await wait(1000);
      expect(has("Press Ctrl+C")).toBe(true);
      expect(has("What's this timer for?")).toBe(false);
      expect(names()).not.toContain("live_link_question_shown");
    });

    it("saves the choice with the copied settings, then sends the optional answers", async () => {
      await open();
      await copyLink();
      await act(async () => button("Count up").click());
      await act(async () => button("Break").click());

      const painPoint = container.querySelector("textarea");
      expect(document.activeElement).toBe(painPoint);
      expect(painPoint?.dataset.clarityMask).toBe("true");
      expect(painPoint?.className).toContain("ph-no-capture");
      expect(sent()[0]).toMatchObject({
        kind: "use_case",
        useCase: "intermission",
        context: { timerMode: "countdown", durationSeconds: 45, uiLocale: "en" },
      });
      expect(container.querySelector('a[href="/privacy"]')?.getAttribute("target")).toBe(
        "_blank",
      );

      const field = await type("textarea", "Too small");
      await type(contactSelector, "me@example.test");
      await act(async () => {
        field.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true }),
        );
      });
      expect(sent()[1]).toMatchObject({
        kind: "feedback",
        painPoint: "Too small",
        contact: "me@example.test",
        company: "",
      });
      expect(document.activeElement?.textContent).toBe("Thanks for telling us.");
      expect(JSON.stringify(vi.mocked(posthog.capture).mock.calls)).not.toMatch(
        /Too small|example\.test/,
      );
    });

    it("moves on without an error when saving fails", async () => {
      send.mockRejectedValue(new Error("offline"));
      await open();
      await copyLink();
      await act(async () => button("Other").click());
      await type("textarea", "x");
      await act(async () => button("Send").click());
      await wait(0);
      expect(has("Thanks for telling us.")).toBe(true);
      expect(container.querySelector('[role="alert"]')).toBeNull();
    });

    it("treats an empty send as a skip and returns focus to Copy", async () => {
      await open();
      await copyLink();
      await act(async () => button("Other").click());
      await act(async () => button("Send").click());

      expect(sent()).toHaveLength(1);
      expect(has("most annoying")).toBe(false);
      expect(has("Thanks")).toBe(false);
      expect(document.activeElement).toBe(button("Copied"));
      expect(posthog.capture).toHaveBeenCalledWith("live_link_question_skipped", {
        step: "feedback",
        linkId: expect.any(String),
      });
    });

    it("asks again once when ignored, and never after a skip", async () => {
      const render = await open();
      await copyLink();
      await render(false);
      await render(true);
      await copyLink();
      expect(has("What's this timer for?")).toBe(true);
      await act(async () => button("Skip").click());
      expect(document.activeElement).toBe(button("Copied"));

      await render(false);
      await render(true);
      await copyLink();
      expect(has("What's this timer for?")).toBe(false);
      expect(names().filter((name) => name === "live_link_question_shown")).toHaveLength(2);
      expect(send).not.toHaveBeenCalled();
    });

    it("does not count a question the dialog closed too early to show", async () => {
      const render = await open();
      await act(async () => button("Copy").click());
      await render(false);
      await wait(1000);
      expect(names()).not.toContain("live_link_question_shown");
    });

    it("closes on Escape, but not while an input method is open", async () => {
      await open();
      const press = (init: KeyboardEventInit) =>
        act(async () => {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", ...init }));
        });
      await press({ isComposing: true });
      await press({ keyCode: 229 } as KeyboardEventInit);
      expect(onClose).not.toHaveBeenCalled();
      await press({});
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("uses the Chinese copy and privacy page", async () => {
      await open("zh-hans");
      await act(async () => button("复制").click());
      await wait(400);
      expect(has("这个计时器用来做什么？")).toBe(true);
      await act(async () => button("开播前等待").click());
      expect(has("现在最不顺手的是什么？")).toBe(true);
      expect(container.querySelector('a[href="/zh-hans/privacy"]')?.textContent).toBe(
        "隐私政策",
      );
    });
  });
});
