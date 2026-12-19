import {
  DEFAULT_POPUP_CONFIG,
  POPUP_MAX_DURATION_SEC,
  POPUP_MIN_DURATION_SEC,
  POPUP_THEMES,
  type PopupDisplaySnapshot,
  type PopupThemeId,
  type PopupTimerConfig,
  type PopupTimerMode,
  type PopupTimerPhase,
  type PopupTimerState,
} from "./types";

export const COMPLETION_PULSE_DURATION_MS = 3200;

export function clampPopupDurationSec(seconds: number): number {
  if (!Number.isFinite(seconds)) {
    return DEFAULT_POPUP_CONFIG.durationSec;
  }
  return Math.max(
    POPUP_MIN_DURATION_SEC,
    Math.min(POPUP_MAX_DURATION_SEC, Math.round(seconds)),
  );
}

export function formatPopupDuration(totalSeconds: number, prefix = ""): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) {
    const hh = String(hours).padStart(2, "0");
    return `${prefix}${hh}:${mm}:${ss}`;
  }
  return `${prefix}${mm}:${ss}`;
}

export function createPopupTimerState(
  config: Partial<PopupTimerConfig> = {},
  nowMs = Date.now(),
): PopupTimerState {
  const mode: PopupTimerMode = config.mode === "stopwatch" ? "stopwatch" : "countdown";
  const durationSec = clampPopupDurationSec(
    config.durationSec ?? DEFAULT_POPUP_CONFIG.durationSec,
  );
  const durationMs = durationSec * 1000;
  const theme: PopupThemeId =
    config.theme && POPUP_THEMES.includes(config.theme)
      ? config.theme
      : DEFAULT_POPUP_CONFIG.theme;
  const soundEnabled = config.soundEnabled ?? DEFAULT_POPUP_CONFIG.soundEnabled;
  const overtimeEnabled = config.overtimeEnabled ?? DEFAULT_POPUP_CONFIG.overtimeEnabled;
  const autoStart = config.autoStart ?? false;
  const initialRemainingMs =
    typeof config.initialRemainingMs === "number" &&
    Number.isFinite(config.initialRemainingMs)
      ? overtimeEnabled
        ? config.initialRemainingMs
        : Math.max(0, config.initialRemainingMs)
      : durationMs;
  const initialElapsedMs =
    typeof config.initialElapsedMs === "number" &&
    Number.isFinite(config.initialElapsedMs)
      ? Math.max(0, config.initialElapsedMs)
      : 0;
  const completedNotified =
    config.completedNotified ??
    (mode === "countdown" && initialRemainingMs <= 0);

  // If explicit wall-clock anchors are supplied (e.g. standalone window handoff),
  // restore running state directly against the exact anchor with zero drift.
  if (
    autoStart &&
    mode === "countdown" &&
    typeof config.targetEndTimeMs === "number" &&
    Number.isFinite(config.targetEndTimeMs)
  ) {
    const remainingNow = config.targetEndTimeMs - nowMs;
    if (!overtimeEnabled && remainingNow <= 0) {
      return {
        mode,
        status: "finished",
        durationMs,
        targetEndTimeMs: null,
        remainingMsAtPause: 0,
        startTimeMs: null,
        accumulatedMs: 0,
        theme,
        soundEnabled,
        overtimeEnabled,
        completedNotified: true,
        visualPulseUntilMs: 0,
        label: config.label,
      };
    }
    return {
      mode,
      status: "running",
      durationMs,
      targetEndTimeMs: config.targetEndTimeMs,
      remainingMsAtPause: remainingNow,
      startTimeMs: null,
      accumulatedMs: 0,
      theme,
      soundEnabled,
      overtimeEnabled,
      completedNotified: config.completedNotified ?? remainingNow <= 0,
      visualPulseUntilMs: 0,
      label: config.label,
    };
  }

  if (
    autoStart &&
    mode === "stopwatch" &&
    typeof config.startTimeMs === "number" &&
    Number.isFinite(config.startTimeMs)
  ) {
    return {
      mode,
      status: "running",
      durationMs,
      targetEndTimeMs: null,
      remainingMsAtPause: durationMs,
      startTimeMs: config.startTimeMs,
      accumulatedMs: initialElapsedMs,
      theme,
      soundEnabled,
      overtimeEnabled,
      completedNotified: false,
      visualPulseUntilMs: 0,
      label: config.label,
    };
  }

  const base: PopupTimerState = {
    mode,
    status: "idle",
    durationMs,
    targetEndTimeMs: null,
    remainingMsAtPause: initialRemainingMs,
    startTimeMs: null,
    accumulatedMs: initialElapsedMs,
    theme,
    soundEnabled,
    overtimeEnabled,
    completedNotified,
    visualPulseUntilMs: 0,
    label: config.label,
  };

  return autoStart ? startPopupTimer(base, nowMs) : base;
}

