"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, WifiOff } from "lucide-react";

import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
import { Button } from "@/components/ui/button";
import { detectClientEnvironment } from "@/lib/analytics/environment";
import { detectLiveClient } from "@/lib/live/live-analytics";
import {
  computeDisplayRenderKey,
  computeRemainingMs,
  selectNewerRoomState,
  SyncClock,
} from "@/lib/sync/clock";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";
import { startSyncAnalytics, trackSyncEvent } from "@/lib/sync/sync-analytics";
import type { RoomSnapshot } from "@/lib/sync/types";
import {
  createSyncWsClient,
  type SyncConnectionState,
} from "@/lib/sync/ws-client";

type SyncDisplayScreenProps = {
  roomId: string;
  mode: "fullscreen" | "transparent";
};

const HUD_HIDE_DELAY_MS = 3_000;
const OFFLINE_BADGE_DELAY_MS = 3_000;

export function SyncDisplayScreen({ roomId, mode }: SyncDisplayScreenProps) {
  const isTransparent = mode === "transparent";
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [connection, setConnection] = useState<SyncConnectionState>("connecting");
  const [offlineDelayElapsed, setOfflineDelayElapsed] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wakeLockHeld, setWakeLockHeld] = useState(false);

  const clockRef = useRef<SyncClock | null>(null);
  const snapshotRef = useRef<RoomSnapshot | null>(null);
  const lastRenderKeyRef = useRef<string | null>(null);
  const openedTrackedRef = useRef(false);
  const hudTimerRef = useRef<number | null>(null);

  useEffect(() => {
    startSyncAnalytics();

    const clock = new SyncClock();
    clockRef.current = clock;

    const client = createSyncWsClient({
      roomId,
      role: "display",
      callbacks: {
        onSnapshot: (state, serverNowMs, rtt) => {
          if (rtt) {
            clock.observe(serverNowMs, rtt.requestStartPerfMs, rtt.responsePerfMs);
          } else {
            clock.seedIfUnanchored(serverNowMs);
          }
          const resolved = selectNewerRoomState(snapshotRef.current, state);
          if (resolved !== state) {
            return;
          }
          snapshotRef.current = resolved;
          setSnapshot(resolved);
          const nextRemaining = computeRemainingMs(resolved, clock.nowServerMs());
          lastRenderKeyRef.current = computeDisplayRenderKey(
            nextRemaining,
            resolved.durationMs,
            resolved.warningSeconds,
            resolved.overtimeEnabled,
            resolved.roomMode === "subathon",
          );
          setRemainingMs(nextRemaining);

          if (!openedTrackedRef.current) {
            openedTrackedRef.current = true;
            const sourcePage =
              resolved.roomMode === "subathon" ? "subathon-timer" : "stage-timer";
            void computeSyncRoomRef(roomId).then((roomRef) => {
              const env = detectClientEnvironment();
              const displayClient = detectLiveClient(navigator.userAgent);
              trackSyncEvent("sync_display_opened", {
                ...(roomRef ? { syncRoomRef: roomRef } : {}),
                syncSourcePage: sourcePage,
                syncDisplayClient: displayClient,
                syncDisplayMode: mode,
                syncDevice: env.deviceType,
              });
            });
          }
        },
        onClockSample: (serverNowMs, reqStart, resEnd) => {
          clock.observe(serverNowMs, reqStart, resEnd);
        },
        onConnectionChange: (nextState) => {
          setConnection(nextState);
        },
        onRoomNotFound: () => {
          setNotFound(true);
        },
      },
    });

    client.start();
    return () => {
      client.stop();
    };
  }, [mode, roomId]);

  // Smooth local ticking driven by calibrated monotonic clock; only commits
  // React state when visible digits, phase, or 0.1% progress bar change.
  useEffect(() => {
    let rafId = 0;
    const loop = () => {
      const state = snapshotRef.current;
      const clock = clockRef.current;
      if (state && clock) {
        const nextRemaining = computeRemainingMs(state, clock.nowServerMs());
        const nextKey = computeDisplayRenderKey(
          nextRemaining,
          state.durationMs,
          state.warningSeconds,
          state.overtimeEnabled,
          state.roomMode === "subathon",
        );
        if (nextKey !== lastRenderKeyRef.current) {
          lastRenderKeyRef.current = nextKey;
          setRemainingMs(nextRemaining);
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Delay offline badge by 3s so brief reconnect blips never distract speakers.
  const isDisconnected =
    !isTransparent && (connection === "offline" || connection === "reconnecting");
  useEffect(() => {
    if (!isDisconnected) {
      return;
    }
    const timer = window.setTimeout(() => {
      setOfflineDelayElapsed(true);
    }, OFFLINE_BADGE_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      setOfflineDelayElapsed(false);
    };
  }, [isDisconnected]);
  const showOfflineBadge = isDisconnected && offlineDelayElapsed;

  // Auto-hide fullscreen HUD after 3s of pointer inactivity.
  useEffect(() => {
    if (isTransparent) {
      return;
    }
    const bumpHud = () => {
      setHudVisible(true);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
      hudTimerRef.current = window.setTimeout(() => {
        setHudVisible(false);
      }, HUD_HIDE_DELAY_MS);
    };
    bumpHud();
    window.addEventListener("mousemove", bumpHud, { passive: true });
    window.addEventListener("touchstart", bumpHud, { passive: true });
    window.addEventListener("keydown", bumpHud);
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
      window.removeEventListener("mousemove", bumpHud);
      window.removeEventListener("touchstart", bumpHud);
      window.removeEventListener("keydown", bumpHud);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [isTransparent]);

  // Request Screen Wake Lock in fullscreen mode while running.
  const isRunning = snapshot?.status === "running";
  useEffect(() => {
    if (isTransparent || !isRunning) {
      return;
    }
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      try {
        if ("wakeLock" in navigator && document.visibilityState === "visible") {
          const nextSentinel = await navigator.wakeLock.request("screen");
          if (cancelled) {
            void nextSentinel.release().catch(() => undefined);
            return;
          }
          if (sentinel && sentinel !== nextSentinel) {
            void sentinel.release().catch(() => undefined);
          }
          sentinel = nextSentinel;
          setWakeLockHeld(true);
          nextSentinel.addEventListener("release", () => {
            if (!cancelled && sentinel === nextSentinel) {
              sentinel = null;
              setWakeLockHeld(false);
            }
          });
        }
      } catch {
        if (!cancelled) {
          setWakeLockHeld(false);
        }
      }
    };

    void acquire();
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
      }
      setWakeLockHeld(false);
    };
  }, [isRunning, isTransparent]);
  const wakeLockActive = !isTransparent && isRunning && wakeLockHeld;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore unsupported browsers.
    }
  };

  if (notFound) {
    if (isTransparent) {
      return <div className="h-screen w-screen bg-transparent" />;
    }
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#06070B] px-6 text-center text-foreground">
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-primary">
          Time Overlay Sync
        </p>
        <h1 className="mt-3 text-2xl font-semibold">
          This timer room is no longer active
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Rooms expire automatically after 7 days of inactivity. Create a fresh synced stage timer in one click.
        </p>
        <Link href="/stage-timer" className="mt-6">
          <Button className="rounded-none font-mono text-xs uppercase tracking-[0.2em]">
            Create New Stage Timer
          </Button>
        </Link>
      </main>
    );
  }

  if (!snapshot) {
    if (isTransparent) {
      return <div className="h-screen w-screen bg-transparent" />;
    }
    return (
      <main className="flex h-screen w-screen items-center justify-center bg-black text-muted-foreground">
        <span className="font-mono text-xs uppercase tracking-[0.28em]">
          Connecting to stage timer...
        </span>
      </main>
    );
  }

  return (
    <main
      className="relative h-screen w-screen overflow-hidden"
      style={{ backgroundColor: isTransparent ? "transparent" : undefined }}
    >
      <StageTimerDisplayView
        remainingMs={remainingMs}
        durationMs={snapshot.durationMs}
        warningSeconds={snapshot.warningSeconds}
        overtimeEnabled={snapshot.overtimeEnabled}
        theme={snapshot.theme}
        message={snapshot.message}
        messageVisible={snapshot.messageVisible}
        status={snapshot.status}
        variant={isTransparent ? "transparent" : "fullscreen"}
        roomMode={snapshot.roomMode ?? "stage"}
      />

      {/* Unobtrusive offline indicator (fullscreen only; never shown in OBS transparent mode) */}
      {!isTransparent && showOfflineBadge ? (
        <div
          data-testid="display-offline-badge"
          role="status"
          className="fixed top-4 right-4 z-20 inline-flex items-center gap-1.5 border border-[#FFB800]/50 bg-black/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFB800]"
        >
          <WifiOff className="size-3.5" />
          Reconnecting
        </div>
      ) : null}

      {/* Auto-hiding bottom HUD (fullscreen only) */}
      {!isTransparent ? (
        <div
          data-testid="display-hud"
          className={`fixed right-5 bottom-5 z-20 flex items-center gap-2 transition-opacity duration-300 ${
            hudVisible ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {wakeLockActive ? (
            <span className="border border-white/15 bg-black/70 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Screen Awake
            </span>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="h-9 gap-1.5 rounded-none border-white/25 bg-black/75 font-mono text-[11px] uppercase tracking-[0.2em] text-white hover:bg-black"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="size-3.5" />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize2 className="size-3.5" />
                Fullscreen
              </>
            )}
          </Button>
        </div>
      ) : null}
    </main>
  );
}
