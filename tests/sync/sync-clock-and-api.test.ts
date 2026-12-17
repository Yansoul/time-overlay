// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { StageShareModal } from "@/components/stage/stage-share-modal";
import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
import { SyncDisplayScreen } from "@/components/sync/sync-display-screen";
import {
  buildControlUrl,
  buildDisplayUrl,
  buildObsDisplayUrl,
  maskControlUrlForDisplay,
  readControlTokenFromHash,
} from "@/lib/sync/api";
import {
  computeRemainingMs,
  formatStageCountdown,
  formatWarningAlertLabel,
  getStageTimerPhase,
  MAX_OVERTIME_MS,
  selectNewerRoomState,
  SyncClock,
} from "@/lib/sync/clock";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";
import type { RoomSnapshot } from "@/lib/sync/types";

describe("SyncClock and stage countdown math", () => {
  it("calibrates server offset using RTT/2 and tracks monotonically while rejecting high-RTT outliers", () => {
    let perf = 1000;
    const clock = new SyncClock(() => perf);

    // Request took 100ms (t0=1000, t1=1100), serverNowMs=50_000 -> server at t1 is 50_050
    perf = 1100;
    clock.observe(50_000, 1000, 1100);
    expect(clock.nowServerMs()).toBe(50_050);

    // 5 seconds later on monotonic clock -> 55_050
    perf = 6100;
    expect(clock.nowServerMs()).toBe(55_050);

    // High-RTT spike (>1500ms) is ignored
    perf = 8500;
    clock.observe(99_999, 6500, 8500);
    expect(clock.nowServerMs()).toBe(57_450);
  });

  it("[P0-2] WS seedIfUnanchored does not poison bestRttMs; real RTT sync_pong calibrates and later WS pushes never overwrite it", () => {
    let perf = 1000;
    const clock = new SyncClock(() => perf);

    // 1. Initial WS snapshot arrives with no RTT measurement (unidirectional push)
    clock.seedIfUnanchored(100_000, 1000);
    expect(clock.nowServerMs()).toBe(100_000);

    // 2. Real WS sync_pong arrives with RTT = 80ms (t0=1020, t1=1100), serverNowMs=100_120 -> estimated server at t1 = 100_160
    perf = 1100;
    clock.observe(100_120, 1020, 1100);
    expect(clock.nowServerMs()).toBe(100_160);

    // 3. Later unidirectional WS state push arrives with stale/skewed serverNowMs; seedIfUnanchored must NOT overwrite anchor
    perf = 2100;
    clock.seedIfUnanchored(99_000, 2100);
    expect(clock.nowServerMs()).toBe(101_160);
  });

  it("[P1-4] selectNewerRoomState drops stale lower-revision snapshots after HTTP advances revision", () => {
    const base: RoomSnapshot = {
      roomId: "k9M2xP7qR4sT8vW1yZ3aBc",
      status: "running",
      durationMs: 600_000,
      anchorServerMs: 1000,
      remainingMsAtAnchor: 600_000,
      warningSeconds: 120,
      overtimeEnabled: true,
      theme: "stage-dark",
      message: "",
      messageVisible: false,
      messageUpdatedAt: 1000,
      revision: 5,
      createdAt: 1000,
      lastActivityAt: 1000,
      expiresAt: 999_999,
    };
    const staleRev4: RoomSnapshot = { ...base, revision: 4, status: "paused" };
    const newerRev6: RoomSnapshot = { ...base, revision: 6, message: "Wrap up" };

    expect(selectNewerRoomState(base, staleRev4)).toBe(base);
    expect(selectNewerRoomState(base, newerRev6)).toBe(newerRev6);
  });

  it("[P2-1 & P2-3] formats sub-minute warning labels accurately and clamps overtime to -MAX_OVERTIME_MS", () => {
    expect(formatWarningAlertLabel(0)).toBe("Alert Off");
    expect(formatWarningAlertLabel(30)).toBe("Alert 30s");
    expect(formatWarningAlertLabel(90)).toBe("Alert 1m 30s");
    expect(formatWarningAlertLabel(120)).toBe("Alert 2m");

    expect(
      computeRemainingMs(
        {
          status: "running",
          anchorServerMs: 1_000,
          remainingMsAtAnchor: 1_000,
          overtimeEnabled: true,
        },
        1_000 + MAX_OVERTIME_MS + 900_000,
      ),
    ).toBe(-MAX_OVERTIME_MS);
  });

  it("formats positive countdown, hours, and red overtime (+MM:SS / +H:MM:SS)", () => {
    expect(formatStageCountdown(600_000)).toBe("10:00");
    expect(formatStageCountdown(1_001)).toBe("00:02");
    expect(formatStageCountdown(500)).toBe("00:01");
    expect(formatStageCountdown(0)).toBe("00:00");
    expect(formatStageCountdown(-1_200)).toBe("+00:01");
    expect(formatStageCountdown(-65_000)).toBe("+01:05");
    expect(formatStageCountdown(3_661_000)).toBe("1:01:01");
    expect(formatStageCountdown(-3_661_000)).toBe("+1:01:01");
  });

  it("resolves normal, warning, overtime, and ended phases accurately", () => {
    expect(getStageTimerPhase(300_000, 120, true)).toBe("normal");
    expect(getStageTimerPhase(120_000, 120, true)).toBe("warning");
    expect(getStageTimerPhase(0, 120, true)).toBe("overtime");
    expect(getStageTimerPhase(-5_000, 120, true)).toBe("overtime");
    expect(getStageTimerPhase(0, 120, false)).toBe("ended");

    expect(
      computeRemainingMs(
        {
          status: "running",
          anchorServerMs: 1000,
          remainingMsAtAnchor: 2000,
          overtimeEnabled: true,
        },
        5000,
      ),
    ).toBe(-2000);
  });
});

