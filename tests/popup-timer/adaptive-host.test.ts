// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/popup-timer"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { redactPvuvBody } from "@/lib/analytics/pvuv-redaction";
import { holdScreenWakeLock } from "@/lib/generator/export/wake-lock";
import {
  attachBeforeUnloadGuard,
  bindPopupMediaSession,
  createHeartbeatScheduler,
  openIndependentPopupWindow,
  probePopupCapabilities,
  resolveFallbackRenderMode,
  selectPopupRenderMode,
  verifyWebkitPipEntry,
  type WebKitPipVideoElement,
} from "@/lib/popup-timer/adaptive-host";
import {
  isPopupQaSession,
  startPopupWindowAnalytics,
  trackPopupCompleted,
  resetPopupControlDedupe,
  trackPopupControlUsed,
  trackPopupLaunched,
  trackPopupPresetSaved,
} from "@/lib/popup-timer/analytics";

describe("4-tier adaptive capability probing and fallback", () => {
  it("selects doc_pip on desktop Chromium, video_pip on desktop Safari, window_open on Firefox, and mobile_fullscreen on mobile", () => {
    const desktopChrome = probePopupCapabilities({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
      hasDocumentPip: true,
      hasStandardVideoPip: true,
      hasCanvasCaptureStream: true,
    });
    expect(selectPopupRenderMode(desktopChrome)).toBe("doc_pip");
    expect(
      selectPopupRenderMode(desktopChrome, { preferIndependentWindow: true }),
    ).toBe("window_open");

    const desktopSafari = probePopupCapabilities({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15",
      hasDocumentPip: false,
      hasWebkitVideoPip: true,
      hasCanvasCaptureStream: true,
    });
    expect(selectPopupRenderMode(desktopSafari)).toBe("video_pip");

    const desktopFirefox = probePopupCapabilities({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:132.0) Gecko/20100101 Firefox/132.0",
      hasDocumentPip: false,
      hasStandardVideoPip: false,
      hasWebkitVideoPip: false,
      hasCanvasCaptureStream: true,
    });
    expect(selectPopupRenderMode(desktopFirefox)).toBe("window_open");

    const iphoneSafari = probePopupCapabilities({
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      hasDocumentPip: false,
      hasWebkitVideoPip: true,
      hasCanvasCaptureStream: true,
    });
    expect(iphoneSafari.isMobile).toBe(true);
    expect(iphoneSafari.supportsVideoPip).toBe(true);
    expect(selectPopupRenderMode(iphoneSafari)).toBe("mobile_fullscreen");
  });

  it("degrades seamlessly when a higher tier fails", () => {
    const withVideoPip = probePopupCapabilities({
      hasDocumentPip: true,
      hasStandardVideoPip: true,
      hasCanvasCaptureStream: true,
    });
    const withoutVideoPip = probePopupCapabilities({
      hasDocumentPip: true,
      hasStandardVideoPip: false,
      hasCanvasCaptureStream: false,
    });
    const mobile = probePopupCapabilities({
      isCoarseMobileViewport: true,
      hasWebkitVideoPip: true,
      hasCanvasCaptureStream: true,
    });

    expect(resolveFallbackRenderMode("doc_pip", withVideoPip)).toBe("video_pip");
    expect(resolveFallbackRenderMode("doc_pip", withoutVideoPip)).toBe(
      "window_open",
    );
    expect(resolveFallbackRenderMode("video_pip", withVideoPip)).toBe(
      "window_open",
    );
    expect(resolveFallbackRenderMode("video_pip", mobile)).toBe(
      "mobile_fullscreen",
    );
  });
});

