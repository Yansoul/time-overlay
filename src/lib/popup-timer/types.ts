export type PopupTimerMode = "countdown" | "stopwatch";

export type PopupThemeId = "dark" | "light" | "stage" | "focus";

export type PopupRenderMode =
  | "doc_pip"
  | "video_pip"
  | "window_open"
  | "mobile_fullscreen";

export type PopupLaunchTrigger = "preset" | "custom" | "quick_button";

export type PopupControlAction =
  | "pause"
  | "resume"
  | "add_1m"
  | "reset"
  | "theme"
  | "mute";

export type PopupSaveKind = "link" | "bookmark";

export type PopupSourcePage =
  | "popup-timer"
  | "home"
  | "obs-countdown-timer"
  | "stream-timer"
  | "stage-timer"
  | "event-timer"
  | "presentation-timer"
  | "speaker-timer"
  | "stopwatch-overlay";

export type PopupTimerStatus = "idle" | "running" | "paused" | "finished";

export type PopupTimerPhase = "normal" | "warning" | "critical" | "overtime";

export type PopupTimerConfig = {
  mode: PopupTimerMode;
  durationSec: number;
  theme: PopupThemeId;
  autoStart: boolean;
  soundEnabled: boolean;
  overtimeEnabled: boolean;
  label?: string;
  /** Optional starting remaining ms for countdown (may be negative when inheriting overtime). */
  initialRemainingMs?: number;
  /** Optional starting elapsed ms for stopwatch (when inheriting an already-running countup). */
  initialElapsedMs?: number;
  /** Optional wall-clock target end timestamp (for zero-drift standalone window sync). */
  targetEndTimeMs?: number | null;
  /** Optional wall-clock start timestamp (for zero-drift standalone window stopwatch sync). */
  startTimeMs?: number | null;
  /** Whether completion chime was already handled (e.g. launching already in overtime). */
  completedNotified?: boolean;
};

export type PopupTimerState = {
  mode: PopupTimerMode;
  status: PopupTimerStatus;
  durationMs: number;
  targetEndTimeMs: number | null;
  remainingMsAtPause: number;
  startTimeMs: number | null;
  accumulatedMs: number;
  theme: PopupThemeId;
  soundEnabled: boolean;
  overtimeEnabled: boolean;
  completedNotified: boolean;
  visualPulseUntilMs: number;
  label?: string;
};

export type PopupDisplaySnapshot = {
  formatted: string;
  displayMs: number;
  progress: number;
  phase: PopupTimerPhase;
  isOvertime: boolean;
  isFinished: boolean;
  shouldTriggerCompletion: boolean;
  isPulsing: boolean;
};

export const POPUP_THEMES: readonly PopupThemeId[] = [
  "dark",
  "light",
  "stage",
  "focus",
] as const;

export const POPUP_DEFAULT_DURATION_SEC = 600;
export const POPUP_MIN_DURATION_SEC = 1;
export const POPUP_MAX_DURATION_SEC = 359_999; // 99:59:59

export const DEFAULT_POPUP_CONFIG: PopupTimerConfig = {
  mode: "countdown",
  durationSec: POPUP_DEFAULT_DURATION_SEC,
  theme: "dark",
  autoStart: true,
  soundEnabled: true,
  overtimeEnabled: true,
};
