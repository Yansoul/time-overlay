import { describe, expect, it } from "vitest";

import {
  addPopupTimerMinute,
  computePopupSnapshot,
  createPopupTimerState,
  cyclePopupTimerTheme,
  formatPopupDuration,
  markPopupCompletedNotified,
  pausePopupTimer,
  resetPopupTimer,
  setPopupTimerDuration,
  setPopupTimerMode,
  setPopupTimerOvertime,
  startPopupTimer,
} from "@/lib/popup-timer/engine";
import {
  buildPopupPresetUrl,
  buildPopupWindowUrl,
  decodePopupPresetQuery,
  encodePopupPresetQuery,
  loadRecentPopupDurations,
  parseFreeformDurationInput,
  saveRecentPopupDuration,
} from "@/lib/popup-timer/presets";
import { resolvePopupThemeColors } from "@/lib/popup-timer/themes";

describe("popup timer wall-clock engine", () => {
  it("computes countdown from targetEndTime without interval drift across long background jumps", () => {
    const t0 = 1_700_000_000_000;
    const state = createPopupTimerState(
      { mode: "countdown", durationSec: 600, autoStart: true },
      t0,
    );

    expect(state.status).toBe("running");
    expect(state.targetEndTimeMs).toBe(t0 + 600_000);

    // Jump straight forward 9 minutes 55.2 seconds (simulating throttled tab)
    const snap = computePopupSnapshot(state, t0 + 595_200);
    expect(snap.formatted).toBe("00:05");
    expect(snap.isOvertime).toBe(false);
    expect(snap.phase).toBe("critical");
    expect(snap.shouldTriggerCompletion).toBe(false);

    // Cross zero by 12.4s with overtime enabled
    const overtimeSnap = computePopupSnapshot(state, t0 + 612_400);
    expect(overtimeSnap.isOvertime).toBe(true);
    expect(overtimeSnap.phase).toBe("overtime");
    expect(overtimeSnap.formatted).toBe("+00:12");
    expect(overtimeSnap.shouldTriggerCompletion).toBe(true);

    // Marking completion prevents duplicate chimes while overtime continues
    const notified = markPopupCompletedNotified(state, t0 + 612_400);
    const nextOvertime = computePopupSnapshot(notified, t0 + 615_000);
    expect(nextOvertime.shouldTriggerCompletion).toBe(false);
    expect(nextOvertime.formatted).toBe("+00:15");
    expect(nextOvertime.isPulsing).toBe(true);
  });

  it("stops cleanly at 00:00 when overtime is disabled", () => {
    const t0 = 1_700_000_000_000;
    const state = createPopupTimerState(
      {
        mode: "countdown",
        durationSec: 60,
        autoStart: true,
        overtimeEnabled: false,
      },
      t0,
    );

    const atZero = computePopupSnapshot(state, t0 + 65_000);
    expect(atZero.formatted).toBe("00:00");
    expect(atZero.isOvertime).toBe(false);
    expect(atZero.isFinished).toBe(true);
    expect(atZero.shouldTriggerCompletion).toBe(true);

    const finished = markPopupCompletedNotified(state, t0 + 65_000);
    expect(finished.status).toBe("finished");
    expect(finished.targetEndTimeMs).toBeNull();
  });

  it("handles pause, resume, +1m, reset, and duration edits accurately", () => {
    const t0 = 1_700_000_000_000;
    let state = createPopupTimerState(
      { mode: "countdown", durationSec: 300, autoStart: true },
      t0,
    );

    // Pause after 45 seconds -> 255s left
    state = pausePopupTimer(state, t0 + 45_000);
    expect(state.status).toBe("paused");
    expect(computePopupSnapshot(state, t0 + 999_999).formatted).toBe("04:15");

    // Resume 100s later -> targetEndTime shifts cleanly
    state = startPopupTimer(state, t0 + 145_000);
    expect(computePopupSnapshot(state, t0 + 145_000).formatted).toBe("04:15");

    // Add +1m while running -> 05:15
    state = addPopupTimerMinute(state, t0 + 145_000);
    expect(computePopupSnapshot(state, t0 + 145_000).formatted).toBe("05:15");

    // Reset returns to idle full duration
    state = resetPopupTimer(state, t0 + 150_000, false);
    expect(state.status).toBe("idle");
    expect(computePopupSnapshot(state, t0 + 150_000).formatted).toBe("06:00");

    // Changing duration resets countdown cleanly
    state = setPopupTimerDuration(state, 900, t0 + 160_000);
    expect(computePopupSnapshot(state, t0 + 160_000).formatted).toBe("15:00");

    // Disabling overtime while in overtime clamps to finished
    let over = createPopupTimerState(
      { mode: "countdown", durationSec: 10, autoStart: true, overtimeEnabled: true },
      t0,
    );
    over = setPopupTimerOvertime(over, false, t0 + 15_000);
    expect(over.status).toBe("finished");
  });

  it("computes stopwatch from startTime + accumulatedMs without drift", () => {
    const t0 = 1_700_000_000_000;
    let state = createPopupTimerState(
      { mode: "stopwatch", autoStart: true },
      t0,
    );

    expect(computePopupSnapshot(state, t0 + 3_725_000).formatted).toBe("01:02:05");

    // Pause at 62.5s
    state = pausePopupTimer(state, t0 + 62_500);
    expect(state.accumulatedMs).toBe(62_500);
    expect(computePopupSnapshot(state, t0 + 500_000).formatted).toBe("01:02");

    // Resume and advance another 58s -> 120.5s = 02:00
    state = startPopupTimer(state, t0 + 500_000);
    expect(computePopupSnapshot(state, t0 + 558_000).formatted).toBe("02:00");

    // +1m adds 60s
    state = addPopupTimerMinute(state, t0 + 558_000);
    expect(computePopupSnapshot(state, t0 + 558_000).formatted).toBe("03:00");

    // Switching mode back to countdown preserves running state
    state = setPopupTimerMode(state, "countdown", t0 + 560_000);
    expect(state.mode).toBe("countdown");
    expect(state.status).toBe("running");
  });

  it("cycles through all 4 themes and applies stage high-contrast color phases", () => {
    let state = createPopupTimerState({ theme: "dark" });
    state = cyclePopupTimerTheme(state);
    expect(state.theme).toBe("light");
    state = cyclePopupTimerTheme(state);
    expect(state.theme).toBe("stage");
    state = cyclePopupTimerTheme(state);
    expect(state.theme).toBe("focus");
    state = cyclePopupTimerTheme(state);
    expect(state.theme).toBe("dark");

    const normal = resolvePopupThemeColors("stage", "normal");
    const warning = resolvePopupThemeColors("stage", "warning");
    const overtime = resolvePopupThemeColors("stage", "overtime");
    expect(normal.bg).toBe("#050507");
    expect(warning.bg).toBe("#FFB800");
    expect(warning.text).toBe("#09090B");
    expect(overtime.bg).toBe("#DC2626");
    expect(overtime.text).toBe("#FFFFFF");
  });

  it("formats durations cleanly for MM:SS and HH:MM:SS", () => {
    expect(formatPopupDuration(0)).toBe("00:00");
    expect(formatPopupDuration(600)).toBe("10:00");
    expect(formatPopupDuration(3661)).toBe("01:01:01");
    expect(formatPopupDuration(75, "+")).toBe("+01:15");
  });
});

