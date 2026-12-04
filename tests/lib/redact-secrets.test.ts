// @vitest-environment jsdom
import type { CaptureResult, PostHog } from "posthog-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { redactSecrets } from "@/lib/analytics/redact-secrets";

// Same shape as a real license; not a real one.
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const SESSION = `cs_live_${"c".repeat(40)}`;
const LINK_ID = "0123456789abcdef0123456789abcdef";
const END_TEXT = "SECRETENDTEXT";
const LIVE_PATH = `/live?v=1&mode=countdown&duration=60&end=message&message=${END_TEXT}&license=${LICENSE}&lid=${LINK_ID}`;

describe("redactSecrets", () => {
  it.each([
    [`https://timeoverlay.co${LIVE_PATH}`, "https://timeoverlay.co/live"],
    [
      `at draw (https://timeoverlay.co${LIVE_PATH}:1:20)`,
      "at draw (https://timeoverlay.co/live",
    ],
    [
      `https://timeoverlay.co/pro/success?session_id=${SESSION}&return=%2F`,
      "https://timeoverlay.co/pro/success?session_id=redacted&return=%2F",
    ],
    [`https://x.test/?next=%2Flive%3Flicense%3D${LICENSE}%26lid%3D1`, undefined],
    [`invalid token ${LICENSE}`, "invalid token redacted"],
    ["https://x.test/?license=old-style", "https://x.test/?license=redacted"],
  ])("cleans %s", (input, expected) => {
    const result = redactSecrets(input);
    expect(result).not.toContain(LICENSE);
    expect(result).not.toContain(SESSION);
    if (expected !== undefined) {
      expect(result).toBe(expected);
    }
  });

  it.each([
    "https://timeoverlay.co/zh-hans?utm_source=x&gclid=1",
    "https://www.google.com/",
    "https://timeoverlay.co/guides/live-countdown?ref=a",
    LINK_ID,
    "1.381.0",
  ])("leaves %s alone", (input) => {
    expect(redactSecrets(input)).toBe(input);
  });
});

// Runs the real SDK with the real init, so URLs it attaches itself are covered.
describe("PostHog payloads", () => {
  let sent: CaptureResult[];
  let posthog: PostHog;
  let unsubscribe: () => void = () => undefined;

  async function loadPage(path: string) {
    window.history.replaceState({}, "", path);
    vi.resetModules();
    posthog = (await import("posthog-js")).default;
    // The SDK is a singleton that ignores a second init; a page load starts over.
    posthog.__loaded = false;
    await import("@/instrumentation-client");
    unsubscribe();
    unsubscribe = posthog.on("eventCaptured", (event: CaptureResult) => sent.push(event));
  }

  const storedInitialProps = () =>
    JSON.stringify(posthog.persistence?.get_initial_props());
  // Everything the SDK keeps in this browser.
  const browserStorage = () =>
    JSON.stringify([
      Object.entries(window.localStorage),
      Object.entries(window.sessionStorage),
      document.cookie,
    ]);

  beforeEach(() => {
    sent = [];
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}")));
    vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(() => undefined);
    Object.defineProperty(document, "referrer", {
      configurable: true,
      value: `https://timeoverlay.co${LIVE_PATH}`,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(document, "referrer");
    window.history.replaceState({}, "", "/");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("never contain the license on /live, whatever the event", async () => {
    await loadPage(LIVE_PATH);
    const url = window.location.href;
    expect(url).toContain(LICENSE);

    posthog.capture("live_overlay_loaded", { linkId: LINK_ID, mode: "countdown" });
    posthog.capture("$exception", {
      $exception_list: [{ value: url, stacktrace: { frames: [{ filename: url }] } }],
    });
    posthog.capture("$$heatmap", { $heatmap_data: { [url]: [{ x: 1 }] } });
    posthog.capture("$set", { $set: { url } }, { $set_once: { url }, $set: { url } });

    expect(sent.map((event) => event.event)).toEqual([
      "live_overlay_loaded",
      "$exception",
      "$$heatmap",
      "$set",
    ]);
    expect(JSON.stringify(sent)).not.toContain(LICENSE);
    expect(sent[0].properties).toMatchObject({
      linkId: LINK_ID,
      mode: "countdown",
      $current_url: `${window.location.origin}/live`,
      $pathname: "/live",
      $referring_domain: "timeoverlay.co",
    });
    expect(storedInitialProps()).toContain("/live");
    expect(storedInitialProps()).not.toContain(LICENSE);
  });

  it("stay clean on later pages, including what older versions stored", async () => {
    await loadPage(LIVE_PATH);
    posthog.capture("live_overlay_loaded");
    posthog.register({
      $initial_person_info: { r: "$direct", u: window.location.href },
    });
    expect(storedInitialProps()).toContain(LICENSE);

    await loadPage("/");
    expect(storedInitialProps()).not.toContain(LICENSE);
    sent = [];
    posthog.capture("editor_viewed");
    expect(sent.map((event) => event.event)).toContain("editor_viewed");
    expect(JSON.stringify(sent)).not.toContain(LICENSE);
  });

  it("leaves no license or end text anywhere in its storage after /live", async () => {
    await loadPage(LIVE_PATH);
    posthog.capture("live_overlay_loaded");
    expect(JSON.stringify(posthog.persistence?.props)).toContain("$client_session_props");
    expect(browserStorage()).not.toContain(LICENSE);
    expect(browserStorage()).not.toContain(END_TEXT);

    await loadPage("/");
    posthog.capture("editor_viewed");
    expect(browserStorage()).toContain("/live");
    expect(browserStorage()).not.toContain(LICENSE);
    expect(browserStorage()).not.toContain(END_TEXT);
  });

  it("cleans the session entry an older version stored", async () => {
    await loadPage(LIVE_PATH);
    posthog.capture("live_overlay_loaded");
    posthog.persistence?.register({
      $client_session_props: {
        sessionId: "old",
        props: { r: "$direct", u: `https://timeoverlay.co${LIVE_PATH}` },
      },
    });
    expect(browserStorage()).toContain(LICENSE);

    await loadPage("/");
    expect(browserStorage()).not.toContain(LICENSE);
    expect(browserStorage()).not.toContain(END_TEXT);
  });
});
