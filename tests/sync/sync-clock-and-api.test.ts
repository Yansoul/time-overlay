// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StageShareModal } from "@/components/stage/stage-share-modal";
import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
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
  getStageTimerPhase,
  SyncClock,
} from "@/lib/sync/clock";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";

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
    expect(html).toContain("OBS Transparent (1920x1080 Browser Source)");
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
});
