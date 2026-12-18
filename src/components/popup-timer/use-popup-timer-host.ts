"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { PopupTimerUiLabels } from "@/content/popup-timer/types";
import { holdScreenWakeLock } from "@/lib/generator/export/wake-lock";
import {
  attachBeforeUnloadGuard,
  copyStylesToPipDocument,
  openIndependentPopupWindow,
  probePopupCapabilities,
  resolveFallbackRenderMode,
  selectPopupRenderMode,
  startVideoPipSession,
  type PopupCapabilities,
  type VideoPipSession,
  type WindowWithDocumentPip,
} from "@/lib/popup-timer/adaptive-host";
import {
  trackPopupCompleted,
  trackPopupControlUsed,
  trackPopupLaunched,
} from "@/lib/popup-timer/analytics";
import { PopupAudioSynthesizer } from "@/lib/popup-timer/audio";
import {
  createPopupChannelId,
  openPopupBroadcastChannel,
} from "@/lib/popup-timer/broadcast";
import {
  addPopupTimerMinute,
  computePopupSnapshot,
  createPopupTimerState,
  cyclePopupTimerTheme,
  markPopupCompletedNotified,
  pausePopupTimer,
  resetPopupTimer,
  setPopupTimerDuration,
  setPopupTimerMode,
  setPopupTimerOvertime,
  setPopupTimerTheme,
  startPopupTimer,
  togglePopupTimer,
  togglePopupTimerSound,
} from "@/lib/popup-timer/engine";
import { buildPopupWindowUrl } from "@/lib/popup-timer/presets";
import {
  DEFAULT_POPUP_CONFIG,
  type PopupLaunchTrigger,
  type PopupRenderMode,
  type PopupSourcePage,
  type PopupThemeId,
  type PopupTimerConfig,
  type PopupTimerMode,
  type PopupTimerState,
} from "@/lib/popup-timer/types";

type UsePopupTimerHostOptions = {
  initialConfig?: Partial<PopupTimerConfig>;
  labels: PopupTimerUiLabels;
};

