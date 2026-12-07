// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/","referrer":"https://timeoverlay.co/live?v=1&license=v1.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb&lid=0123456789abcdef0123456789abcdef"}
import { afterEach, describe, expect, it, vi } from "vitest";

import { installPvuvRedaction } from "@/lib/analytics/pvuv-redaction";
import { PVUV_API_ORIGIN, PVUV_SITE_ID } from "@/lib/analytics/pvuv-config";

/**
 * Runs pvuv's current f.js on a live page and reads every request it makes.
 * It downloads the script, so it only runs when asked:
 *
 *   PVUV_FJS_CHECK=1 pnpm vitest run tests/lib/pvuv-fjs-live.test.ts
 *
 * Run it whenever f.js changes. If f.js starts reading the address or sending
 * in a way the cleaning does not cover, this fails.
 */

// Same shape as a real license; not a real one.
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const LINK_ID = "0123456789abcdef0123456789abcdef";
const END_TEXT = "SECRETENDTEXT";
const LIVE_PATH = `/live?v=1&mode=countdown&duration=60&end=message&message=${END_TEXT}&license=${LICENSE}&lid=${LINK_ID}`;

describe.skipIf(!process.env.PVUV_FJS_CHECK)("pvuv's f.js on the live page", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("sends the path only, never the link, its settings or the license", { timeout: 20_000 }, async () => {
    const source = await (await fetch("https://www.pvuv.ai/f.js")).text();
    expect(source).toContain("sendBeacon");

    window.history.replaceState({}, "", LIVE_PATH);
    expect(document.referrer).toContain(LICENSE);
    const network = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      void input;
      void init;
      return new Response("{}");
    });
    const beacon = vi.fn((url: string | URL, data?: BodyInit | null) => {
      void url;
      void data;
      return true;
    });
    vi.stubGlobal("fetch", network);
    Object.defineProperty(navigator, "sendBeacon", {
      configurable: true,
      writable: true,
      value: beacon,
    });
    installPvuvRedaction(window);
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    // The same tag startLiveAnalytics adds. f.js reads its settings from
    // document.currentScript.
    const script = document.createElement("script");
    script.setAttribute("data-site", PVUV_SITE_ID);
    script.setAttribute("data-api", PVUV_API_ORIGIN);
    script.setAttribute("data-spa", "false");
    script.setAttribute("data-downloads", "off");
    script.setAttribute("data-exit-intent", "off");
    Object.defineProperty(document, "currentScript", { configurable: true, get: () => script });
    try {
      new Function(source)();
    } finally {
      delete (document as { currentScript?: unknown }).currentScript;
    }

    window.pvuv!("event", "live_overlay_loaded", { linkId: LINK_ID, client: "obs" });
    window.dispatchEvent(
      new ErrorEvent("error", {
        message: `could not load ${location.href}`,
        filename: location.href,
        lineno: 3,
      }),
    );
    // The pageview and the event go out with fetch after three seconds.
    vi.advanceTimersByTime(3_000);
    // Leaving the page sends the rest with a beacon.
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
    delete (document as { visibilityState?: unknown }).visibilityState;

    const bodies = [
      ...network.mock.calls
        .filter(([input]) => String(input).startsWith(PVUV_API_ORIGIN))
        .map(([, init]) => String(init?.body)),
      ...beacon.mock.calls
        .filter(([url]) => String(url).startsWith(PVUV_API_ORIGIN))
        .map(([, data]) => String(data)),
    ];
    expect(network.mock.calls.length).toBeGreaterThan(0);
    expect(beacon.mock.calls.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body).not.toContain(LICENSE);
      expect(body).not.toContain(END_TEXT);
      expect(body).not.toContain("license");
      expect(body).not.toContain("mode=countdown");
      expect(body).not.toContain(`lid=${LINK_ID}`);
    }

    const events = bodies.flatMap((body) => [JSON.parse(body)].flat());
    const byName = (name: string) => events.filter((event) => event.e === name);
    expect(byName("pageview")).toHaveLength(1);
    for (const event of events) {
      expect(event.u).toBe("https://timeoverlay.co/live");
      if (event.r !== undefined) {
        expect(event.r).toBe("https://timeoverlay.co/live");
      }
    }
    expect(byName("live_overlay_loaded")[0].p).toMatchObject({ linkId: LINK_ID, client: "obs" });
    const errors = JSON.stringify(events.map((event) => event.p?.err).filter(Boolean));
    expect(errors).toContain("could not load https://timeoverlay.co/live");
  });
});
