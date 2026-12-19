type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: "release", listener: () => void) => void;
  removeEventListener?: (type: "release", listener: () => void) => void;
};

type WakeLockNavigator = Navigator & {
  wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
};

/**
 * Keeps the screen on while a long export or mobile focus timer runs.
 * Browsers drop the lock whenever the page is hidden, so it is re-requested on
 * return. Calls optional `onActiveChange` with the real granted/released state.
 * Returns a release function; unsupported browsers get a no-op.
 */
export function holdScreenWakeLock(
  onActiveChange?: (active: boolean) => void,
): () => void {
  const wakeLock =
    typeof navigator === "undefined"
      ? undefined
      : (navigator as WakeLockNavigator).wakeLock;
  if (!wakeLock || typeof document === "undefined") {
    onActiveChange?.(false);
    return () => undefined;
  }

  let sentinel: WakeLockSentinelLike | null = null;
  let active = true;

  const handleRelease = () => {
    sentinel = null;
    onActiveChange?.(false);
  };

  const acquire = () => {
    if (!active || document.visibilityState !== "visible") {
      return;
    }
    if (sentinel && !sentinel.released) {
      return;
    }
    wakeLock
      .request("screen")
      .then((next) => {
        if (active) {
          sentinel = next;
          next.addEventListener?.("release", handleRelease);
          onActiveChange?.(true);
        } else {
          void next.release().catch(() => undefined);
        }
      })
      .catch(() => {
        onActiveChange?.(false);
      });
  };

  acquire();
  document.addEventListener("visibilitychange", acquire);

  return () => {
    active = false;
    document.removeEventListener("visibilitychange", acquire);
    sentinel?.removeEventListener?.("release", handleRelease);
    void sentinel?.release().catch(() => undefined);
    sentinel = null;
    onActiveChange?.(false);
  };
}