describe("popup timer presets, URL codec, and recent localStorage", () => {
  it("parses freeform duration strings cleanly", () => {
    expect(parseFreeformDurationInput("10:00")).toBe(600);
    expect(parseFreeformDurationInput("01:30:15")).toBe(5415);
    expect(parseFreeformDurationInput("25")).toBe(1500);
    expect(parseFreeformDurationInput("15m")).toBe(900);
    expect(parseFreeformDurationInput("90s")).toBe(90);
    expect(parseFreeformDurationInput("1m 30s")).toBe(90);
    expect(parseFreeformDurationInput("1h 5m")).toBe(3900);
    expect(parseFreeformDurationInput("")).toBeNull();
    expect(parseFreeformDurationInput("0")).toBeNull();
    expect(parseFreeformDurationInput("10:99")).toBeNull();
    expect(parseFreeformDurationInput("abc")).toBeNull();
  });

  it("encodes and decodes preset URLs and independent window URLs", () => {
    const config = {
      mode: "countdown" as const,
      durationSec: 1500,
      theme: "stage" as const,
      autoStart: true,
      soundEnabled: false,
      overtimeEnabled: true,
      label: "Keynote",
    };

    const query = encodePopupPresetQuery(config, {
      channel: "abc12345",
      source: "stage-timer",
    });
    const decoded = decodePopupPresetQuery(query);
    expect(decoded).toEqual({
      ...config,
      channel: "abc12345",
      source: "stage-timer",
    });

    const presetUrl = buildPopupPresetUrl(
      "https://timeoverlay.co",
      "/ja/popup-timer",
      config,
    );
    expect(presetUrl).toContain("https://timeoverlay.co/ja/popup-timer?");
    expect(decodePopupPresetQuery(new URL(presetUrl).search)).toMatchObject({
      mode: "countdown",
      durationSec: 1500,
      theme: "stage",
      soundEnabled: false,
    });

    const windowUrl = buildPopupWindowUrl("https://timeoverlay.co", config, {
      channel: "chan_99",
    });
    expect(windowUrl).toContain("https://timeoverlay.co/popup-timer/window?");
    expect(windowUrl).toContain("ch=chan_99");
  });

  it("persists at most 3 unique MRU durations in localStorage", () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    expect(loadRecentPopupDurations(storage)).toEqual([]);
    expect(saveRecentPopupDuration(180, storage)).toEqual([180]);
    expect(saveRecentPopupDuration(420, storage)).toEqual([420, 180]);
    expect(saveRecentPopupDuration(720, storage)).toEqual([720, 420, 180]);
    // 4th pushes oldest out
    expect(saveRecentPopupDuration(1200, storage)).toEqual([1200, 720, 420]);
    // Re-selecting existing moves it to front without duplicating
    expect(saveRecentPopupDuration(420, storage)).toEqual([420, 1200, 720]);
    expect(loadRecentPopupDurations(storage)).toEqual([420, 1200, 720]);

    // Corrupt storage degrades safely
    map.set("timeoverlay.popup.recentDurations.v1", "{bad json");
    expect(loadRecentPopupDurations(storage)).toEqual([]);
  });
});
