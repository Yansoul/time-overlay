// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createGeneratorSettings } from "@/lib/generator/defaults";
import {
  buildLiveTimerUrl,
  liveConfigFromGeneratorSettings,
  parseLiveTimerParams,
} from "@/lib/live/live-timer-config";

const ID_PATTERN = /^[0-9a-f]{32}$/;

async function loadGetLiveLinkId() {
  // A fresh module stands in for a page reload.
  vi.resetModules();
  return (await import("@/lib/live/live-link-id")).getLiveLinkId;
}

describe("getLiveLinkId", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("survives a reload and changes once site data is cleared", async () => {
    const first = (await loadGetLiveLinkId())();
    expect(first).toMatch(ID_PATTERN);
    expect((await loadGetLiveLinkId())()).toBe(first);

    window.localStorage.clear();
    const next = (await loadGetLiveLinkId())();
    expect(next).toMatch(ID_PATTERN);
    expect(next).not.toBe(first);
  });

  it("replaces a malformed stored value", async () => {
    const getLiveLinkId = await loadGetLiveLinkId();
    getLiveLinkId();
    const key = window.localStorage.key(0) as string;
    window.localStorage.setItem(key, "someone@example.com");

    expect((await loadGetLiveLinkId())()).toMatch(ID_PATTERN);
  });

  it("stays stable within the page when storage is blocked", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    const getLiveLinkId = await loadGetLiveLinkId();

    expect(getLiveLinkId()).toMatch(ID_PATTERN);
    expect(getLiveLinkId()).toBe(getLiveLinkId());
  });

  it("returns null instead of throwing without a random source", async () => {
    vi.stubGlobal("crypto", undefined);
    expect((await loadGetLiveLinkId())()).toBeNull();
  });
});

describe("live link number in the URL", () => {
  const config = liveConfigFromGeneratorSettings(createGeneratorSettings(), {
    mode: "countdown",
    durationSeconds: 60,
    untilEpochMs: null,
    endBehavior: "hold",
    message: "LIVE",
    licenseToken: null,
  });
  const id = "0123456789abcdef0123456789abcdef";
  const parse = (url: string) => parseLiveTimerParams(new URL(url).searchParams);

  it("changes nothing about how the timer is parsed", () => {
    const oldLink = buildLiveTimerUrl("https://timeoverlay.co", config);
    const newLink = buildLiveTimerUrl("https://timeoverlay.co", config, id);

    expect(oldLink).not.toContain("lid=");
    expect(newLink).toBe(`${oldLink}&lid=${id}`);
    expect(parse(newLink)).toEqual({ ...parse(oldLink), linkId: id });
    expect(parse(oldLink).linkId).toBeNull();
  });

  it("ignores a hand-edited number without a warning", () => {
    const result = parseLiveTimerParams(
      new URLSearchParams("lid=someone@example.com"),
    );
    expect(result.linkId).toBeNull();
    expect(result.warnings).toEqual([]);
  });
});