describe("Sync URL builders, roomRef hashing, and Clarity-safe ShareModal", () => {
  const ROOM_ID = "k9M2xP7qR4sT8vW1yZ3aBc";
  const SECRET_TOKEN = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-abcde";

  it("builds display, OBS transparent, and hash-only control URLs", () => {
    expect(buildDisplayUrl("https://timeoverlay.co", ROOM_ID)).toBe(
      `https://timeoverlay.co/sync/display/${ROOM_ID}`,
    );
    expect(buildObsDisplayUrl("https://timeoverlay.co", ROOM_ID)).toBe(
      `https://timeoverlay.co/sync/display/${ROOM_ID}?mode=transparent`,
    );
    expect(buildControlUrl("https://timeoverlay.co", ROOM_ID, SECRET_TOKEN)).toBe(
      `https://timeoverlay.co/sync/control/${ROOM_ID}#${SECRET_TOKEN}`,
    );
    expect(readControlTokenFromHash(`#${SECRET_TOKEN}`)).toBe(SECRET_TOKEN);
    expect(readControlTokenFromHash("#too-short")).toBeNull();
  });

  it("never exposes plaintext controlToken in ShareModal DOM or masked URL", () => {
    const masked = maskControlUrlForDisplay("https://timeoverlay.co", ROOM_ID);
    expect(masked).not.toContain(SECRET_TOKEN);
    expect(masked).toContain("#••••••••");

    const html = renderToStaticMarkup(
      React.createElement(StageShareModal, {
        open: true,
        origin: "https://timeoverlay.co",
        roomId: ROOM_ID,
        controlToken: SECRET_TOKEN,
        onClose: () => undefined,
      }),
    );
    expect(html).not.toContain(SECRET_TOKEN);
    expect(html).not.toContain("<a ");
    expect(html).toContain('data-clarity-mask="true"');
    expect(html).toContain('data-testid="control-qr-canvas"');
    expect(html).toContain("Copy OBS");
    expect(html).toContain("OBS transparent (1920x1080)");
    expect(html).toContain("Use Copy or Remote above.");
    expect(html).toContain("max-h-[90dvh]");
  });

  it("computes deterministic 16-char hex syncRoomRef distinct from raw roomId", async () => {
    const ref1 = await computeSyncRoomRef(ROOM_ID);
    const ref2 = await computeSyncRoomRef(ROOM_ID);
    expect(ref1).toMatch(/^[0-9a-f]{16}$/);
    expect(ref1).toBe(ref2);
    expect(ref1).not.toContain(ROOM_ID);
  });
});