describe("Web Worker heartbeat, MediaSession, and beforeunload lifecycle", () => {
  it("uses an inline Blob Web Worker when available and revokes + terminates cleanly", () => {
    const onTick = vi.fn();
    const holder: { onMessage: ((ev: MessageEvent) => void) | null } = {
      onMessage: null,
    };
    const postMessage = vi.fn();
    const terminate = vi.fn();

    class FakeWorker {
      public onmessage: ((ev: MessageEvent) => void) | null = null;
      public onerror: (() => void) | null = null;
      constructor(public url: string) {}
      postMessage(msg: unknown) {
        postMessage(msg);
        holder.onMessage = this.onmessage;
      }
      terminate() {
        terminate();
      }
    }

    const createObjectURL = vi.fn(() => "blob:mock-worker");
    const revokeObjectURL = vi.fn();

    const scheduler = createHeartbeatScheduler(onTick, 220, {
      WorkerCtor: FakeWorker as unknown as typeof Worker,
      BlobCtor: Blob,
      createObjectURL,
      revokeObjectURL,
    });

    scheduler.start();
    expect(scheduler.isUsingWorker()).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: "start", intervalMs: 220 });

    holder.onMessage?.({ data: "tick" } as MessageEvent);
    expect(onTick).toHaveBeenCalledTimes(1);

    scheduler.stop();
    expect(postMessage).toHaveBeenCalledWith({ type: "stop" });
    expect(terminate).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-worker");
    expect(scheduler.isUsingWorker()).toBe(false);
  });

  it("falls back to setInterval when Worker construction fails", () => {
    vi.useFakeTimers();
    const onTick = vi.fn();
    const ThrowingWorker = class {
      constructor() {
        throw new Error("worker blocked");
      }
    };

    const scheduler = createHeartbeatScheduler(onTick, 200, {
      WorkerCtor: ThrowingWorker as unknown as typeof Worker,
      BlobCtor: Blob,
      createObjectURL: () => "blob:unused",
      revokeObjectURL: () => undefined,
    });

    scheduler.start();
    expect(scheduler.isUsingWorker()).toBe(false);
    vi.advanceTimersByTime(650);
    expect(onTick).toHaveBeenCalledTimes(3);

    scheduler.stop();
    vi.advanceTimersByTime(600);
    expect(onTick).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });

  it("binds and cleans up MediaSession play/pause handlers", () => {
    const handlers = new Map<string, (() => void) | null>();
    const fakeMediaSession = {
      metadata: null as unknown,
      playbackState: "none" as MediaSessionPlaybackState,
      setActionHandler: vi.fn(
        (action: MediaSessionAction, handler: (() => void) | null) => {
          handlers.set(action, handler);
        },
      ),
    };

    const onPlay = vi.fn();
    const onPause = vi.fn();

    const binding = bindPopupMediaSession(
      { onPlay, onPause },
      "Pop Up Timer",
      { mediaSession: fakeMediaSession as unknown as MediaSession },
    );

    binding.updatePlaybackState("running");
    expect(fakeMediaSession.playbackState).toBe("playing");
    handlers.get("pause")?.();
    expect(onPause).toHaveBeenCalledTimes(1);

    binding.updatePlaybackState("paused");
    expect(fakeMediaSession.playbackState).toBe("paused");
    handlers.get("play")?.();
    expect(onPlay).toHaveBeenCalledTimes(1);

    binding.cleanup();
    expect(handlers.get("play")).toBeNull();
    expect(handlers.get("pause")).toBeNull();
    expect(fakeMediaSession.playbackState).toBe("none");
  });

  it("attaches beforeunload only while active and removes it immediately on detach", () => {
    const listeners = new Set<EventListener>();
    const fakeTarget = {
      addEventListener: vi.fn((_type: string, fn: EventListener) => {
        listeners.add(fn);
      }),
      removeEventListener: vi.fn((_type: string, fn: EventListener) => {
        listeners.delete(fn);
      }),
    };

    const detach = attachBeforeUnloadGuard(
      fakeTarget as unknown as Pick<Window, "addEventListener" | "removeEventListener">,
    );
    expect(listeners.size).toBe(1);

    const preventDefault = vi.fn();
    const event = { preventDefault, returnValue: undefined } as unknown as BeforeUnloadEvent;
    for (const fn of listeners) {
      fn(event);
    }
    expect(preventDefault).toHaveBeenCalledTimes(1);

    detach();
    detach(); // idempotent
    expect(listeners.size).toBe(0);
    expect(fakeTarget.removeEventListener).toHaveBeenCalledTimes(1);
  });

  it("verifies real WebKit Video PiP entry with 700ms default timeout and rejects silent no-ops", async () => {
    vi.useFakeTimers();

    const noopVideo = document.createElement("video") as WebKitPipVideoElement;
    noopVideo.webkitPresentationMode = "inline";
    let settled = false;
    const noopPromise = verifyWebkitPipEntry(noopVideo).then((res) => {
      settled = true;
      return res;
    });
    vi.advanceTimersByTime(400);
    await Promise.resolve();
    expect(settled).toBe(false);

    vi.advanceTimersByTime(320);
    await expect(noopPromise).resolves.toBe(false);

    const enteringVideo = document.createElement("video") as WebKitPipVideoElement;
    enteringVideo.webkitPresentationMode = "inline";
    const enterPromise = verifyWebkitPipEntry(enteringVideo);
    enteringVideo.webkitPresentationMode = "picture-in-picture";
    enteringVideo.dispatchEvent(new Event("webkitpresentationmodechanged"));
    await expect(enterPromise).resolves.toBe(true);

    vi.useRealTimers();
  });

  it("uses unique per-channel window target names and reports true Wake Lock state", async () => {
    const openSpy = vi.fn(() => null);
    openIndependentPopupWindow(
      "https://timeoverlay.co/popup-timer/window?ch=abc123",
      "timeoverlay_popup_abc123",
      { open: openSpy },
    );
    expect(openSpy).toHaveBeenCalledWith(
      "https://timeoverlay.co/popup-timer/window?ch=abc123",
      "timeoverlay_popup_abc123",
      expect.stringContaining("popup=yes"),
    );

    const states: boolean[] = [];
    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value: {
        request: vi.fn().mockRejectedValueOnce(new Error("low battery")),
      },
    });
    const release = holdScreenWakeLock((active) => states.push(active));
    await Promise.resolve();
    await Promise.resolve();
    expect(states).toContain(false);
    expect(states).not.toContain(true);
    release();
    delete (navigator as { wakeLock?: unknown }).wakeLock;
  });
});

