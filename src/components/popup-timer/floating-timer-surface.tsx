"use client";

import { useEffect, useState } from "react";
import {
  Palette,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import type { PopupTimerUiLabels } from "@/content/popup-timer/types";
import { resolvePopupThemeColors } from "@/lib/popup-timer/themes";
import type {
  PopupDisplaySnapshot,
  PopupTimerState,
} from "@/lib/popup-timer/types";

type FloatingTimerSurfaceProps = {
  state: PopupTimerState;
  snapshot: PopupDisplaySnapshot;
  labels: PopupTimerUiLabels;
  variant: "pip" | "standalone" | "mobile-fullscreen";
  onTogglePlayPause: () => void;
  onAddOneMinute: () => void;
  onReset: () => void;
  onToggleSound: () => void;
  onCycleTheme: () => void;
  onClose?: () => void;
  onEnterMobilePip?: () => void;
  showMobilePipButton?: boolean;
  wakeLockActive?: boolean;
  showEnableSoundPrompt?: boolean;
  onEnableSound?: () => void;
};

export function FloatingTimerSurface({
  state,
  snapshot,
  labels,
  variant,
  onTogglePlayPause,
  onAddOneMinute,
  onReset,
  onToggleSound,
  onCycleTheme,
  onClose,
  onEnterMobilePip,
  showMobilePipButton = false,
  wakeLockActive = false,
  showEnableSoundPrompt = false,
  onEnableSound,
}: FloatingTimerSurfaceProps) {
  const [controlsVisible, setControlsVisible] = useState(
    variant === "mobile-fullscreen",
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const palette = resolvePopupThemeColors(state.theme, snapshot.phase);
  const isRunning = state.status === "running";
  const isStopwatch = state.mode === "stopwatch";
  const isMobileFullscreen = variant === "mobile-fullscreen";
  const revealControls = isMobileFullscreen
    ? controlsVisible
    : hovered || focused || controlsVisible;

  const playPauseLabel = isRunning
    ? labels.pauseLabel
    : state.status === "idle"
      ? labels.startLabel
      : labels.resumeLabel;

  const statusText = snapshot.isOvertime
    ? labels.statusOvertime
    : snapshot.isFinished
      ? labels.statusFinished
      : state.status === "running"
        ? isStopwatch
          ? labels.modeStopwatch
          : labels.statusRunning
        : state.status === "paused"
          ? labels.statusPaused
          : labels.statusReady;

  // Lock background page scroll while mobile fullscreen focus overlay is mounted.
  useEffect(() => {
    if (!isMobileFullscreen || typeof document === "undefined") {
      return;
    }
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isMobileFullscreen]);

  useEffect(() => {
    const targetDoc =
      variant === "pip" && typeof document !== "undefined" ? null : document;
    if (!targetDoc) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        onTogglePlayPause();
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        onReset();
      } else if (!isStopwatch && (event.key === "+" || event.key === "=")) {
        event.preventDefault();
        onAddOneMinute();
      } else if (!isStopwatch && (event.key === "m" || event.key === "M")) {
        event.preventDefault();
        onToggleSound();
      } else if (event.key === "t" || event.key === "T") {
        event.preventDefault();
        onCycleTheme();
      } else if (event.key === "Escape" && isMobileFullscreen && onClose) {
        event.preventDefault();
        onClose();
      }
    };
    targetDoc.addEventListener("keydown", onKeyDown);
    return () => {
      targetDoc.removeEventListener("keydown", onKeyDown);
    };
  }, [
    isMobileFullscreen,
    isStopwatch,
    onAddOneMinute,
    onClose,
    onCycleTheme,
    onReset,
    onTogglePlayPause,
    onToggleSound,
    variant,
  ]);

  const progressPercent = `${Math.max(0, Math.min(100, snapshot.progress * 100)).toFixed(2)}%`;

  // Constrain by BOTH viewport width and viewport height so wide, short mini
  // windows never collide digits with the hover control pill.
  const digitFontSize = isMobileFullscreen
    ? snapshot.formatted.length >= 8
      ? "clamp(2.6rem, min(15vw, 22vh), 7.5rem)"
      : "clamp(3.2rem, min(20vw, 26vh), 9.5rem)"
    : snapshot.formatted.length >= 8
      ? "clamp(1.5rem, min(15vw, 38vh), 5.25rem)"
      : "clamp(1.85rem, min(21vw, 44vh), 6.5rem)";

  return (
    <div
      data-testid={`floating-timer-surface-${variant}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        if (!isMobileFullscreen) {
          setControlsVisible(false);
        }
      }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("button")
        ) {
          return;
        }
        setControlsVisible((current) => !current);
      }}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        boxShadow: snapshot.isPulsing
          ? `inset 0 0 0 4px ${palette.pulseColor}`
          : "none",
      }}
      className={`flex select-none flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${
        isMobileFullscreen
          ? "fixed inset-0 z-[100] h-dvh w-screen"
          : "relative h-full min-h-screen w-full"
      }`}
    >
      {/* Top bar for mobile fullscreen (wake-lock indicator + close) */}
      {isMobileFullscreen ? (
        <div
          className={`absolute inset-x-4 top-4 flex items-center justify-between gap-3 transition-opacity duration-200 ${
            revealControls ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <span
            style={{ color: palette.mutedText }}
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
          >
            {wakeLockActive ? labels.mobileWakeLockActive : statusText}
          </span>
          {onClose ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onClose();
              }}
              aria-label={labels.mobileFullscreenClose}
              style={{
                backgroundColor: palette.controlBg,
                borderColor: palette.controlBorder,
                color: palette.controlText,
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium backdrop-blur-md transition-transform active:scale-95"
            >
              <X className="size-4" />
              <span>{labels.mobileFullscreenClose}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Non-intrusive standalone audio unlock banner when autoplay suspended AudioContext */}
      {!isMobileFullscreen && showEnableSoundPrompt && onEnableSound ? (
        <button
          type="button"
          data-testid="standalone-enable-sound-btn"
          onClick={onEnableSound}
          style={{
            backgroundColor: palette.controlBg,
            borderColor: palette.controlBorder,
            color: palette.controlText,
          }}
          className="absolute top-2 z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium shadow-md backdrop-blur-md transition-opacity hover:opacity-95"
        >
          <Volume2 className="size-3" />
          <span>{labels.tapToEnableSoundLabel}</span>
        </button>
      ) : !isMobileFullscreen &&
        (state.label || snapshot.isOvertime || revealControls) ? (
        <div
          style={{ color: palette.mutedText }}
          className="pointer-events-none absolute inset-x-3 top-2.5 flex items-center justify-center truncate font-mono text-[10px] uppercase tracking-[0.22em] transition-opacity duration-200"
        >
          <span className="truncate">{state.label?.trim() || statusText}</span>
        </div>
      ) : null}

      {/* Primary tabular digits */}
      <div
        dir="ltr"
        data-testid="floating-timer-readout"
        style={{
          fontSize: digitFontSize,
          lineHeight: 1.04,
          fontVariantNumeric: "tabular-nums",
        }}
        className={`px-4 text-center font-mono font-bold tracking-[-0.04em] transition-transform duration-200 ${
          snapshot.isPulsing ? "scale-[1.03]" : "scale-100"
        }`}
      >
        {snapshot.formatted}
      </div>

      {/* Mobile tap hint */}
      {isMobileFullscreen && !revealControls ? (
        <p
          style={{ color: palette.mutedText }}
          className="pointer-events-none absolute bottom-8 text-center text-xs opacity-65"
        >
          {labels.mobileTapControlsHint}
        </p>
      ) : null}

      {/* Hover / focus / tap floating control bar */}
      <div
        role="toolbar"
        aria-label={labels.floatingControlsAriaLabel}
        style={{
          backgroundColor: palette.controlBg,
          borderColor: palette.controlBorder,
          color: palette.controlText,
        }}
        className={`absolute flex flex-wrap items-center justify-center gap-1 rounded-full border px-2 py-1.5 shadow-lg backdrop-blur-md transition-all duration-200 ${
          isMobileFullscreen
            ? "bottom-8 max-w-[92vw] gap-1.5 px-3 py-2"
            : "bottom-3 max-w-[94%]"
        } ${
          revealControls
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onTogglePlayPause();
          }}
          aria-label={playPauseLabel}
          title={playPauseLabel}
          className="inline-flex h-8 items-center justify-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {isRunning ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          {isMobileFullscreen ? <span>{playPauseLabel}</span> : null}
        </button>

        {!isStopwatch ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAddOneMinute();
            }}
            aria-label={labels.addOneMinLabel}
            title={labels.addOneMinLabel}
            className="inline-flex h-8 items-center justify-center gap-0.5 rounded-full px-2 font-mono text-[11px] font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <Plus className="size-3" />
            <span>1m</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onReset();
          }}
          aria-label={labels.resetLabel}
          title={labels.resetLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <RotateCcw className="size-3.5" />
        </button>

        {!isStopwatch ? (
          <button
            type="button"
            data-testid="floating-mute-btn"
            onClick={(event) => {
              event.stopPropagation();
              onToggleSound();
            }}
            aria-label={state.soundEnabled ? labels.muteLabel : labels.unmuteLabel}
            title={state.soundEnabled ? labels.muteLabel : labels.unmuteLabel}
            aria-pressed={!state.soundEnabled}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {state.soundEnabled ? (
              <Volume2 className="size-3.5" />
            ) : (
              <VolumeX className="size-3.5 opacity-65" />
            )}
          </button>
        ) : null}

        <button
          type="button"
          data-testid="floating-theme-btn"
          onClick={(event) => {
            event.stopPropagation();
            onCycleTheme();
          }}
          aria-label={labels.switchThemeLabel}
          title={labels.switchThemeLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Palette className="size-3.5" />
        </button>

        {isMobileFullscreen && showMobilePipButton && onEnterMobilePip ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEnterMobilePip();
            }}
            aria-label={labels.mobilePipCta}
            title={labels.mobilePipCta}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-medium transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <PictureInPicture2 className="size-3.5" />
            <span>{labels.mobilePipCta}</span>
          </button>
        ) : null}
      </div>

      {/* Bottom thin progress rail */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.progressTrack }}
        className="absolute inset-x-0 bottom-0 h-1.5 w-full overflow-hidden"
      >
        <div
          style={{
            width: progressPercent,
            backgroundColor: palette.progressFill,
          }}
          className="h-full transition-[width] duration-150 ease-linear"
        />
      </div>
    </div>
  );
}
