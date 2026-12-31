export type VisibilityStateValue = DocumentVisibilityState;

export type VisibilityAwareWatchdogOptions = {
  onTimeout: (info: { wasHidden: boolean }) => void;
  hiddenPollIntervalMs?: number;
  /**
   * Extra visible-time grace allowed across background wakes for a single
   * unchanged progress signature. Guarantees a woken worker gets time to
   * respond without letting repeated hide/show cycles extend the deadline
   * forever.
   */
  maxWakeGraceMs?: number;
  nowFn?: () => number;
  getVisibilityState?: () => VisibilityStateValue;
  addVisibilityListener?: (listener: () => void) => void;
  removeVisibilityListener?: (listener: () => void) => void;
  setTimeoutFn?: (callback: () => void, delayMs: number) => number;
  clearTimeoutFn?: (id: number) => void;
};

export type VisibilityAwareWatchdog = {
  arm: (timeoutMs: number, signature?: string) => void;
  clear: () => void;
  resetSession: () => void;
  wasHiddenDuringExport: () => boolean;
};

const DEFAULT_HIDDEN_POLL_INTERVAL_MS = 15_000;
const DEFAULT_MAX_WAKE_GRACE_MS = 30_000;

function defaultGetVisibilityState(): VisibilityStateValue {
  if (typeof document === "undefined") {
    return "visible";
  }
  return document.visibilityState;
}

function defaultAddVisibilityListener(listener: () => void) {
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", listener);
  }
}

function defaultRemoveVisibilityListener(listener: () => void) {
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", listener);
  }
}

function defaultSetTimeout(callback: () => void, delayMs: number): number {
  return window.setTimeout(callback, delayMs);
}

function defaultClearTimeout(id: number) {
  window.clearTimeout(id);
}

function defaultNow(): number {
  return Date.now();
}

/**
 * Watchdog timer that suspends stall detection while a tab is hidden and
 * tracks cumulative visible silence per progress signature.
 *
 * Returning to a tab after being backgrounded grants the remaining visible
 * budget (floored by a wake grace window, capped by `timeoutMs + maxWakeGraceMs`
 * of cumulative visible silence) so a newly woken worker is never killed on a
 * stale 15-second poll tail, yet repeated hide/show cycles without progress
 * still time out deterministically.
 */
export function createVisibilityAwareWatchdog({
  onTimeout,
  hiddenPollIntervalMs = DEFAULT_HIDDEN_POLL_INTERVAL_MS,
  maxWakeGraceMs = DEFAULT_MAX_WAKE_GRACE_MS,
  nowFn = defaultNow,
  getVisibilityState = defaultGetVisibilityState,
  addVisibilityListener = defaultAddVisibilityListener,
  removeVisibilityListener = defaultRemoveVisibilityListener,
  setTimeoutFn = defaultSetTimeout,
  clearTimeoutFn = defaultClearTimeout,
}: VisibilityAwareWatchdogOptions): VisibilityAwareWatchdog {
  let timerId: number | null = null;
  let active = false;
  let currentTimeoutMs = 0;
  let maxTotalVisibleMs = 0;
  let wakeFloorMs = 0;
  let visibleElapsedMs = 0;
  let visibleSince: number | null = null;
  let lastSignature: string | null = null;
  let wasHidden = false;
  let listenerAttached = false;

  const clearTimerOnly = () => {
    if (timerId !== null) {
      clearTimeoutFn(timerId);
      timerId = null;
    }
  };

  const detachListener = () => {
    if (listenerAttached) {
      removeVisibilityListener(handleVisibilityChange);
      listenerAttached = false;
    }
  };

  const pauseVisibleClock = () => {
    if (visibleSince !== null) {
      visibleElapsedMs += Math.max(0, nowFn() - visibleSince);
      visibleSince = null;
    }
  };

  const scheduleCheck = (delayMs: number) => {
    clearTimerOnly();
    timerId = setTimeoutFn(check, Math.max(0, delayMs));
  };

  const check = () => {
    if (!active) {
      return;
    }
    if (getVisibilityState() === "hidden") {
      wasHidden = true;
      pauseVisibleClock();
      scheduleCheck(hiddenPollIntervalMs);
      return;
    }
    pauseVisibleClock();
    const hiddenBeforeTimeout = wasHidden;
    clear();
    onTimeout({ wasHidden: hiddenBeforeTimeout });
  };

  const handleVisibilityChange = () => {
    if (!active) {
      return;
    }
    if (getVisibilityState() === "hidden") {
      wasHidden = true;
      pauseVisibleClock();
      scheduleCheck(hiddenPollIntervalMs);
      return;
    }
    if (visibleSince === null) {
      visibleSince = nowFn();
    }
    // Grant remaining visible budget with a wake-recovery floor, bounded by
    // the cumulative visible cap so hide/show toggling cannot renew forever.
    const remainingPrimary = Math.max(0, currentTimeoutMs - visibleElapsedMs);
    const remainingCap = Math.max(0, maxTotalVisibleMs - visibleElapsedMs);
    const nextDelay = Math.min(
      remainingCap,
      Math.max(remainingPrimary, wakeFloorMs),
    );
    scheduleCheck(nextDelay);
  };

  const clear = () => {
    active = false;
    lastSignature = null;
    visibleElapsedMs = 0;
    visibleSince = null;
    clearTimerOnly();
    detachListener();
  };

  return {
    arm(timeoutMs: number, signature?: string) {
      if (
        signature !== undefined &&
        active &&
        timerId !== null &&
        lastSignature === signature
      ) {
        return;
      }
      active = true;
      currentTimeoutMs = timeoutMs;
      const boundedWakeGrace = Math.min(timeoutMs, Math.max(0, maxWakeGraceMs));
      maxTotalVisibleMs = timeoutMs + boundedWakeGrace;
      wakeFloorMs = boundedWakeGrace;
      visibleElapsedMs = 0;
      lastSignature = signature ?? null;
      const hiddenNow = getVisibilityState() === "hidden";
      if (hiddenNow) {
        wasHidden = true;
        visibleSince = null;
      } else {
        visibleSince = nowFn();
      }
      if (!listenerAttached) {
        addVisibilityListener(handleVisibilityChange);
        listenerAttached = true;
      }
      scheduleCheck(hiddenNow ? hiddenPollIntervalMs : timeoutMs);
    },
    clear,
    resetSession() {
      clear();
      wasHidden = getVisibilityState() === "hidden";
    },
    wasHiddenDuringExport() {
      return wasHidden;
    },
  };
}