export function getRawRemainingMs(state: PopupTimerState, nowMs: number): number {
  if (state.mode !== "countdown") {
    return 0;
  }
  if (state.status === "running" && state.targetEndTimeMs !== null) {
    return state.targetEndTimeMs - nowMs;
  }
  if (state.status === "finished") {
    return 0;
  }
  return state.remainingMsAtPause;
}

export function getRawElapsedMs(state: PopupTimerState, nowMs: number): number {
  if (state.mode !== "stopwatch") {
    return 0;
  }
  if (state.status === "running" && state.startTimeMs !== null) {
    return Math.max(0, nowMs - state.startTimeMs + state.accumulatedMs);
  }
  return Math.max(0, state.accumulatedMs);
}

export function startPopupTimer(
  state: PopupTimerState,
  nowMs: number,
): PopupTimerState {
  if (state.status === "running") {
    return state;
  }

  if (state.mode === "stopwatch") {
    return {
      ...state,
      status: "running",
      startTimeMs: nowMs,
      targetEndTimeMs: null,
    };
  }

  const baseRemaining =
    state.status === "finished" ||
    (!state.overtimeEnabled && state.remainingMsAtPause <= 0)
      ? state.durationMs
      : state.remainingMsAtPause;

  const restartingFresh =
    state.status === "finished" ||
    (!state.overtimeEnabled && state.remainingMsAtPause <= 0);

  return {
    ...state,
    status: "running",
    targetEndTimeMs: nowMs + baseRemaining,
    remainingMsAtPause: baseRemaining,
    completedNotified: restartingFresh ? false : state.completedNotified,
    visualPulseUntilMs: restartingFresh ? 0 : state.visualPulseUntilMs,
  };
}

export function pausePopupTimer(
  state: PopupTimerState,
  nowMs: number,
): PopupTimerState {
  if (state.status !== "running") {
    return state;
  }

  if (state.mode === "stopwatch") {
    return {
      ...state,
      status: "paused",
      accumulatedMs: getRawElapsedMs(state, nowMs),
      startTimeMs: null,
    };
  }

  const remaining = getRawRemainingMs(state, nowMs);
  const clampedRemaining = state.overtimeEnabled ? remaining : Math.max(0, remaining);

  if (!state.overtimeEnabled && clampedRemaining <= 0) {
    return {
      ...state,
      status: "finished",
      remainingMsAtPause: 0,
      targetEndTimeMs: null,
    };
  }

  return {
    ...state,
    status: "paused",
    remainingMsAtPause: clampedRemaining,
    targetEndTimeMs: null,
  };
}

export function togglePopupTimer(
  state: PopupTimerState,
  nowMs: number,
): PopupTimerState {
  return state.status === "running"
    ? pausePopupTimer(state, nowMs)
    : startPopupTimer(state, nowMs);
}