describe("PVUV popup_* analytics namespace and QA isolation", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    window.gtag = vi.fn<(...args: unknown[]) => void>();
    window.history.replaceState(null, "", "/popup-timer");
    resetPopupControlDedupe();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    delete window.pvuv;
    delete window.gtag;
  });

  it("TM-12: reports one popup_control_used when the same tap fires twice in the same instant", () => {
    const nowSpy = vi.spyOn(performance, "now");
    const count = (action: string) =>
      vi.mocked(window.pvuv!).mock.calls.filter(
        ([, name, props]) =>
          name === "popup_control_used" &&
          (props as { popupAction?: string }).popupAction === action,
      ).length;

    nowSpy.mockReturnValue(1_000);
    trackPopupControlUsed({ popupAction: "mute", popupRenderMode: "mobile_fullscreen" });
    trackPopupControlUsed({ popupAction: "mute", popupRenderMode: "mobile_fullscreen" });
    expect(count("mute")).toBe(1);

    nowSpy.mockReturnValue(1_010);
    trackPopupControlUsed({ popupAction: "theme", popupRenderMode: "mobile_fullscreen" });
    trackPopupControlUsed({ popupAction: "theme", popupRenderMode: "mobile_fullscreen" });
    expect(count("theme")).toBe(1);

    // Two real taps on the same button are far more than 50 ms apart.
    nowSpy.mockReturnValue(1_400);
    trackPopupControlUsed({ popupAction: "theme", popupRenderMode: "mobile_fullscreen" });
    expect(count("theme")).toBe(2);

    // doc_pip keeps reporting normally.
    nowSpy.mockReturnValue(2_000);
    trackPopupControlUsed({ popupAction: "mute", popupRenderMode: "doc_pip" });
    nowSpy.mockReturnValue(2_600);
    trackPopupControlUsed({ popupAction: "mute", popupRenderMode: "doc_pip" });
    expect(count("mute")).toBe(3);
  });

  it("emits strictly namespaced popup* attributes for all 4 events", () => {
    trackPopupLaunched({
      popupRenderMode: "doc_pip",
      popupTimerMode: "countdown",
      popupDurationSec: 600,
      popupSourcePage: "popup-timer",
      popupLaunchTrigger: "preset",
    });
    expect(window.pvuv).toHaveBeenLastCalledWith("event", "popup_launched", {
      popupRenderMode: "doc_pip",
      popupTimerMode: "countdown",
      popupDurationSec: 600,
      popupSourcePage: "popup-timer",
      popupLaunchTrigger: "preset",
    });

    // Stopwatch duration always records 0
    trackPopupLaunched({
      popupRenderMode: "video_pip",
      popupTimerMode: "stopwatch",
      popupDurationSec: 999,
      popupSourcePage: "obs-countdown-timer",
      popupLaunchTrigger: "quick_button",
    });
    expect(window.pvuv).toHaveBeenLastCalledWith("event", "popup_launched", {
      popupRenderMode: "video_pip",
      popupTimerMode: "stopwatch",
      popupDurationSec: 0,
      popupSourcePage: "obs-countdown-timer",
      popupLaunchTrigger: "quick_button",
    });

    trackPopupControlUsed({
      popupAction: "add_1m",
      popupRenderMode: "doc_pip",
    });
    expect(window.pvuv).toHaveBeenLastCalledWith("event", "popup_control_used", {
      popupAction: "add_1m",
      popupRenderMode: "doc_pip",
    });

    trackPopupCompleted({
      popupRenderMode: "mobile_fullscreen",
      popupTimerMode: "countdown",
      popupDurationSec: 300,
    });
    expect(window.pvuv).toHaveBeenLastCalledWith("event", "popup_completed", {
      popupRenderMode: "mobile_fullscreen",
      popupTimerMode: "countdown",
      popupDurationSec: 300,
    });

    trackPopupPresetSaved({ popupSaveKind: "link" });
    expect(window.pvuv).toHaveBeenLastCalledWith("event", "popup_preset_saved", {
      popupSaveKind: "link",
    });
  });

  it("suppresses popup_* telemetry during ?qa=1 sessions", () => {
    expect(isPopupQaSession("?qa=1")).toBe(true);
    expect(isPopupQaSession("?mode=countdown")).toBe(false);

    window.history.replaceState(null, "", "/popup-timer?qa=1");
    trackPopupLaunched({
      popupRenderMode: "doc_pip",
      popupTimerMode: "countdown",
      popupDurationSec: 600,
      popupSourcePage: "popup-timer",
      popupLaunchTrigger: "preset",
    });
    trackPopupControlUsed({ popupAction: "pause", popupRenderMode: "doc_pip" });
    trackPopupCompleted({
      popupRenderMode: "doc_pip",
      popupTimerMode: "countdown",
      popupDurationSec: 600,
    });
    trackPopupPresetSaved({ popupSaveKind: "bookmark" });

    expect(window.pvuv).not.toHaveBeenCalled();

    // Standalone window analytics must not inject f.js during ?qa=1 sessions
    const scriptsBefore = document.head.querySelectorAll("script").length;
    startPopupWindowAnalytics();
    expect(document.head.querySelectorAll("script").length).toBe(scriptsBefore);
  });

  it("allowlists only popup_* events on /popup-timer/window, dropping pageview and page_leave", () => {
    const onlyAutoEvents = JSON.stringify([
      {
        e: "pageview",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123&mode=countdown",
      },
      {
        e: "page_leave",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123",
      },
    ]);
    expect(
      redactPvuvBody(onlyAutoEvents, { allowedEventPrefix: "popup_" }),
    ).toBeNull();

    const mixedBatch = JSON.stringify([
      {
        e: "pageview",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123",
      },
      {
        e: "page_leave",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123",
      },
      {
        e: "popup_control_used",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123&sec=300",
        p: { popupAction: "pause", popupRenderMode: "window_open" },
      },
      {
        e: "popup_completed",
        u: "https://timeoverlay.co/popup-timer/window?ch=secret123&sec=300",
        p: {
          popupRenderMode: "window_open",
          popupTimerMode: "countdown",
          popupDurationSec: 300,
        },
      },
    ]);
    const cleaned = redactPvuvBody(mixedBatch, {
      allowedEventPrefix: "popup_",
    });
    expect(cleaned).not.toBeNull();
    const parsed = JSON.parse(cleaned!);
    expect(parsed).toHaveLength(2);
    expect(parsed.map((item: { e: string }) => item.e)).toEqual([
      "popup_control_used",
      "popup_completed",
    ]);
    expect(parsed[0].u).toBe("https://timeoverlay.co/popup-timer/window");
    expect(parsed[1].u).toBe("https://timeoverlay.co/popup-timer/window");
    expect(cleaned).not.toContain("secret123");
  });
});