describe("StageTimerDisplayView rendering", () => {
  it("escapes cue text as plain text (XSS-safe) and strips chrome in OBS transparent mode", () => {
    const xssPayload = "<img src=x onerror=alert(1)>";
    const fullscreenHtml = renderToStaticMarkup(
      React.createElement(StageTimerDisplayView, {
        remainingMs: 90_000,
        durationMs: 600_000,
        warningSeconds: 120,
        overtimeEnabled: true,
        theme: "stage-dark",
        message: xssPayload,
        messageVisible: true,
        status: "paused",
        variant: "fullscreen",
      }),
    );
    expect(fullscreenHtml).toContain('data-stage-phase="warning"');
    expect(fullscreenHtml).toContain("01:30");
    expect(fullscreenHtml).toContain("Paused");
    expect(fullscreenHtml).not.toContain("<img src=x");
    expect(fullscreenHtml).toContain("&lt;img src=x onerror=alert(1)&gt;");

    const obsHtml = renderToStaticMarkup(
      React.createElement(StageTimerDisplayView, {
        remainingMs: -15_000,
        durationMs: 600_000,
        warningSeconds: 120,
        overtimeEnabled: true,
        theme: "stage-green",
        message: "Wrap up",
        messageVisible: true,
        status: "paused",
        variant: "transparent",
      }),
    );
    expect(obsHtml).toContain('data-stage-phase="overtime"');
    expect(obsHtml).toContain("+00:15");
    expect(obsHtml).toContain("background-color:transparent");
    expect(obsHtml).not.toContain("Paused");
  });

  it("[P1-5] releases Screen Wake Lock immediately if request() resolves after unmount", async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const releaseSpy = vi.fn(() => Promise.resolve());
    let resolveWakeLock!: (sentinel: WakeLockSentinel) => void;
    const wakeLockRequest = vi.fn(
      () =>
        new Promise<WakeLockSentinel>((resolve) => {
          resolveWakeLock = resolve;
        }),
    );

    const originalWakeLock = (navigator as Navigator & { wakeLock?: unknown }).wakeLock;
    const originalFetch = globalThis.fetch;
    const originalWebSocket = globalThis.WebSocket;

    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value: { request: wakeLockRequest },
    });

    const runningSnap: RoomSnapshot = {
      roomId: "k9M2xP7qR4sT8vW1yZ3aBc",
      status: "running",
      durationMs: 600_000,
      anchorServerMs: Date.now(),
      remainingMsAtAnchor: 600_000,
      warningSeconds: 120,
      overtimeEnabled: true,
      theme: "stage-dark",
      message: "",
      messageVisible: false,
      messageUpdatedAt: Date.now(),
      revision: 2,
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
      expiresAt: Date.now() + 100_000,
    };

    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          state: runningSnap,
          presence: { displays: 1, controllers: 0 },
          serverNowMs: Date.now(),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    ) as typeof fetch;

    class StubWs {
      static OPEN = 1;
      readyState = 1;
      onopen: (() => void) | null = null;
      onmessage: (() => void) | null = null;
      onclose: (() => void) | null = null;
      onerror: (() => void) | null = null;
      send() {}
      close() {}
    }
    globalThis.WebSocket = StubWs as unknown as typeof WebSocket;

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(
          React.createElement(SyncDisplayScreen, {
            roomId: runningSnap.roomId,
            mode: "fullscreen",
          }),
        );
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(wakeLockRequest).toHaveBeenCalledTimes(1);

      // Unmount BEFORE wakeLock.request("screen") resolves
      await act(async () => {
        root.unmount();
      });

      // Now resolve the pending Wake Lock promise; it must immediately call release()
      resolveWakeLock({
        released: false,
        type: "screen",
        release: releaseSpy,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
        onrelease: null,
      } as unknown as WakeLockSentinel);
      await Promise.resolve();
      await Promise.resolve();

      expect(releaseSpy).toHaveBeenCalledTimes(1);
    } finally {
      container.remove();
      Object.defineProperty(navigator, "wakeLock", {
        configurable: true,
        value: originalWakeLock,
      });
      globalThis.fetch = originalFetch;
      globalThis.WebSocket = originalWebSocket;
    }
  });
});
