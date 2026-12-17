// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import {
  installPvuvRedaction,
  redactPvuvBody,
  redactPvuvText,
} from "@/lib/analytics/pvuv-redaction";

// Same shape as a real license; not a real one.
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const LINK_ID = "0123456789abcdef0123456789abcdef";
const END_TEXT = "SECRETENDTEXT";
const LIVE_URL = `https://timeoverlay.co/live?v=1&mode=countdown&duration=60&end=message&message=${END_TEXT}&license=${LICENSE}&lid=${LINK_ID}`;
const PVUV_IN = "https://in.pvuv.ai/in";

function expectClean(text: string) {
  expect(text).not.toContain(LICENSE);
  expect(text).not.toContain(END_TEXT);
  expect(text).not.toContain("license");
  expect(text).not.toContain("?v=1");
}

/** What f.js sends: `w()` plus the page_leave error list. */
function fjsBatch() {
  const base = {
    s: "GeFEMJ3Y",
    u: LIVE_URL,
    r: `${LIVE_URL}&preview=1`,
    vid: "6a1f0a4e-8f1e-4b55-9d5e-6a7a0b8c9d0e",
    sid: "1d2c3b4a-0000-4000-8000-000000000000",
    sw: 1920,
    sh: 1080,
    lang: "en-US",
    hi: 0,
    hp: 0,
    x: { x5: "Asia/Shanghai" },
    ft: { r: LIVE_URL },
    ts: 1796700000000,
  };
  return [
    { ...base, e: "pageview" },
    {
      ...base,
      e: "live_overlay_loaded",
      p: { linkId: LINK_ID, client: "obs", mode: "countdown", durationSeconds: 60 },
    },
    {
      ...base,
      e: "page_leave",
      er: 2,
      p: {
        err: [
          { m: `Script error (${LIVE_URL.split("/").pop()}:3)`, n: 1 },
          { m: `fetch failed for ${LIVE_URL} at load`, n: 1 },
        ],
      },
    },
  ];
}

describe("redactPvuvText", () => {
  it.each([
    [LIVE_URL, "https://timeoverlay.co/live"],
    [`${LIVE_URL}#top`, "https://timeoverlay.co/live"],
    ["https://timeoverlay.co/?utm_source=x", "https://timeoverlay.co/"],
    // f.js reports the file's last path segment; the line number goes with the query.
    [`Script error (live?v=1&license=${LICENSE}:3)`, "Script error (live)"],
    [`failed to load ${LIVE_URL} at start`, "failed to load https://timeoverlay.co/live at start"],
    [`token ${LICENSE} rejected`, "token redacted rejected"],
    [
      "https://timeoverlay.co/sync/control/k9M2xP7qR4sT8vW1yZ3aBc#MYSECRETCONTROLTOKEN123456789012345678",
      "https://timeoverlay.co/sync/control/:room",
    ],
    [
      "https://timeoverlay.co/sync/display/k9M2xP7qR4sT8vW1yZ3aBc?mode=transparent",
      "https://timeoverlay.co/sync/display/:room",
    ],
    [
      "https://sync.timeoverlay.co/api/rooms/k9M2xP7qR4sT8vW1yZ3aBc",
      "https://sync.timeoverlay.co/api/rooms/:room",
    ],
    [
      "Script error (k9M2xP7qR4sT8vW1yZ3aBc#MYSECRETTOKEN123456:12)",
      "Script error (:room)",
    ],
  ])("cleans %s", (input, expected) => {
    expect(redactPvuvText(input)).toBe(expected);
  });

  it.each([LINK_ID, "Asia/Shanghai", "obs", "pre_stream", "en-US", "GeFEMJ3Y", "form@/live"])(
    "leaves %s as it is",
    (value) => {
      expect(redactPvuvText(value)).toBe(value);
    },
  );
});

describe("redactPvuvBody", () => {
  it("keeps only the path of every address and keeps the event properties", () => {
    const body = redactPvuvBody(JSON.stringify(fjsBatch()));
    expectClean(body!);

    const [pageview, loaded, leave] = JSON.parse(body!);
    expect(pageview).toMatchObject({ e: "pageview", u: "https://timeoverlay.co/live" });
    expect(pageview.r).toBe("https://timeoverlay.co/live");
    expect(pageview.ft).toEqual({ r: "https://timeoverlay.co/live" });
    expect(loaded.p).toEqual({
      linkId: LINK_ID,
      client: "obs",
      mode: "countdown",
      durationSeconds: 60,
    });
    expect(leave.p.err.map((error: { m: string }) => error.m)).toEqual([
      "Script error (live)",
      "fetch failed for https://timeoverlay.co/live at load",
    ]);
  });

  it("cleans a single event as well as a batch", () => {
    const body = redactPvuvBody(JSON.stringify(fjsBatch()[0]));
    expect(JSON.parse(body!).u).toBe("https://timeoverlay.co/live");
  });

  it.each([
    ["a Blob", new Blob([JSON.stringify(fjsBatch())])],
    ["invalid JSON", `{"u":"${LIVE_URL}"`],
    ["nothing", undefined],
  ])("refuses %s", (_name, body) => {
    expect(redactPvuvBody(body)).toBeNull();
  });
});