export function addPopupTimerMinute(
  state: PopupTimerState,
  nowMs: number,
  deltaMs = 60_000,
): PopupTimerState {
  if (state.mode === "stopwatch") {
    if (state.status === "running" && state.startTimeMs !== null) {
      return {
        ...state,
        accumulatedMs: state.accumulatedMs + deltaMs,
      };
    }
    return {
      ...state,
      accumulatedMs: Math.max(0, state.accumulatedMs + deltaMs),
    };
  }

  const maxMs = POPUP_MAX_DURATION_SEC * 1000;
  const nextDurationMs = Math.min(maxMs, state.durationMs + deltaMs);

  if (state.status === "running" && state.targetEndTimeMs !== null) {
    const currentRemaining = state.targetEndTimeMs - nowMs;
    const nextRemaining = Math.min(maxMs, Math.max(0, currentRemaining) + deltaMs);
    return {
      ...state,
      durationMs: Math.max(nextDurationMs, nextRemaining),
      targetEndTimeMs: nowMs + nextRemaining,
      remainingMsAtPause: nextRemaining,
      completedNotified: nextRemaining > 0 ? false : state.completedNotified,
    };
  }

  const nextRemaining = Math.min(
    maxMs,
    Math.max(0, state.remainingMsAtPause) + deltaMs,
  );
  return {
    ...state,
    status: state.status === "finished" ? "paused" : state.status,
    durationMs: Math.max(nextDurationMs, nextRemaining),
    remainingMsAtPause: nextRemaining,
    completedNotified: false,
  };
}

export function resetPopupTimer(
  state: PopupTimerState,
  nowMs: number,
  autoStart = false,
): PopupTimerState {
  const resetState: PopupTimerState = {
    ...state,
    status: "idle",
    targetEndTimeMs: null,
    remainingMsAtPause: state.durationMs,
    startTimeMs: null,
    accumulatedMs: 0,
    completedNotified: false,
    visualPulseUntilMs: 0,
  };
  return autoStart ? startPopupTimer(resetState, nowMs) : resetState;
}

export function setPopupTimerDuration(
  state: PopupTimerState,
  durationSec: number,
  nowMs: number,
): PopupTimerState {
  const clampedSec = clampPopupDurationSec(durationSec);
  const durationMs = clampedSec * 1000;
  const wasRunning = state.status === "running";

  if (state.mode === "stopwatch") {
    return {
      ...state,
      durationMs,
      remainingMsAtPause: durationMs,
    };
  }

  return {
    ...state,
    durationMs,
    remainingMsAtPause: durationMs,
    targetEndTimeMs: wasRunning ? nowMs + durationMs : null,
    status: wasRunning ? "running" : "idle",
    completedNotified: false,
    visualPulseUntilMs: 0,
  };
}

export function setPopupTimerMode(
  state: PopupTimerState,
  mode: PopupTimerMode,
  nowMs: number,
): PopupTimerState {
  if (state.mode === mode) {
    return state;
  }
  const wasRunning = state.status === "running";
  const switched: PopupTimerState = {
    ...state,
    mode,
    status: "idle",
    targetEndTimeMs: null,
    remainingMsAtPause: state.durationMs,
    startTimeMs: null,
    accumulatedMs: 0,
    completedNotified: false,
    visualPulseUntilMs: 0,
  };
  return wasRunning ? startPopupTimer(switched, nowMs) : switched;
}

export function setPopupTimerTheme(
  state: PopupTimerState,
  theme: PopupThemeId,
): PopupTimerState {
  if (!POPUP_THEMES.includes(theme)) {
    return state;
  }
  return { ...state, theme };
}

export function cyclePopupTimerTheme(state: PopupTimerState): PopupTimerState {
  const index = POPUP_THEMES.indexOf(state.theme);
  const next = POPUP_THEMES[(index + 1) % POPUP_THEMES.length];
  return { ...state, theme: next };
}

export function togglePopupTimerSound(state: PopupTimerState): PopupTimerState {
  return { ...state, soundEnabled: !state.soundEnabled };
}

export function setPopupTimerSound(
  state: PopupTimerState,
  soundEnabled: boolean,
): PopupTimerState {
  if (state.soundEnabled === soundEnabled) {
    return state;
  }
  return { ...state, soundEnabled };
}

