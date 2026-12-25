"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { PopupTimerUiLabels } from "@/content/popup-timer/types";
import { holdScreenWakeLock } from "@/lib/generator/export/wake-lock";
import type { EnabledLocale } from "@/lib/i18n";
import {
  attachBeforeUnloadGuard,
  copyStylesToPipDocument,
  createHeartbeatScheduler,
  createPrewarmedVideoPipRig,
  openIndependentPopupWindow,
  probePopupCapabilities,
  resolveFallbackRenderMode,
  selectPopupRenderMode,
  startVideoPipSession,
  type PopupCapabilities,
  type PrewarmedVideoPipRig,
  type VideoPipSession,
  type WindowWithDocumentPip,
} from "@/lib/popup-timer/adaptive-host";
import {
  isPopupQaSession,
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
  setPopupTimerSound,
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
  locale?: EnabledLocale;
  /**
   * Whether to proactively pre-warm the hidden Video PiP canvas+video rig on
   * mount (true for `/popup-timer` Studio; false for QuickPopOutButton on
   * existing pages, which calls `prewarmVideoPipNow()` lazily on hover/focus/touch).
   */
  prewarmVideoPip?: boolean;
};

export function usePopupTimerHost({
  initialConfig,
  labels,
  locale = "en",
  prewarmVideoPip = false,
}: UsePopupTimerHostOptions) {
  const [state, setState] = useState<PopupTimerState>(() =>
    createPopupTimerState({
      ...DEFAULT_POPUP_CONFIG,
      ...initialConfig,
      autoStart: false,
    }),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pulseActive, setPulseActive] = useState(false);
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
  const prewarmedRigRef = useRef<PrewarmedVideoPipRig | null>(null);
  const independentWinRef = useRef<Window | null>(null);
  const beforeUnloadDetachRef = useRef<(() => void) | null>(null);
  const wakeLockReleaseRef = useRef<(() => void) | null>(null);
  const broadcastRef = useRef<ReturnType<typeof openPopupBroadcastChannel> | null>(
    null,
  );
  const senderIdRef = useRef<string>(createPopupChannelId());

  const prewarmVideoPipNow = useCallback(() => {
    const caps = probePopupCapabilities();
    if (caps.supportsDocumentPip || !caps.supportsVideoPip) {
      return;
    }
    if (!prewarmedRigRef.current) {
      prewarmedRigRef.current = createPrewarmedVideoPipRig();
    }
    prewarmedRigRef.current.prepare();
  }, []);

  // Probe capabilities on mount; only proactively pre-warm Video PiP when
  // opted in (Studio page), avoiding hidden canvas/video creation on legacy pages.
  useEffect(() => {
    const caps = probePopupCapabilities();
    setCapabilities(caps);
    setNowMs(Date.now());

    if (prewarmVideoPip && !caps.supportsDocumentPip && caps.supportsVideoPip) {
      const rig = createPrewarmedVideoPipRig();
      prewarmedRigRef.current = rig;
      rig.prepare();

      const onFirstPointerDown = () => {
        rig.prepare();
      };
      window.addEventListener("pointerdown", onFirstPointerDown, {
        once: true,
        passive: true,
      });

      return () => {
        window.removeEventListener("pointerdown", onFirstPointerDown);
        rig.dispose();
        if (prewarmedRigRef.current === rig) {
          prewarmedRigRef.current = null;
        }
      };
    }
    return undefined;
  }, [prewarmVideoPip]);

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

  const closeBroadcast = useCallback((notifyMotherClosed = false) => {
    if (notifyMotherClosed) {
      broadcastRef.current?.postMotherClosed();
    }
    broadcastRef.current?.close();
    broadcastRef.current = null;
  }, []);

  const hasActiveSession = useCallback(() => {
    return Boolean(
      activeRenderModeRef.current ||
        pipWindowRef.current ||
        videoPipRef.current ||
        independentWinRef.current,
    );
  }, []);

  const teardownActiveSession = useCallback(
    async (
      options:
        | boolean
        | { closePip?: boolean; closeIndependentWindow?: boolean } = true,
    ) => {
      const closePip =
        typeof options === "boolean" ? options : (options.closePip ?? true);
      const closeIndependentWindow =
        typeof options === "boolean"
          ? options
          : (options.closeIndependentWindow ?? true);

      detachBeforeUnload();
      releaseWakeLock();

      if (pipWindowRef.current) {
        const win = pipWindowRef.current;
        pipWindowRef.current = null;
        setPipContainer(null);
        if (closePip) {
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
        if (closeIndependentWindow) {
          try {
            if (!win.closed) {
              win.close();
            }
          } catch {
            // Ignore cross-origin or already-closed errors.
          }
        }
      }

      closeBroadcast(!closeIndependentWindow);
      setActiveRenderMode(null);
    },
    [closeBroadcast, detachBeforeUnload, releaseWakeLock],
  );

  // On SPA unmount or pagehide, close mother-dependent PiP sessions cleanly,
  // but NEVER close an independent `window_open` timer (notify `mother_closed`
  // so it continues running standalone).
  useEffect(() => {
    const onPageHide = () => {
      broadcastRef.current?.postMotherClosed();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      void teardownActiveSession({
        closePip: true,
        closeIndependentWindow: false,
      });
      prewarmedRigRef.current?.dispose();
      prewarmedRigRef.current = null;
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
      broadcastRef.current?.postState(next, true);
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

      const mode = activeRenderModeRef.current;
      // In `window_open` mode, the standalone window is the sole reporter of
      // `popup_completed` and coordinates completion chime over BroadcastChannel
      // to prevent duplicate events or double chimes.
      if (mode === "window_open") {
        return;
      }

      broadcastRef.current?.postState(next, true);
      if (current.soundEnabled) {
        ensureAudio().playCompletionChime();
      }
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

  const handleCompletionCheckRef = useRef(handleCompletionCheck);
  handleCompletionCheckRef.current = handleCompletionCheck;

  // Separate pulse-active timer so the main tick/Worker heartbeat effect NEVER
  // depends on `nowMs` (preventing Worker recreation on every tick).
  useEffect(() => {
    const remainingPulseMs = state.visualPulseUntilMs - Date.now();
    if (remainingPulseMs <= 0) {
      setPulseActive(false);
      return;
    }
    setPulseActive(true);
    const id = window.setTimeout(() => {
      setPulseActive(false);
      setNowMs(Date.now());
    }, remainingPulseMs + 20);
    return () => {
      window.clearTimeout(id);
    };
  }, [state.visualPulseUntilMs]);

  // Wall-clock refresh loop: uses a single persistent Blob Web Worker heartbeat
  // while Document PiP is active so backgrounded tabs (>5m intensive throttling)
  // never stall updates and never recreate Workers per tick.
  useEffect(() => {
    const needsTick = state.status === "running" || pulseActive;
    if (!needsTick) {
      return;
    }

    const onTick = () => {
      const tickNow = Date.now();
      setNowMs(tickNow);
      handleCompletionCheckRef.current(tickNow);
    };

    if (activeRenderMode === "doc_pip") {
      const heartbeat = createHeartbeatScheduler(onTick, 200);
      heartbeat.start();
      return () => {
        heartbeat.stop();
      };
    }

    const id = window.setInterval(onTick, 180);
    return () => {
      window.clearInterval(id);
    };
  }, [activeRenderMode, pulseActive, state.status]);

  // Monitor independent window closure
  useEffect(() => {
    if (activeRenderMode !== "window_open" || !independentWinRef.current) {
      return;
    }
    const id = window.setInterval(() => {
      if (independentWinRef.current?.closed) {
        independentWinRef.current = null;
        closeBroadcast(false);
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
        return s.mode === "stopwatch"
          ? labels.modeStopwatch
          : labels.statusRunning;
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
          prewarmed: prewarmedRigRef.current,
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
        {
          channel: channelId,
          source: sourcePage,
          locale,
          qa: isPopupQaSession(),
          targetEndTimeMs:
            nextState.mode === "countdown" && nextState.status === "running"
              ? nextState.targetEndTimeMs
              : null,
          startTimeMs:
            nextState.mode === "stopwatch" && nextState.status === "running"
              ? nextState.startTimeMs
              : null,
          initialElapsedMs:
            nextState.mode === "stopwatch" ? nextState.accumulatedMs : undefined,
          initialRemainingMs:
            nextState.mode === "countdown" && nextState.status !== "running"
              ? nextState.remainingMsAtPause
              : undefined,
        },
      );

      // Unique per-channel target name prevents multiple tabs from hijacking
      // each other's independent window.
      const opened = openIndependentPopupWindow(
        url,
        `timeoverlay_popup_${channelId}`,
      );
      if (!opened) {
        setPopupBlocked(true);
        return false;
      }
      setPopupBlocked(false);
      independentWinRef.current = opened;
      closeBroadcast(false);
      broadcastRef.current = openPopupBroadcastChannel(
        channelId,
        senderIdRef.current,
        (msg) => {
          if (msg.type === "hello") {
            broadcastRef.current?.postState(stateRef.current, true);
          } else if (msg.type === "state_sync") {
            stateRef.current = msg.state;
            setState(msg.state);
            setNowMs(Date.now());
          } else if (msg.type === "completion_chime") {
            if (stateRef.current.soundEnabled) {
              ensureAudio().playCompletionChime();
            }
          } else if (msg.type === "window_closed") {
            independentWinRef.current = null;
            closeBroadcast(false);
            setActiveRenderMode(null);
          }
        },
      );
      setActiveRenderMode("window_open");
      return true;
    },
    [closeBroadcast, ensureAudio, locale],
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
            initialRemainingMs: options.configOverride.initialRemainingMs,
            initialElapsedMs: options.configOverride.initialElapsedMs,
            completedNotified: options.configOverride.completedNotified,
          },
          launchNow,
        );
      } else {
        nextState =
          nextState.status === "running"
            ? nextState
            : startPopupTimer(nextState, launchNow);
      }

      // Skip async teardown when idle so the user activation stack stays
      // completely synchronous for Safari/iOS WebKit PiP and Document PiP.
      if (hasActiveSession()) {
        await teardownActiveSession(true);
      }
      stateRef.current = nextState;
      setState(nextState);
      setNowMs(launchNow);

      const chosen = selectPopupRenderMode(caps, {
        preferIndependentWindow: options.preferIndependentWindow,
      });

      let actualMode: PopupRenderMode | null = null;

      if (chosen === "mobile_fullscreen") {
        setWakeLockActive(false);
        const release = holdScreenWakeLock((active) => {
          setWakeLockActive(active);
        });
        wakeLockReleaseRef.current = release;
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
              } else {
                setPopupBlocked(true);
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
      hasActiveSession,
      launchVideoPipInternal,
      openWindowTierInternal,
      teardownActiveSession,
    ],
  );

  const launchMobileVideoPip = useCallback(async () => {
    ensureAudio().unlock();
    const ok = await launchVideoPipInternal(true);
    // Only leave fullscreen & release Wake Lock once PiP entry is confirmed.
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
    (theme: PopupThemeId, options: { trackControl?: boolean } = {}) => {
      commitState((current) => setPopupTimerTheme(current, theme));
      if (options.trackControl !== false && activeRenderModeRef.current) {
        trackPopupControlUsed({
          popupAction: "theme",
          popupRenderMode: activeRenderModeRef.current,
        });
      }
    },
    [commitState],
  );

  const toggleSound = useCallback(
    (options: { trackControl?: boolean } = {}) => {
      ensureAudio().unlock();
      commitState((current) => togglePopupTimerSound(current));
      if (options.trackControl !== false && activeRenderModeRef.current) {
        trackPopupControlUsed({
          popupAction: "mute",
          popupRenderMode: activeRenderModeRef.current,
        });
      }
    },
    [commitState, ensureAudio],
  );

  /** Sets sound flag cleanly without touching AudioContext (safe on SSR/mount). */
  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      commitState((current) => setPopupTimerSound(current, enabled));
    },
    [commitState],
  );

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

  const clearPopupBlocked = useCallback(() => {
    setPopupBlocked(false);
  }, []);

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
    clearPopupBlocked,
    prewarmVideoPipNow,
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
    setSoundEnabled,
    setDuration,
    setMode,
    setOvertime,
  };
}
