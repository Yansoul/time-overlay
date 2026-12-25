import type { RoomSnapshot } from "./types";

export type StageTimerPhase = "normal" | "warning" | "overtime" | "ended";

const MAX_ACCEPTED_RTT_MS = 1_500;
const STALE_SAMPLE_MS = 60_000;
export const MAX_OVERTIME_MS = 3_600_000;

/**
 * Monotonic NTP-lite clock calibrator.
 * Uses performance.now() so device system-clock drift or NTP jumps never break
 * the displayed countdown.
 */
export class SyncClock {
  private anchorPerfMs: number | null = null;
  private anchorServerMs: number | null = null;
  private bestRttMs = Number.POSITIVE_INFINITY;
  private lastSamplePerfMs = 0;

  constructor(private readonly perfNow: () => number = () => performance.now()) {}

  /**
   * Fallback seed for unidirectional WS pushes (which carry no RTT measurement).
   * Only initializes the anchor if unanchored and NEVER mutates bestRttMs so the
   * first real RTT sample (HTTP snapshot or WS sync_pong) immediately takes over.
   */
  seedIfUnanchored(serverNowMs: number, observedPerfMs = this.perfNow()): void {
    if (this.anchorPerfMs !== null && this.anchorServerMs !== null) {
      return;
    }
    this.anchorPerfMs = observedPerfMs;
    this.anchorServerMs = serverNowMs;
  }

  observe(serverNowMs: number, requestStartPerfMs: number, responsePerfMs = this.perfNow()): void {
    const rttMs = Math.max(0, responsePerfMs - requestStartPerfMs);
    const estimatedServerAtResponse = serverNowMs + rttMs / 2;

    if (this.anchorPerfMs === null || this.anchorServerMs === null) {
      this.anchorPerfMs = responsePerfMs;
      this.anchorServerMs = estimatedServerAtResponse;
      this.bestRttMs = rttMs;
      this.lastSamplePerfMs = responsePerfMs;
      return;
    }

    if (rttMs > MAX_ACCEPTED_RTT_MS) {
      return;
    }

    const sampleStale =
      this.lastSamplePerfMs === 0 ||
      responsePerfMs - this.lastSamplePerfMs > STALE_SAMPLE_MS;
    if (sampleStale || rttMs <= this.bestRttMs + 25) {
      this.anchorPerfMs = responsePerfMs;
      this.anchorServerMs = estimatedServerAtResponse;
      this.bestRttMs = sampleStale ? rttMs : Math.min(this.bestRttMs, rttMs);
      this.lastSamplePerfMs = responsePerfMs;
    }
  }

  nowServerMs(): number {
    if (this.anchorPerfMs === null || this.anchorServerMs === null) {
      return Date.now();
    }
    return this.anchorServerMs + Math.max(0, this.perfNow() - this.anchorPerfMs);
  }
}

export function computeRemainingMs(
  state: Pick<
    RoomSnapshot,
    "status" | "anchorServerMs" | "remainingMsAtAnchor" | "overtimeEnabled"
  >,
  nowServerMs: number,
): number {
  const raw =
    state.status === "running"
      ? state.remainingMsAtAnchor - Math.max(0, nowServerMs - state.anchorServerMs)
      : state.remainingMsAtAnchor;
  return state.overtimeEnabled ? Math.max(-MAX_OVERTIME_MS, raw) : Math.max(0, raw);
}

export function getStageTimerPhase(
  remainingMs: number,
  warningSeconds: number,
  overtimeEnabled: boolean,
): StageTimerPhase {
  if (remainingMs <= 0) {
    return overtimeEnabled ? "overtime" : "ended";
  }
  if (warningSeconds > 0 && remainingMs <= warningSeconds * 1000) {
    return "warning";
  }
  return "normal";
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Formats stage timer readout:
 * - Positive countdown uses Math.ceil so 00:01 stays visible for its full final second
 * - Overtime uses "+" prefix and Math.floor on elapsed overtime ms (+00:00 -> +00:01)
 */
export function formatStageCountdown(
  remainingMs: number,
  options: { alwaysShowHours?: boolean } = {},
): string {
  const alwaysShowHours = options.alwaysShowHours === true;

  if (remainingMs < 0) {
    const overtimeSeconds = Math.floor(Math.abs(remainingMs) / 1000);
    const hours = Math.floor(overtimeSeconds / 3600);
    const minutes = Math.floor((overtimeSeconds % 3600) / 60);
    const seconds = overtimeSeconds % 60;
    if (hours > 0 || alwaysShowHours) {
      const hh = alwaysShowHours ? pad2(hours) : String(hours);
      return `+${hh}:${pad2(minutes)}:${pad2(seconds)}`;
    }
    return `+${pad2(minutes)}:${pad2(seconds)}`;
  }

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0 || alwaysShowHours) {
    const hh = alwaysShowHours ? pad2(hours) : String(hours);
    return `${hh}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Formats Subathon timer readout as continuous HH:MM:SS beyond 24 hours
 * (for example 04:00:00, 24:00:00, 36:15:00, 100:00:00, 720:00:00).
 * The formatter itself never wraps, even past 999 hours.
 */
export function formatSubathonCountdown(remainingMs: number): string {
  return formatStageCountdown(remainingMs, { alwaysShowHours: true });
}

export function computeProgressRatio(
  remainingMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, remainingMs / durationMs));
}

export function formatWarningAlertLabel(warningSeconds: number): string {
  if (warningSeconds <= 0) {
    return "Alert Off";
  }
  if (warningSeconds < 60) {
    return `Alert ${warningSeconds}s`;
  }
  const minutes = Math.floor(warningSeconds / 60);
  const remSeconds = warningSeconds % 60;
  return remSeconds === 0
    ? `Alert ${minutes}m`
    : `Alert ${minutes}m ${remSeconds}s`;
}

/**
 * Coarse visual render key so running timers only trigger React state updates
 * when displayed digits, color phase, or 0.1% progress bar actually change.
 */
export function computeDisplayRenderKey(
  remainingMs: number,
  durationMs: number,
  warningSeconds: number,
  overtimeEnabled: boolean,
  alwaysShowHours = false,
): string {
  const formatted = formatStageCountdown(remainingMs, { alwaysShowHours });
  const phase = getStageTimerPhase(remainingMs, warningSeconds, overtimeEnabled);
  const progressStep = Math.round(computeProgressRatio(remainingMs, durationMs) * 1000);
  return `${formatted}|${phase}|${progressStep}`;
}

/**
 * Monotonic revision guard shared across HTTP command responses and WS pushes.
 */
export function selectNewerRoomState(
  current: RoomSnapshot | null,
  incoming: RoomSnapshot,
): RoomSnapshot {
  if (current && incoming.revision < current.revision) {
    return current;
  }
  return incoming;
}