export function setPopupTimerOvertime(
  state: PopupTimerState,
  overtimeEnabled: boolean,
  nowMs: number,
): PopupTimerState {
  if (state.overtimeEnabled === overtimeEnabled) {
    return state;
  }
  if (!overtimeEnabled && state.mode === "countdown") {
    const remaining = getRawRemainingMs(state, nowMs);
    if (remaining <= 0) {
      return {
        ...state,
        overtimeEnabled: false,
        status: "finished",
        targetEndTimeMs: null,
        remainingMsAtPause: 0,
      };
    }
  }
  return { ...state, overtimeEnabled };
}

export function markPopupCompletedNotified(
  state: PopupTimerState,
  nowMs: number,
): PopupTimerState {
  const nextStatus =
    state.mode === "countdown" && !state.overtimeEnabled && state.status === "running"
      ? "finished"
      : state.status;
  return {
    ...state,
    status: nextStatus,
    targetEndTimeMs: nextStatus === "finished" ? null : state.targetEndTimeMs,
    remainingMsAtPause: nextStatus === "finished" ? 0 : state.remainingMsAtPause,
    completedNotified: true,
    visualPulseUntilMs: nowMs + COMPLETION_PULSE_DURATION_MS,
  };
}

function resolveCountdownPhase(
  remainingMs: number,
  durationMs: number,
  overtimeEnabled: boolean,
): PopupTimerPhase {
  if (remainingMs < 0 && overtimeEnabled) {
    return "overtime";
  }
  if (remainingMs <= 0) {
    return "critical";
  }
  const warningThresholdMs = Math.min(120_000, Math.max(15_000, durationMs * 0.2));
  const criticalThresholdMs = Math.min(15_000, Math.max(5_000, durationMs * 0.05));
  if (remainingMs <= criticalThresholdMs) {
    return "critical";
  }
  if (remainingMs <= warningThresholdMs) {
    return "warning";
  }
  return "normal";
}

export function computePopupSnapshot(
  state: PopupTimerState,
  nowMs: number,
): PopupDisplaySnapshot {
  const isPulsing = state.visualPulseUntilMs > nowMs;

  if (state.mode === "stopwatch") {
    const elapsedMs = getRawElapsedMs(state, nowMs);
    const totalSeconds = Math.floor(elapsedMs / 1000);
    // Subtle repeating 60-second sweep on stopwatch progress bar
    const progress = (elapsedMs % 60_000) / 60_000;
    return {
      formatted: formatPopupDuration(totalSeconds),
      displayMs: elapsedMs,
      progress,
      phase: "normal",
      isOvertime: false,
      isFinished: false,
      shouldTriggerCompletion: false,
      isPulsing,
    };
  }

  const rawRemainingMs = getRawRemainingMs(state, nowMs);
  const crossedZero = state.status === "running" && rawRemainingMs <= 0;
  const shouldTriggerCompletion = crossedZero && !state.completedNotified;

  if (rawRemainingMs < 0 && state.overtimeEnabled) {
    const overtimeSeconds = Math.floor(Math.abs(rawRemainingMs) / 1000);
    return {
      formatted: formatPopupDuration(overtimeSeconds, "+"),
      displayMs: rawRemainingMs,
      progress: 0,
      phase: "overtime",
      isOvertime: true,
      isFinished: false,
      shouldTriggerCompletion,
      isPulsing,
    };
  }

  const clampedRemainingMs = Math.max(0, rawRemainingMs);
  const displaySeconds =
    clampedRemainingMs === 0 ? 0 : Math.ceil(clampedRemainingMs / 1000);
  const progress =
    state.durationMs > 0
      ? Math.max(0, Math.min(1, clampedRemainingMs / state.durationMs))
      : 0;
  const phase = resolveCountdownPhase(
    rawRemainingMs,
    state.durationMs,
    state.overtimeEnabled,
  );
  const isFinished =
    !state.overtimeEnabled && (state.status === "finished" || clampedRemainingMs === 0);

  return {
    formatted: formatPopupDuration(displaySeconds),
    displayMs: clampedRemainingMs,
    progress,
    phase,
    isOvertime: false,
    isFinished,
    shouldTriggerCompletion,
    isPulsing,
  };
}
