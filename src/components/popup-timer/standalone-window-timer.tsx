"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FloatingTimerSurface } from "@/components/popup-timer/floating-timer-surface";
import { getPopupTimerUiLabels } from "@/content/popup-timer";
import {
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
import { DEFAULT_POPUP_CONFIG, type PopupTimerState } from "@/lib/popup-timer/types";

export function StandaloneWindowTimer() {
  const labels = getPopupTimerUiLabels("en");
  const [state, setState] = useState<PopupTimerState>(() =>
    createPopupTimerState({ ...DEFAULT_POPUP_CONFIG, autoStart: false }),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const stateRef = useRef(state);
  stateRef.current = state;

  const audioRef = useRef<PopupAudioSynthesizer | null>(null);
  const broadcastRef = useRef<ReturnType<typeof openPopupBroadcastChannel> | null>(
    null,
  );
  const senderIdRef = useRef<string>(createPopupChannelId());

  const ensureAudio = useCallback(() => {
    audioRef.current ??= new PopupAudioSynthesizer();
    return audioRef.current;
  }, []);

  useEffect(() => {
    const decoded = decodePopupPresetQuery(window.location.search);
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
      },
      now,
    );
    stateRef.current = initial;
    setState(initial);
    setNowMs(now);

    if (decoded.channel) {
      broadcastRef.current = openPopupBroadcastChannel(
        decoded.channel,
        senderIdRef.current,
        (msg) => {
          if (msg.type === "state_sync") {
            stateRef.current = msg.state;
            setState(msg.state);
            setNowMs(Date.now());
          }
        },
      );
    }

    const onUnload = () => {
      broadcastRef.current?.postClosed();
    };
    window.addEventListener("pagehide", onUnload);

    return () => {
      window.removeEventListener("pagehide", onUnload);
      broadcastRef.current?.close();
      broadcastRef.current = null;
      audioRef.current?.dispose();
    };
  }, []);

  const commit = useCallback(
    (updater: (current: PopupTimerState) => PopupTimerState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      setNowMs(Date.now());
      broadcastRef.current?.postState(next);
      return next;
    },
    [],
  );

  useEffect(() => {
    const needsTick =
      state.status === "running" || state.visualPulseUntilMs > nowMs;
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
        broadcastRef.current?.postState(next);
        if (current.soundEnabled) {
          ensureAudio().playCompletionChime();
        }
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
  }, [ensureAudio, nowMs, state.status, state.visualPulseUntilMs]);

  const snapshot = useMemo(
    () => computePopupSnapshot(state, nowMs),
    [nowMs, state],
  );

  useEffect(() => {
    document.title = `${snapshot.formatted} | Pop Up Timer`;
  }, [snapshot.formatted]);

  return (
    <FloatingTimerSurface
      state={state}
      snapshot={snapshot}
      labels={labels}
      variant="standalone"
      onTogglePlayPause={() => {
        ensureAudio().unlock();
        const wasRunning = stateRef.current.status === "running";
        commit((current) => togglePopupTimer(current, Date.now()));
        trackPopupControlUsed({
          popupAction: wasRunning ? "pause" : "resume",
          popupRenderMode: "window_open",
        });
      }}
      onAddOneMinute={() => {
        ensureAudio().unlock();
        commit((current) => addPopupTimerMinute(current, Date.now()));
        trackPopupControlUsed({
          popupAction: "add_1m",
          popupRenderMode: "window_open",
        });
      }}
      onReset={() => {
        ensureAudio().unlock();
        commit((current) => resetPopupTimer(current, Date.now(), false));
        trackPopupControlUsed({
          popupAction: "reset",
          popupRenderMode: "window_open",
        });
      }}
      onToggleSound={() => {
        ensureAudio().unlock();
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