describe("installPvuvRedaction", () => {
  function fakeWindow() {
    const sendBeacon = vi.fn((url: string | URL, data?: BodyInit | null) => {
      void url;
      void data;
      return true;
    });
    const fetch = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      void input;
      void init;
      return Promise.resolve(new Response("{}"));
    });
    const xhrSend = vi.fn();
    class FakeXhr {
      open(method: string, url: string) {
        void method;
        void url;
      }
      send(body?: unknown) {
        xhrSend(body);
      }
    }
    const target = {
      location: { href: LIVE_URL },
      navigator: { sendBeacon },
      fetch,
      XMLHttpRequest: FakeXhr,
    } as unknown as Window & typeof globalThis;
    installPvuvRedaction(target);
    return { target, sendBeacon, fetch, xhrSend, FakeXhr };
  }

  const raw = () => JSON.stringify(fjsBatch());

  it("cleans beacons to pvuv", () => {
    const { target, sendBeacon } = fakeWindow();
    expect(target.navigator.sendBeacon(PVUV_IN, raw())).toBe(true);

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    const [url, body] = sendBeacon.mock.calls[0];
    expect(url).toBe(PVUV_IN);
    expectClean(String(body));
    expect(JSON.parse(String(body))[1].p.linkId).toBe(LINK_ID);
  });

  it("cleans fetch requests to pvuv and keeps their options", async () => {
    const { target, fetch } = fakeWindow();
    await target.fetch(PVUV_IN, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: raw(),
      keepalive: true,
    });

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe(PVUV_IN);
    expect(init).toMatchObject({ method: "POST", keepalive: true });
    expectClean(String(init?.body));
  });

  it("does not send what it cannot clean, and tells the script it went out", async () => {
    const { target, sendBeacon, fetch } = fakeWindow();

    expect(target.navigator.sendBeacon(PVUV_IN, new Blob([raw()]))).toBe(true);
    expect(target.navigator.sendBeacon(`${PVUV_IN}?u=${encodeURIComponent(LIVE_URL)}`, "{}")).toBe(
      true,
    );
    const dropped = [
      await target.fetch(PVUV_IN, { method: "POST", body: "not json" }),
      await target.fetch(`${PVUV_IN}?license=${LICENSE}`, { method: "POST", body: "{}" }),
      await target.fetch(new Request(PVUV_IN, { method: "POST", body: raw() })),
    ];

    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    expect(dropped.map((response) => response.status)).toEqual([204, 204, 204]);
  });

  it("leaves every other request alone", async () => {
    const { target, sendBeacon, fetch } = fakeWindow();
    const init = { method: "POST", body: JSON.stringify({ token: LICENSE }) };
    await target.fetch("/api/pro/validate", init);
    await target.fetch(new URL("https://www.pvuv.ai/f.js"));
    target.navigator.sendBeacon("https://example.test/beacon", LIVE_URL);

    expect(fetch.mock.calls[0]).toEqual(["/api/pro/validate", init]);
    expect(fetch.mock.calls[1][0]).toBeInstanceOf(URL);
    expect(sendBeacon).toHaveBeenCalledWith("https://example.test/beacon", LIVE_URL);
  });

  it("blocks XMLHttpRequest to pvuv only", () => {
    const { target, xhrSend } = fakeWindow();
    const toPvuv = new target.XMLHttpRequest();
    toPvuv.open("POST", PVUV_IN);
    toPvuv.send(raw());
    const elsewhere = new target.XMLHttpRequest();
    elsewhere.open("GET", "/api/pro/quote");
    elsewhere.send();

    expect(xhrSend).toHaveBeenCalledTimes(1);
    expect(xhrSend).toHaveBeenCalledWith(undefined);
  });

  it("wraps a window only once", () => {
    const { target, sendBeacon } = fakeWindow();
    installPvuvRedaction(target);
    target.navigator.sendBeacon(PVUV_IN, raw());

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expectClean(String(sendBeacon.mock.calls[0][1]));
  });
});
