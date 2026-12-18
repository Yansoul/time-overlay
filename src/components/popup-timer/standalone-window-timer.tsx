"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FloatingTimerSurface } from "@/components/popup-timer/floating-timer-surface";
import { getPopupTimerUiLabels } from "@/content/popup-timer";
import { getLocaleDirection, type EnabledLocale } from "@/lib/i18n";
import {
  startPopupWindowAnalytics,
  trackPopupCompleted,
  trackPopupControlUsed,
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
  resetPopupTimer,
  togglePopupTimer,
  togglePopupTimerSound,
} from "@/lib/popup-timer/engine";
import { decodePopupPresetQuery } from "@/lib/popup-timer/presets";
import {
  DEFAULT_POPUP_CONFIG,
  type PopupTimerState,
} from "@/lib/popup-timer/types";

export function StandaloneWindowTimer() {
  const [locale, setLocale] = useState<EnabledLocale>("en");
  const [state, setState] = useState<PopupTimerState>(() =>
    createPopupTimerState({ ...DEFAULT_POPUP_CONFIG, autoStart: false }),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pulseActive, setPulseActive] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [motherOnline, setMotherOnline] = useState(false);

  const labels = useMemo(() => getPopupTimerUiLabels(locale), [locale]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const audioUnlockedRef = useRef(audioUnlocked);
  audioUnlockedRef.current = audioUnlocked;
  const motherOnlineRef = useRef(motherOnline);
  motherOnlineRef.current = motherOnline;

  const audioRef = useRef<PopupAudioSynthesizer | null>(null);
  const broadcastRef = useRef<ReturnType<typeof openPopupBroadcastChannel> | null>(
    null,
  );
  const senderIdRef = useRef<string>(createPopupChannelId());

  const ensureAudio = useCallback(() => {
    audioRef.current ??= new PopupAudioSynthesizer();
    return audioRef.current;
  }, []);

  const unlockAudioNow = useCallback(() => {
    const unlocked = ensureAudio().unlock();
    if (unlocked || ensureAudio().isUnlocked()) {
      audioUnlockedRef.current = true;
      setAudioUnlocked(true);
    } else {
      // Some browsers resume asynchronously on the first user gesture.
      window.setTimeout(() => {
        if (audioRef.current?.isUnlocked()) {
          audioUnlockedRef.current = true;
          setAudioUnlocked(true);
        }
      }, 60);
    }
  }, [ensureAudio]);

  useEffect(() => {
    startPopupWindowAnalytics();

    const decoded = decodePopupPresetQuery(window.location.search);
    const resolvedLocale: EnabledLocale = decoded.locale ?? "en";
    setLocale(resolvedLocale);
    document.documentElement.lang = resolvedLocale;
    document.documentElement.dir = getLocaleDirection(resolvedLocale);

    const now = Date.now();
    const initial = createPopupTimerState(
      {
        mode: decoded.mode ?? DEFAULT_POPUP_CONFIG.mode,
        durationSec: decoded.durationSec ?? DEFAULT_POPUP_CONFIG.durationSec,
        theme: decoded.theme ?? DEFAULT_POPUP_CONFIG.theme,
        autoStart: decoded.autoStart ?? true,
        soundEnabled: decoded.soundEnabled ?? DEFAULT_POPUP_CONFIG.soundEnabled,
        overtimeEnabled:
          decoded.overtimeEnabled ?? DEFAULT_POPUP_CONFIG.overtimeEnabled,
        label: decoded.label,
        targetEndTimeMs: decoded.targetEndTimeMs,
        startTimeMs: decoded.startTimeMs,
        initialElapsedMs: decoded.initialElapsedMs,
        initialRemainingMs: decoded.initialRemainingMs,
      },
      now,
    );
    stateRef.current = initial;
    setState(initial);
    setNowMs(now);

    if (decoded.channel) {
      const channel = openPopupBroadcastChannel(
        decoded.channel,
        senderIdRef.current,
        (msg) => {
          if (msg.type === "state_sync") {
            if (msg.fromMother) {
              motherOnlineRef.current = true;
              setMotherOnline(true);
            }
            stateRef.current = msg.state;
            setState(msg.state);
            setNowMs(Date.now());
          } else if (msg.type === "mother_closed") {
            motherOnlineRef.current = false;
            setMotherOnline(false);
          }
        },
      );
      broadcastRef.current = channel;
      // Immediately request mother's exact state for zero-drift handoff.
      channel.postHello();
    }

    // Unlock Web Audio on the very first interaction inside the standalone window,
    // and remove the listeners as soon as unlock succeeds.
    const removeGestureListeners = () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
    const onFirstGesture = () => {
      unlockAudioNow();
      if (audioUnlockedRef.current || audioRef.current?.isUnlocked()) {
        removeGestureListeners();
      } else {
        window.setTimeout(() => {
          if (audioUnlockedRef.current || audioRef.current?.isUnlocked()) {
            removeGestureListeners();
          }
        }, 80);
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });

    const onUnload = () => {
      broadcastRef.current?.postClosed();
    };
    window.addEventListener("pagehide", onUnload);

    return () => {
      removeGestureListeners();
      window.removeEventListener("pagehide", onUnload);
      broadcastRef.current?.close();
      broadcastRef.current = null;
      audioRef.current?.dispose();
    };
  }, [unlockAudioNow]);

  const commit = useCallback(
    (updater: (current: PopupTimerState) => PopupTimerState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      setNowMs(Date.now());
      broadcastRef.current?.postState(next, false);
      return next;
    },
    [],
  );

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

  useEffect(() => {
    const needsTick = state.status === "running" || pulseActive;
    if (!needsTick) {
      return;
    }
    const id = window.setInterval(() => {
      const tickNow = Date.now();
      setNowMs(tickNow);
      const current = stateRef.current;
      const snap = computePopupSnapshot(current, tickNow);
      if (snap.shouldTriggerCompletion) {
        const next = markPopupCompletedNotified(current, tickNow);
        stateRef.current = next;
        setState(next);
        broadcastRef.current?.postState(next, false);

        if (current.soundEnabled) {
          // Single-chime coordination: if this window has unlocked audio, play
          // locally; otherwise ask the online mother tab (unlocked on Pop Out)
          // to play the chime cleanly without ever double-chiming.
          if (audioUnlockedRef.current || audioRef.current?.isUnlocked()) {
            ensureAudio().playCompletionChime();
          } else if (motherOnlineRef.current && broadcastRef.current) {
            broadcastRef.current.postCompletionChime();
          } else {
            ensureAudio().playCompletionChime();
          }
        }

        // Standalone window is the sole reporter of popup_completed for window_open.
        trackPopupCompleted({
          popupRenderMode: "window_open",
          popupTimerMode: current.mode,
          popupDurationSec: Math.round(current.durationMs / 1000),
        });
      }
    }, 180);
    return () => {
      window.clearInterval(id);
    };
  }, [ensureAudio, pulseActive, state.status]);

  const snapshot = useMemo(
    () => computePopupSnapshot(state, nowMs),
    [nowMs, state],
  );

  useEffect(() => {
    document.title = `${snapshot.formatted} | Pop Up Timer`;
  }, [snapshot.formatted]);

  // Show subtle prompt when countdown is running with sound enabled, window
  // audio is still suspended, and mother tab is closed/not connected.
  const showEnableSoundPrompt =
    state.mode === "countdown" &&
    state.status === "running" &&
    state.soundEnabled &&
    !audioUnlocked &&
    !motherOnline;

  return (
    <FloatingTimerSurface
      state={state}
      snapshot={snapshot}
      labels={labels}
      variant="standalone"
      showEnableSoundPrompt={showEnableSoundPrompt}
      onEnableSound={unlockAudioNow}
      onTogglePlayPause={() => {
        unlockAudioNow();
        const wasRunning = stateRef.current.status === "running";
        commit((current) => togglePopupTimer(current, Date.now()));
        trackPopupControlUsed({
          popupAction: wasRunning ? "pause" : "resume",
          popupRenderMode: "window_open",
        });
      }}
      onAddOneMinute={() => {
        unlockAudioNow();
        commit((current) => addPopupTimerMinute(current, Date.now()));
        trackPopupControlUsed({
          popupAction: "add_1m",
          popupRenderMode: "window_open",
        });
      }}
      onReset={() => {
        unlockAudioNow();
        commit((current) => resetPopupTimer(current, Date.now(), false));
        trackPopupControlUsed({
          popupAction: "reset",
          popupRenderMode: "window_open",
        });
      }}
      onToggleSound={() => {
        unlockAudioNow();
        commit((current) => togglePopupTimerSound(current));
        trackPopupControlUsed({
          popupAction: "mute",
          popupRenderMode: "window_open",
        });
      }}
      onCycleTheme={() => {
        commit((current) => cyclePopupTimerTheme(current));
        trackPopupControlUsed({
          popupAction: "theme",
          popupRenderMode: "window_open",
        });
      }}
    />
  );
}