export function usePopupTimerHost({
  initialConfig,
  labels,
}: UsePopupTimerHostOptions) {
  const [state, setState] = useState<PopupTimerState>(() =>
    createPopupTimerState({
      ...DEFAULT_POPUP_CONFIG,
      ...initialConfig,
      autoStart: false,
    }),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [activeRenderMode, setActiveRenderMode] =
    useState<PopupRenderMode | null>(null);
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [capabilities, setCapabilities] = useState<PopupCapabilities>(() =>
    probePopupCapabilities({
      hasDocumentPip: false,
      hasStandardVideoPip: false,
      hasWebkitVideoPip: false,
      hasCanvasCaptureStream: false,
      isCoarseMobileViewport: false,
    }),
  );

  const stateRef = useRef<PopupTimerState>(state);
  stateRef.current = state;

  const activeRenderModeRef = useRef<PopupRenderMode | null>(activeRenderMode);
  activeRenderModeRef.current = activeRenderMode;

  const audioRef = useRef<PopupAudioSynthesizer | null>(null);
  const pipWindowRef = useRef<Window | null>(null);
  const videoPipRef = useRef<VideoPipSession | null>(null);
  const independentWinRef = useRef<Window | null>(null);
  const beforeUnloadDetachRef = useRef<(() => void) | null>(null);
  const wakeLockReleaseRef = useRef<(() => void) | null>(null);
  const broadcastRef = useRef<ReturnType<typeof openPopupBroadcastChannel> | null>(
    null,
  );
  const senderIdRef = useRef<string>(createPopupChannelId());

  useEffect(() => {
    setCapabilities(probePopupCapabilities());
    setNowMs(Date.now());
  }, []);

  const ensureAudio = useCallback(() => {
    audioRef.current ??= new PopupAudioSynthesizer();
    return audioRef.current;
  }, []);

  const detachBeforeUnload = useCallback(() => {
    beforeUnloadDetachRef.current?.();
    beforeUnloadDetachRef.current = null;
  }, []);

  const releaseWakeLock = useCallback(() => {
    wakeLockReleaseRef.current?.();
    wakeLockReleaseRef.current = null;
    setWakeLockActive(false);
  }, []);

  const closeBroadcast = useCallback(() => {
    broadcastRef.current?.close();
    broadcastRef.current = null;
  }, []);

  const teardownActiveSession = useCallback(
    async (closeExternalWindow = true) => {
      detachBeforeUnload();
      releaseWakeLock();

      if (pipWindowRef.current) {
        const win = pipWindowRef.current;
        pipWindowRef.current = null;
        setPipContainer(null);
        if (closeExternalWindow) {
          try {
            win.close();
          } catch {
            // Ignore already-closed PiP window errors.
          }
        }
      }

      if (videoPipRef.current) {
        const session = videoPipRef.current;
        videoPipRef.current = null;
        await session.close();
      }

      if (independentWinRef.current) {
        const win = independentWinRef.current;
        independentWinRef.current = null;
        if (closeExternalWindow) {
          try {
            if (!win.closed) {
              win.close();
            }
          } catch {
            // Ignore cross-origin or already-closed errors.
          }
        }
      }

      closeBroadcast();
      setActiveRenderMode(null);
    },
    [closeBroadcast, detachBeforeUnload, releaseWakeLock],
  );

  useEffect(() => {
    return () => {
      void teardownActiveSession(true);
      audioRef.current?.dispose();
    };
  }, [teardownActiveSession]);

  const commitState = useCallback(
    (updater: (current: PopupTimerState) => PopupTimerState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      setNowMs(Date.now());
      videoPipRef.current?.redraw();
      broadcastRef.current?.postState(next);
      return next;
    },
    [],
  );

  const handleCompletionCheck = useCallback(
    (currentNowMs: number) => {
      const current = stateRef.current;
      const snap = computePopupSnapshot(current, currentNowMs);
      if (!snap.shouldTriggerCompletion) {
        return;
      }
      const next = markPopupCompletedNotified(current, currentNowMs);
      stateRef.current = next;
      setState(next);
      broadcastRef.current?.postState(next);
      if (current.soundEnabled) {
        ensureAudio().playCompletionChime();
      }
      const mode = activeRenderModeRef.current;
      if (mode) {
        trackPopupCompleted({
          popupRenderMode: mode,
          popupTimerMode: current.mode,
          popupDurationSec: Math.round(current.durationMs / 1000),
        });
      }
    },
    [ensureAudio],
  );

  // Wall-clock refresh loop while timer is running or pulsing
  useEffect(() => {
    const needsTick =
      state.status === "running" || state.visualPulseUntilMs > nowMs;
    if (!needsTick) {
      return;
    }
    const id = window.setInterval(() => {
      const tickNow = Date.now();
      setNowMs(tickNow);
      handleCompletionCheck(tickNow);
    }, 180);
    return () => {
      window.clearInterval(id);
    };
  }, [handleCompletionCheck, nowMs, state.status, state.visualPulseUntilMs]);

  // Monitor independent window closure
  useEffect(() => {
    if (activeRenderMode !== "window_open" || !independentWinRef.current) {
      return;
    }
    const id = window.setInterval(() => {
      if (independentWinRef.current?.closed) {
        independentWinRef.current = null;
        closeBroadcast();
        setActiveRenderMode(null);
      }
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [activeRenderMode, closeBroadcast]);

  const statusLabelForState = useCallback(
    (s: PopupTimerState, snap: ReturnType<typeof computePopupSnapshot>) => {
      if (snap.isOvertime) return labels.statusOvertime;
      if (snap.isFinished) return labels.statusFinished;
      if (s.status === "running") {
        return s.mode === "stopwatch" ? labels.modeStopwatch : labels.statusRunning;
      }
      if (s.status === "paused") return labels.statusPaused;
      return labels.statusReady;
    },
    [labels],
  );

  const launchVideoPipInternal = useCallback(
    async (preferWebkitSync: boolean): Promise<boolean> => {
      try {
        const session = await startVideoPipSession({
          getState: () => stateRef.current,
          getStatusLabel: statusLabelForState,
          onMediaPlay: () => {
            commitState((current) => startPopupTimer(current, Date.now()));
            trackPopupControlUsed({
              popupAction: "resume",
              popupRenderMode: "video_pip",
            });
          },
          onMediaPause: () => {
            commitState((current) => pausePopupTimer(current, Date.now()));
            trackPopupControlUsed({
              popupAction: "pause",
              popupRenderMode: "video_pip",
            });
          },
          onTick: (tickNow) => {
            handleCompletionCheck(tickNow);
          },
          onClose: () => {
            videoPipRef.current = null;
            detachBeforeUnload();
            if (activeRenderModeRef.current === "video_pip") {
              setActiveRenderMode(null);
            }
          },
          preferWebkitSync,
        });
        videoPipRef.current = session;
        return true;
      } catch {
        return false;
      }
    },
    [commitState, detachBeforeUnload, handleCompletionCheck, statusLabelForState],
  );

  const openWindowTierInternal = useCallback(
    (nextState: PopupTimerState, sourcePage: PopupSourcePage): boolean => {
      const channelId = createPopupChannelId();
      const url = buildPopupWindowUrl(
        window.location.origin,
        {
          mode: nextState.mode,
          durationSec: Math.max(1, Math.round(nextState.durationMs / 1000)),
          theme: nextState.theme,
          autoStart: nextState.status === "running",
          soundEnabled: nextState.soundEnabled,
          overtimeEnabled: nextState.overtimeEnabled,
          label: nextState.label,
        },
        { channel: channelId, source: sourcePage },
      );

      const opened = openIndependentPopupWindow(url);
      if (!opened) {
        setPopupBlocked(true);
        return false;
      }
      setPopupBlocked(false);
      independentWinRef.current = opened;
      closeBroadcast();
      broadcastRef.current = openPopupBroadcastChannel(
        channelId,
        senderIdRef.current,
        (msg) => {
          if (msg.type === "state_sync") {
            stateRef.current = msg.state;
            setState(msg.state);
            setNowMs(Date.now());
          } else if (msg.type === "window_closed") {
            independentWinRef.current = null;
            closeBroadcast();
            setActiveRenderMode(null);
          }
        },
      );
      setActiveRenderMode("window_open");
      return true;
    },
    [closeBroadcast],
  );

  const launch = useCallback(
    async (options: {
      configOverride?: Partial<PopupTimerConfig>;
      preferIndependentWindow?: boolean;
      trigger: PopupLaunchTrigger;
      sourcePage: PopupSourcePage;
    }): Promise<PopupRenderMode | null> => {
      // Unlock Web Audio synchronously within user click gesture.
      ensureAudio().unlock();
      setPopupBlocked(false);

      const caps = probePopupCapabilities();
      setCapabilities(caps);

      const launchNow = Date.now();
      let nextState = stateRef.current;
      if (options.configOverride) {
        nextState = createPopupTimerState(
          {
            mode: options.configOverride.mode ?? nextState.mode,
            durationSec:
              options.configOverride.durationSec ??
              Math.round(nextState.durationMs / 1000),
            theme: options.configOverride.theme ?? nextState.theme,
            autoStart: options.configOverride.autoStart ?? true,
            soundEnabled:
              options.configOverride.soundEnabled ?? nextState.soundEnabled,
            overtimeEnabled:
              options.configOverride.overtimeEnabled ?? nextState.overtimeEnabled,
            label: options.configOverride.label ?? nextState.label,
          },
          launchNow,
        );
      } else {
        nextState =
          nextState.status === "running"
            ? nextState
            : startPopupTimer(nextState, launchNow);
      }

      await teardownActiveSession(true);
      stateRef.current = nextState;
      setState(nextState);
      setNowMs(launchNow);

      const chosen = selectPopupRenderMode(caps, {
        preferIndependentWindow: options.preferIndependentWindow,
      });

      let actualMode: PopupRenderMode | null = null;

      if (chosen === "mobile_fullscreen") {
        const release = holdScreenWakeLock();
        wakeLockReleaseRef.current = release;
        setWakeLockActive(
          typeof navigator !== "undefined" && "wakeLock" in navigator,
        );
        setActiveRenderMode("mobile_fullscreen");
        actualMode = "mobile_fullscreen";
      } else if (chosen === "doc_pip") {
        const docPip = (window as WindowWithDocumentPip).documentPictureInPicture;
        if (docPip) {
          try {
            const pipWin = await docPip.requestWindow({
              width: 360,
              height: 196,
            });
            copyStylesToPipDocument(document, pipWin.document);
            const mount = pipWin.document.createElement("div");
            mount.style.width = "100%";
            mount.style.height = "100%";
            pipWin.document.body.appendChild(mount);

            pipWindowRef.current = pipWin;
            setPipContainer(mount);
            setActiveRenderMode("doc_pip");
            beforeUnloadDetachRef.current = attachBeforeUnloadGuard();

            pipWin.addEventListener(
              "pagehide",
              () => {
                pipWindowRef.current = null;
                setPipContainer(null);
                detachBeforeUnload();
                if (activeRenderModeRef.current === "doc_pip") {
                  setActiveRenderMode(null);
                }
              },
              { once: true },
            );

            actualMode = "doc_pip";
          } catch {
            // Seamless fallback when Document PiP throws (sandbox/permissions).
            const fallback = resolveFallbackRenderMode("doc_pip", caps);
            if (fallback === "video_pip") {
              const ok = await launchVideoPipInternal(false);
              if (ok) {
                beforeUnloadDetachRef.current = attachBeforeUnloadGuard();
                setActiveRenderMode("video_pip");
                actualMode = "video_pip";
              }
            }
            if (!actualMode) {
              if (openWindowTierInternal(nextState, options.sourcePage)) {
                actualMode = "window_open";
              }
            }
          }
        }
      } else if (chosen === "video_pip") {
        const ok = await launchVideoPipInternal(caps.supportsWebkitVideoPip);
        if (ok) {
          beforeUnloadDetachRef.current = attachBeforeUnloadGuard();
          setActiveRenderMode("video_pip");
          actualMode = "video_pip";
        } else if (openWindowTierInternal(nextState, options.sourcePage)) {
          actualMode = "window_open";
        }
      } else if (chosen === "window_open") {
        if (openWindowTierInternal(nextState, options.sourcePage)) {
          actualMode = "window_open";
        }
      }

      if (actualMode) {
        trackPopupLaunched({
          popupRenderMode: actualMode,
          popupTimerMode: nextState.mode,
          popupDurationSec:
            nextState.mode === "stopwatch"
              ? 0
              : Math.round(nextState.durationMs / 1000),
          popupSourcePage: options.sourcePage,
          popupLaunchTrigger: options.trigger,
        });
      }

      return actualMode;
    },
    [
      detachBeforeUnload,
      ensureAudio,
      launchVideoPipInternal,
      openWindowTierInternal,
      teardownActiveSession,
    ],
  );

  const launchMobileVideoPip = useCallback(async () => {
    ensureAudio().unlock();
    const ok = await launchVideoPipInternal(true);
    if (ok) {
      releaseWakeLock();
      beforeUnloadDetachRef.current = attachBeforeUnloadGuard();
      setActiveRenderMode("video_pip");
      trackPopupLaunched({
        popupRenderMode: "video_pip",
        popupTimerMode: stateRef.current.mode,
        popupDurationSec:
          stateRef.current.mode === "stopwatch"
            ? 0
            : Math.round(stateRef.current.durationMs / 1000),
        popupSourcePage: "popup-timer",
        popupLaunchTrigger: "quick_button",
      });
    }
  }, [ensureAudio, launchVideoPipInternal, releaseWakeLock]);

  const togglePlayPause = useCallback(() => {
    ensureAudio().unlock();
    const wasRunning = stateRef.current.status === "running";
    commitState((current) => togglePopupTimer(current, Date.now()));
    if (activeRenderModeRef.current) {
      trackPopupControlUsed({
        popupAction: wasRunning ? "pause" : "resume",
        popupRenderMode: activeRenderModeRef.current,
      });
    }
  }, [commitState, ensureAudio]);

  const addOneMinute = useCallback(() => {
    commitState((current) => addPopupTimerMinute(current, Date.now()));
    if (activeRenderModeRef.current) {
      trackPopupControlUsed({
        popupAction: "add_1m",
        popupRenderMode: activeRenderModeRef.current,
      });
    }
  }, [commitState]);

  const reset = useCallback(() => {
    commitState((current) => resetPopupTimer(current, Date.now(), false));
    if (activeRenderModeRef.current) {
      trackPopupControlUsed({
        popupAction: "reset",
        popupRenderMode: activeRenderModeRef.current,
      });
    }
  }, [commitState]);

  const cycleTheme = useCallback(() => {
    commitState((current) => cyclePopupTimerTheme(current));
    if (activeRenderModeRef.current) {
      trackPopupControlUsed({
        popupAction: "theme",
        popupRenderMode: activeRenderModeRef.current,
      });
    }
  }, [commitState]);

  const setTheme = useCallback(
    (theme: PopupThemeId) => {
      commitState((current) => setPopupTimerTheme(current, theme));
      if (activeRenderModeRef.current) {
        trackPopupControlUsed({
          popupAction: "theme",
          popupRenderMode: activeRenderModeRef.current,
        });
      }
    },
    [commitState],
  );

  const toggleSound = useCallback(() => {
    ensureAudio().unlock();
    commitState((current) => togglePopupTimerSound(current));
    if (activeRenderModeRef.current) {
      trackPopupControlUsed({
        popupAction: "mute",
        popupRenderMode: activeRenderModeRef.current,
      });
    }
  }, [commitState, ensureAudio]);

  const setDuration = useCallback(
    (durationSec: number) => {
      commitState((current) =>
        setPopupTimerDuration(current, durationSec, Date.now()),
      );
    },
    [commitState],
  );

  const setMode = useCallback(
    (mode: PopupTimerMode) => {
      commitState((current) => setPopupTimerMode(current, mode, Date.now()));
    },
    [commitState],
  );

  const setOvertime = useCallback(
    (enabled: boolean) => {
      commitState((current) =>
        setPopupTimerOvertime(current, enabled, Date.now()),
      );
    },
    [commitState],
  );

  const focusFloating = useCallback(() => {
    try {
      pipWindowRef.current?.focus();
      independentWinRef.current?.focus();
    } catch {
      // Ignore focus failures.
    }
  }, []);

  const closeFloating = useCallback(() => {
    void teardownActiveSession(true);
  }, [teardownActiveSession]);

  const snapshot = useMemo(
    () => computePopupSnapshot(state, nowMs),
    [nowMs, state],
  );

  return {
    state,
    snapshot,
    capabilities,
    activeRenderMode,
    pipContainer,
    wakeLockActive,
    popupBlocked,
    launch,
    launchMobileVideoPip,
    closeFloating,
    focusFloating,
    togglePlayPause,
    addOneMinute,
    reset,
    cycleTheme,
    setTheme,
    toggleSound,
    setDuration,
    setMode,
    setOvertime,
  };
}
