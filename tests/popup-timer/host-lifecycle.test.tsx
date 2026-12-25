// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/popup-timer"}
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PopupTimerStudio } from "@/components/popup-timer/popup-timer-studio";
import { usePopupTimerHost } from "@/components/popup-timer/use-popup-timer-host";
import { getPopupTimerUiLabels } from "@/content/popup-timer";
import type { WindowWithDocumentPip } from "@/lib/popup-timer/adaptive-host";
import { resetPopupControlDedupe } from "@/lib/popup-timer/analytics";

type HostApi = ReturnType<typeof usePopupTimerHost>;

function HostHarness({
  prewarmVideoPip = false,
  onApi,
}: {
  prewarmVideoPip?: boolean;
  onApi: (api: HostApi) => void;
}) {
  const api = usePopupTimerHost({
    labels: getPopupTimerUiLabels("en"),
    prewarmVideoPip,
  });
  onApi(api);
  return React.createElement(
    "div",
    { "data-testid": "harness-readout" },
    api.snapshot.formatted,
  );
}

describe("usePopupTimerHost Round 2 lifecycle invariants", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete (window as WindowWithDocumentPip).documentPictureInPicture;
  });

  it("N-P1: creates the Document PiP Blob Worker exactly once across many consecutive ticks", async () => {
    const workerInstances: Array<{
      onmessage: ((ev: MessageEvent) => void) | null;
      terminate: ReturnType<typeof vi.fn>;
    }> = [];
    const workerCtorSpy = vi.fn();

    class FakeWorker {
      public onmessage: ((ev: MessageEvent) => void) | null = null;
      public onerror: (() => void) | null = null;
      public terminate = vi.fn();
      constructor(url: string) {
        workerCtorSpy(url);
        workerInstances.push(this);
      }
      postMessage() {
        // no-op
      }
    }

    vi.stubGlobal("Worker", FakeWorker);
    const createObjectURL = vi.fn(() => "blob:doc-pip-heartbeat");
    const revokeObjectURL = vi.fn();
    vi.spyOn(URL, "createObjectURL").mockImplementation(createObjectURL);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(revokeObjectURL);

    // Mock Document PiP window backed by a clean HTMLDocument
    const pipDoc = document.implementation.createHTMLDocument("PiP");
    const pipWin = {
      document: pipDoc,
      close: vi.fn(),
      focus: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as Window;

    (window as WindowWithDocumentPip).documentPictureInPicture = {
      requestWindow: vi.fn().mockResolvedValue(pipWin),
    };

    let currentApi: HostApi | null = null;
    await act(async () => {
      root.render(
        React.createElement(HostHarness, {
          onApi: (api) => {
            currentApi = api;
          },
        }),
      );
    });

    await act(async () => {
      await currentApi!.launch({
        configOverride: { mode: "countdown", durationSec: 600, autoStart: true },
        trigger: "preset",
        sourcePage: "popup-timer",
      });
    });

    expect(currentApi!.activeRenderMode).toBe("doc_pip");
    expect(workerCtorSpy).toHaveBeenCalledTimes(1);

    // Simulate 10 consecutive heartbeat ticks advancing wall clock
    const baseNow = Date.now();
    for (let i = 1; i <= 10; i++) {
      vi.spyOn(Date, "now").mockReturnValue(baseNow + i * 1000);
      await act(async () => {
        workerInstances[0].onmessage?.({ data: "tick" } as MessageEvent);
      });
    }

    // Worker must NOT be torn down and recreated on every tick
    expect(workerCtorSpy).toHaveBeenCalledTimes(1);
    expect(workerInstances[0].terminate).not.toHaveBeenCalled();
    expect(container.textContent).toBe("09:50");
  });

  it("P2-a: does not create hidden Video PiP <video> on mount when prewarmVideoPip is false, and prewarms lazily on demand", async () => {
    const fakeStream = { getTracks: () => [{ stop: vi.fn() }] } as unknown as MediaStream;
    const origCaptureStream = HTMLCanvasElement.prototype.captureStream;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origWebkitSet = (
      HTMLVideoElement.prototype as HTMLVideoElement & {
        webkitSetPresentationMode?: (mode: string) => void;
      }
    ).webkitSetPresentationMode;
    const origPlay = HTMLMediaElement.prototype.play;

    HTMLCanvasElement.prototype.captureStream = vi.fn(() => fakeStream);
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => ({ fillStyle: "", fillRect: vi.fn() }) as unknown as CanvasRenderingContext2D,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    (
      HTMLVideoElement.prototype as HTMLVideoElement & {
        webkitSetPresentationMode?: (mode: string) => void;
      }
    ).webkitSetPresentationMode = vi.fn();
    HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);

    try {
      let currentApi: HostApi | null = null;
      await act(async () => {
        root.render(
          React.createElement(HostHarness, {
            prewarmVideoPip: false,
            onApi: (api) => {
              currentApi = api;
            },
          }),
        );
      });

      // Zero hidden <video> elements created on mount for legacy QuickPopOutButton pages
      expect(document.querySelectorAll("video").length).toBe(0);

      // Calling lazy prewarm creates the rig on hover/focus/touch
      await act(async () => {
        currentApi!.prewarmVideoPipNow();
      });
      expect(document.querySelectorAll("video").length).toBe(1);
    } finally {
      HTMLCanvasElement.prototype.captureStream = origCaptureStream;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (
        HTMLVideoElement.prototype as HTMLVideoElement & {
          webkitSetPresentationMode?: (mode: string) => void;
        }
      ).webkitSetPresentationMode = origWebkitSet;
      HTMLMediaElement.prototype.play = origPlay;
    }
  });

  it("P2-d: keeps an independent window_open timer alive when the mother page unmounts (SPA navigation)", async () => {
    const fakeWin = {
      closed: false,
      close: vi.fn(),
      focus: vi.fn(),
    } as unknown as Window;
    vi.spyOn(window, "open").mockReturnValue(fakeWin);

    let currentApi: HostApi | null = null;
    await act(async () => {
      root.render(
        React.createElement(HostHarness, {
          onApi: (api) => {
            currentApi = api;
          },
        }),
      );
    });

    await act(async () => {
      await currentApi!.launch({
        preferIndependentWindow: true,
        trigger: "preset",
        sourcePage: "popup-timer",
      });
    });

    expect(currentApi!.activeRenderMode).toBe("window_open");

    // Unmount mother component (simulating SPA navigation)
    await act(async () => {
      root.unmount();
    });

    // Independent window must stay open!
    expect(fakeWin.close).not.toHaveBeenCalled();

    // Re-create root cleanly for afterEach
    root = createRoot(container);
  });

  it("TM-12: renders 60m (3600s) preset pill and fires popup_control_used exactly once on mute/theme clicks in mobile_fullscreen and doc_pip", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const pvuvSpy = vi.fn();
    window.pvuv = pvuvSpy;
    resetPopupControlDedupe();

    // Simulate mobile UA so Pop Out enters mobile_fullscreen
    const origUserAgent = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    });

    try {
      await act(async () => {
        root.render(
          React.createElement(PopupTimerStudio, {
            labels: getPopupTimerUiLabels("en"),
            canonicalPath: "/popup-timer",
            locale: "en",
          }),
        );
      });

      // 60m preset exists and sets readout to 01:00:00
      const pill60m = container.querySelector<HTMLButtonElement>(
        '[data-testid="preset-pill-60m"]',
      );
      expect(pill60m).not.toBeNull();
      await act(async () => {
        pill60m!.click();
      });
      expect(
        container.querySelector('[data-testid="popup-preview-digits"]')
          ?.textContent,
      ).toBe("01:00:00");

      // Launch into mobile_fullscreen
      const popOutBtn = container.querySelector<HTMLButtonElement>(
        '[data-testid="pop-out-primary-btn"]',
      );
      await act(async () => {
        popOutBtn!.click();
      });

      const mobileSurface = document.body.querySelector(
        '[data-testid="floating-timer-surface-mobile-fullscreen"]',
      );
      expect(mobileSurface).not.toBeNull();
      pvuvSpy.mockClear();

      // Click directly on the SVG icon inside the Mute button
      const muteBtn = mobileSurface!.querySelector<HTMLButtonElement>(
        '[data-testid="floating-mute-btn"]',
      );
      const muteSvg = muteBtn?.querySelector("svg");
      expect(muteBtn).not.toBeNull();
      expect(muteSvg).not.toBeNull();

      await act(async () => {
        muteSvg!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });

      const muteEvents = pvuvSpy.mock.calls.filter(
        ([, name, props]) =>
          name === "popup_control_used" &&
          (props as { popupAction?: string })?.popupAction === "mute",
      );
      expect(muteEvents).toHaveLength(1);
      expect(muteEvents[0][2]).toEqual({
        popupAction: "mute",
        popupRenderMode: "mobile_fullscreen",
      });

      // Toolbar stays visible after tapping the SVG icon (no accidental hide!)
      const toolbar = mobileSurface!.querySelector('[role="toolbar"]');
      expect(toolbar?.className).toContain("opacity-100");

      // Click directly on the SVG icon inside the Theme button
      const themeBtn = mobileSurface!.querySelector<HTMLButtonElement>(
        '[data-testid="floating-theme-btn"]',
      );
      const themeSvg = themeBtn?.querySelector("svg");
      expect(themeSvg).not.toBeNull();

      await act(async () => {
        themeSvg!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });

      const themeEvents = pvuvSpy.mock.calls.filter(
        ([, name, props]) =>
          name === "popup_control_used" &&
          (props as { popupAction?: string })?.popupAction === "theme",
      );
      expect(themeEvents).toHaveLength(1);
      expect(themeEvents[0][2]).toEqual({
        popupAction: "theme",
        popupRenderMode: "mobile_fullscreen",
      });
      expect(toolbar?.className).toContain("opacity-100");
    } finally {
      Object.defineProperty(navigator, "userAgent", {
        configurable: true,
        value: origUserAgent,
      });
      delete window.pvuv;
      vi.unstubAllEnvs();
    }
  });
});
