export type VisibilityStateValue = DocumentVisibilityState;

export type VisibilityAwareWatchdogOptions = {
  onTimeout: (info: { wasHidden: boolean }) => void;
  hiddenPollIntervalMs?: number;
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

/**
 * Watchdog timer that suspends stall detection while a tab is hidden and
 * grants a fresh full grace window when the tab becomes visible again.
 *
 * Without resetting on visibilitychange -> visible, returning to a tab just
 * milliseconds before a 15-second background poll fires would falsely kill a
 * worker that has only just woken up.
 */
export function createVisibilityAwareWatchdog({
  onTimeout,
  hiddenPollIntervalMs = DEFAULT_HIDDEN_POLL_INTERVAL_MS,
  getVisibilityState = defaultGetVisibilityState,
  addVisibilityListener = defaultAddVisibilityListener,
  removeVisibilityListener = defaultRemoveVisibilityListener,
  setTimeoutFn = defaultSetTimeout,
  clearTimeoutFn = defaultClearTimeout,
}: VisibilityAwareWatchdogOptions): VisibilityAwareWatchdog {
  let timerId: number | null = null;
  let active = false;
  let currentTimeoutMs = 0;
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

  const scheduleCheck = (delayMs: number) => {
    clearTimerOnly();
    timerId = setTimeoutFn(check, delayMs);
  };

  const check = () => {
    if (!active) {
      return;
    }
    if (getVisibilityState() === "hidden") {
      wasHidden = true;
      scheduleCheck(hiddenPollIntervalMs);
      return;
    }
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
      return;
    }
    // Tab just woke up: give the worker a full grace period from now instead
    // of letting an about-to-expire background poll immediately kill it.
    scheduleCheck(currentTimeoutMs);
  };

  const clear = () => {
    active = false;
    lastSignature = null;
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
      lastSignature = signature ?? null;
      if (getVisibilityState() === "hidden") {
        wasHidden = true;
      }
      if (!listenerAttached) {
        addVisibilityListener(handleVisibilityChange);
        listenerAttached = true;
      }
      scheduleCheck(timeoutMs);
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
