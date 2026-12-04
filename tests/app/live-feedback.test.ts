import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/live-feedback/route";
import { overallLimit, perAddressLimit } from "@/lib/live/live-feedback-limits";

const LINK_ID = "0123456789abcdef0123456789abcdef";
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const context = {
  timerMode: "countdown",
  durationSeconds: 300,
  endBehavior: "hold",
  templateId: "obs-break-timer",
  uiLocale: "zh-hans",
  linkId: LINK_ID,
};
const useCase = { kind: "use_case", useCase: "pre_stream", context };
const feedback = {
  kind: "feedback",
  painPoint: "The text is too small",
  contact: "Discord: someone",
  context,
};

const upstream = vi.fn<typeof fetch>();
const logged = vi.fn();

function request(body: unknown, headers: Record<string, string | null> = {}): Request {
  const merged: Record<string, string | null> = {
    "content-type": "application/json",
    origin: "https://timeoverlay.co",
    "sec-fetch-site": "same-origin",
    "x-forwarded-for": "203.0.113.5",
    "x-vercel-ip-country": "DE",
    ...headers,
  };
  return new Request("https://timeoverlay.co/api/live-feedback", {
    method: "POST",
    headers: Object.entries(merged).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const json = (data: unknown, status = 200) => Response.json(data, { status });

function answerNormally() {
  upstream.mockImplementation(async (url) =>
    String(url).includes("/surveys/active")
      ? json({ show: true, delivery_token: "token-1" })
      : json({ ok: true }, 201),
  );
}

const sentQuery = (call = 0) => new URL(String(upstream.mock.calls[call][0])).searchParams;
const sentBody = (call = 1) => JSON.parse(String(upstream.mock.calls[call][1]?.body));

describe("POST /api/live-feedback", () => {
  beforeEach(() => {
    vi.stubEnv("NPS_PRODUCT_KEY", "unit-product-key");
    vi.stubEnv("NPS_API_ORIGIN", "https://nps.test");
    vi.stubEnv("VERCEL", "1");
    vi.stubGlobal("fetch", upstream);
    vi.spyOn(console, "error").mockImplementation(logged);
    perAddressLimit.reset();
    overallLimit.reset();
    answerNormally();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    upstream.mockReset();
    logged.mockReset();
  });

  it("saves the use case with settings and the server's country", async () => {
    const response = await POST(
      request({
        ...useCase,
        country: "XX",
        url: `https://timeoverlay.co/live?license=${LICENSE}`,
        context: { ...context, country: "XX", url: `/live?license=${LICENSE}` },
      }),
    );

    expect(response.status).toBe(200);
    expect(Object.fromEntries(sentQuery())).toMatchObject({
      scene: "live_link_use_case",
      platform: "web",
      locale: "zh-hans",
    });
    expect(sentBody()).toEqual({
      delivery_token: "token-1",
      user_id: sentQuery().get("user_id"),
      answers: [{ question_id: "use_case", answer_text: "pre_stream" }],
      context: {
        timer_mode: "countdown",
        duration_seconds: 300,
        end_behavior: "hold",
        template_id: "obs-break-timer",
        ui_locale: "zh-hans",
        link_id: LINK_ID,
        country: "DE",
      },
    });
    expect(upstream.mock.calls[1][1]?.headers).toMatchObject({
      "X-Product-Key": "unit-product-key",
    });
  });

  it("keeps one random identity for both answers through its own cookie", async () => {
    const first = await POST(request({ ...useCase, user_id: "chosen-by-browser" }));
    const cookie = first.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/live-feedback/);

    await POST(request(feedback, { cookie: `a=1; ${cookie.split(";")[0]}` }));
    expect(sentQuery(0).get("user_id")).toMatch(/^[0-9a-f-]{36}$/);
    expect(sentQuery(2).get("user_id")).toBe(sentQuery(0).get("user_id"));
    expect(sentQuery(2).get("scene")).toBe("live_link_feedback");
  });

  it("accepts either optional answer alone and removes a pasted license", async () => {
    await POST(
      request({
        ...feedback,
        painPoint: `Broken:\nhttps://timeoverlay.co/live?license=${LICENSE}\u0000`,
        contact: " ",
      }),
    );
    expect(sentBody().answers).toEqual([
      { question_id: "pain_point", answer_text: "Broken:\nhttps://timeoverlay.co/live" },
    ]);
  });

  it("drops context values it does not know instead of losing the answer", async () => {
    await POST(
      request({
        ...useCase,
        context: {
          timerMode: "until",
          durationSeconds: 300,
          endBehavior: "explode",
          templateId: "nope",
          uiLocale: "xx",
          linkId: `https://timeoverlay.co/live?license=${LICENSE}`,
        },
      }),
    );
    expect(sentBody().context).toEqual({ timer_mode: "until", link_id: null, country: "DE" });
  });

  it.each([
    ["another site", { origin: "https://evil.example" }],
    ["no origin", { origin: null }],
    ["a cross-site fetch", { "sec-fetch-site": "cross-site" }],
  ])("rejects %s", async (_name, headers) => {
    expect((await POST(request(useCase, headers))).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });

  it.each([
    ["broken JSON", "{", {}, 400],
    ["an unknown option", { ...useCase, useCase: "x" }, {}, 400],
    ["two empty answers", { ...feedback, painPoint: " ", contact: "" }, {}, 400],
    ["a form post", useCase, { "content-type": "text/plain" }, 415],
    ["an oversized body", { ...feedback, painPoint: "x".repeat(17_000) }, {}, 413],
  ])("rejects %s", async (_name, body, headers, status) => {
    expect((await POST(request(body, headers))).status).toBe(status);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("stops reading a streamed body once it passes the limit", async () => {
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(new Uint8Array(4096).fill(32));
        if (pulled === 100) {
          controller.close();
        }
      },
    });
    const streamed = new Request("https://timeoverlay.co/api/live-feedback", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://timeoverlay.co",
        "x-forwarded-for": "203.0.113.5",
      },
      body,
      duplex: "half",
    } as RequestInit);

    expect((await POST(streamed)).status).toBe(413);
    expect(pulled).toBeLessThan(10);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("pretends success for a filled honeypot", async () => {
    expect((await POST(request({ ...feedback, company: "Acme" }))).status).toBe(200);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("limits one address without affecting another", async () => {
    for (let index = 0; index < 10; index += 1) {
      expect((await POST(request(useCase))).status).toBe(200);
    }
    const limited = await POST(request(useCase));
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("600");
    const other = await POST(request(useCase, { "x-forwarded-for": "203.0.113.6" }));
    expect(other.status).toBe(200);
  });

  it("stays under the shared upstream limit across addresses", async () => {
    const statuses: number[] = [];
    for (let index = 0; index < 25; index += 1) {
      const response = await POST(request(useCase, { "x-forwarded-for": `198.51.100.${index}` }));
      statuses.push(response.status);
    }
    expect(statuses.filter((status) => status === 200)).toHaveLength(20);
    expect(statuses.slice(20)).toEqual([429, 429, 429, 429, 429]);
    expect(upstream).toHaveBeenCalledTimes(40);
  });

  it("answers at once when the key is not configured", async () => {
    vi.stubEnv("NPS_PRODUCT_KEY", "");
    expect((await POST(request(useCase))).status).toBe(503);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("treats an already saved answer as success", async () => {
    upstream.mockResolvedValueOnce(json({ show: false, reason: "submitted" }));
    expect((await POST(request(useCase))).status).toBe(200);

    upstream
      .mockResolvedValueOnce(json({ show: true, delivery_token: "t" }))
      .mockResolvedValueOnce(json({ error: { code: "ALREADY_SUBMITTED" } }, 409));
    expect((await POST(request(useCase))).status).toBe(200);
  });

  it.each<[string, () => void, string]>([
    [
      "is unreachable",
      () => upstream.mockRejectedValue(new Error(`failed: ${feedback.painPoint}`)),
      "network",
    ],
    [
      "has no such survey",
      () => upstream.mockResolvedValue(json({ show: false, reason: "no_active_survey" })),
      "no_active_survey",
    ],
    [
      "rejects the key",
      () =>
        upstream.mockResolvedValue(
          json({ error: { code: "PRODUCT_KEY_INVALID", message: feedback.contact } }, 401),
        ),
      "PRODUCT_KEY_INVALID",
    ],
    [
      "returns an HTML error",
      () => upstream.mockResolvedValue(new Response(feedback.painPoint, { status: 500 })),
      "http_500",
    ],
  ])("returns 502 and logs only a reason when the service %s", async (_name, arrange, reason) => {
    arrange();
    const response = await POST(request(feedback));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(logged.mock.calls).toEqual([["[live-feedback]", { survey: "feedback", reason }]]);
  });

  it("gives up after the timeout", async () => {
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
    upstream.mockImplementation(async (_url, init) => {
      init?.signal?.throwIfAborted();
      return json({});
    });

    expect((await POST(request(useCase))).status).toBe(502);
    expect(AbortSignal.timeout).toHaveBeenCalledWith(5_000);
    expect(logged.mock.calls[0][1]).toEqual({ survey: "use_case", reason: "timeout" });
  });
});
