// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/live?v=1&lid=0123456789abcdef0123456789abcdef"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { detectLiveClient } from "@/lib/live/live-analytics";

// Real user agents seen on /live in PostHog (project 457066, Oct–Dec 2026).
const OBS_WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.7871.252 OBS/33.0.1 Safari/537.36";
const OBS_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.6533.120 OBS/32.2.2 Safari/537.36";
const OBS_LINUX =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.7871.252 OBS/33.0.1 Safari/537.36";
const STREAMLABS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.6613.138 OBS/32.1.1 SLD Safari/537.36";
const TIKTOK_LIVE_STUDIO = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) TikTokLIVEStudio/1.41.2 Chrome/142.0.7444.48 Electron/39.5.1-rc.2 TTElectron/39.5.1-rc.2 Safari/537.36",
  "Mozilla/5.0 (Windows NT 6.2; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) TikTokLIVEStudio/1.39.2 Chrome/136.0.7103.59 Electron/36.4.0-alpha.88 TTElectron/36.4.0-alpha.88 Safari/537.36",
];
const BROWSERS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15",
  "Mozilla/5.0 (Linux; Android 10; DE106 Build/QKQ1.210702.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/138.0.7204.181 Mobile Safari/537.36",
  "Mozilla/5.0 (Android 13; Mobile; rv:160.0) Gecko/160.0 Firefox/160.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 YaBrowser/26.11.0.0 Safari/537.36",
  "Mozilla/5.0 (compatible; JOBS/1.0)",
  "",
];

describe("detectLiveClient", () => {
  it.each([OBS_WINDOWS, OBS_MAC, OBS_LINUX, STREAMLABS])("sees OBS in %s", (userAgent) => {
    expect(detectLiveClient(userAgent)).toBe("obs");
  });

  it.each(TIKTOK_LIVE_STUDIO)("sees TikTok LIVE Studio in %s", (userAgent) => {
    expect(detectLiveClient(userAgent)).toBe("tiktok_live_studio");
  });

  it.each(BROWSERS)("calls %s a browser", (userAgent) => {
    expect(detectLiveClient(userAgent)).toBe("browser");
  });
});

describe("startLiveAnalytics", () => {
  const scripts = () =>
    [...document.querySelectorAll<HTMLScriptElement>("script")].filter((script) =>
      script.src.startsWith("https://www.pvuv.ai/"),
    );

  async function load() {
    vi.resetModules();
    return import("@/lib/live/live-analytics");
  }

  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    for (const script of scripts()) {
      script.remove();
    }
  });

  it("loads f.js once, with no address tracking, after the cleaning is in place", async () => {
    const { startLiveAnalytics } = await load();
    const beaconBefore = navigator.sendBeacon;
    const fetchBefore = window.fetch;
    const append = document.head.appendChild.bind(document.head);
    let wrappedBeforeLoad = false;
    vi.spyOn(document.head, "appendChild").mockImplementation((node) => {
      wrappedBeforeLoad = window.fetch !== fetchBefore;
      return append(node);
    });
    startLiveAnalytics();
    startLiveAnalytics();

    expect(wrappedBeforeLoad).toBe(true);

    expect(scripts()).toHaveLength(1);
    const [script] = scripts();
    expect(script.src).toBe("https://www.pvuv.ai/f.js");
    expect(script.async).toBe(true);
    expect(Object.fromEntries([...script.attributes].map((a) => [a.name, a.value]))).toMatchObject(
      {
        "data-site": "GeFEMJ3Y",
        "data-api": "https://in.pvuv.ai",
        "data-spa": "false",
        "data-downloads": "off",
        "data-exit-intent": "off",
      },
    );
    expect(script.hasAttribute("data-exclude")).toBe(false);
    // jsdom has no sendBeacon, so only fetch can be checked here.
    expect(navigator.sendBeacon).toBe(beaconBefore);
    expect(window.fetch).not.toBe(fetchBefore);
  });

  it("loads nothing outside the production site", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const { startLiveAnalytics, trackLiveOverlayEvent } = await load();
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    startLiveAnalytics();
    trackLiveOverlayEvent("live_overlay_loaded", { client: "browser" });

    expect(scripts()).toHaveLength(0);
    expect(window.pvuv).not.toHaveBeenCalled();
    delete window.pvuv;
  });

  it("queues events until f.js arrives", async () => {
    const { trackLiveOverlayEvent } = await load();
    delete window.pvuv;
    trackLiveOverlayEvent("live_overlay_streaming_started", { linkId: "x" });

    expect((window as Window).pvuv?.q).toEqual([
      ["event", "live_overlay_streaming_started", { linkId: "x" }],
    ]);
    delete window.pvuv;
  });
});
