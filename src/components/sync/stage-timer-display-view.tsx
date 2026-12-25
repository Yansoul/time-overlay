"use client";

import { useMemo } from "react";

import {
  computeProgressRatio,
  formatStageCountdown,
  getStageTimerPhase,
} from "@/lib/sync/clock";
import {
  STAGE_THEME_PALETTES,
  type RoomMode,
  type StageThemeId,
} from "@/lib/sync/types";

export type StageDisplayVariant = "preview" | "fullscreen" | "transparent";

export type StageTimerDisplayViewProps = {
  remainingMs: number;
  durationMs: number;
  warningSeconds: number;
  overtimeEnabled: boolean;
  theme: StageThemeId;
  message: string;
  messageVisible: boolean;
  status: "idle" | "running" | "paused";
  variant: StageDisplayVariant;
  roomMode?: RoomMode;
  /**
   * Size digits to this view's own width instead of the viewport. Use it when
   * the view sits inside a smaller in-page preview box.
   */
  fitContainer?: boolean;
};

const WARNING_COLOR = "#FFB800";
const OVERTIME_COLOR = "#FF3B30";

export function StageTimerDisplayView({
  remainingMs,
  durationMs,
  warningSeconds,
  overtimeEnabled,
  theme,
  message,
  messageVisible,
  status,
  variant,
  roomMode = "stage",
  fitContainer = false,
}: StageTimerDisplayViewProps) {
  const palette = STAGE_THEME_PALETTES[theme] ?? STAGE_THEME_PALETTES["stage-dark"];
  const isSubathon = roomMode === "subathon";
  const phase = getStageTimerPhase(remainingMs, warningSeconds, overtimeEnabled);
  const formatted = formatStageCountdown(remainingMs, {
    alwaysShowHours: isSubathon,
  });
  const progress = computeProgressRatio(remainingMs, durationMs);
  const showCue = messageVisible && message.trim().length > 0;
  const isTransparent = variant === "transparent";
  const isPreview = variant === "preview";

  const digitColor = useMemo(() => {
    if (phase === "overtime" || phase === "ended") {
      return OVERTIME_COLOR;
    }
    if (phase === "warning") {
      return WARNING_COLOR;
    }
    return palette.digitColor;
  }, [palette.digitColor, phase]);

  const barColor =
    phase === "overtime" || phase === "ended"
      ? OVERTIME_COLOR
      : phase === "warning"
        ? WARNING_COLOR
        : palette.progressColor;

  const isFreshOvertime =
    phase === "overtime" && remainingMs <= 0 && remainingMs > -3_000;

  const charCount = formatted.length;
  // Stage rooms keep the exact pre-TM-12 sizes. Only subathon readouts, which
  // can reach HHH:MM:SS, step down by character count.
  const stageDigitSizeClass = isPreview
    ? showCue
      ? "text-[clamp(2.75rem,7.2vw,5.25rem)]"
      : "text-[clamp(3.25rem,8.4vw,6.25rem)]"
    : showCue
      ? "text-[clamp(3.75rem,17vw,16.5rem)]"
      : "text-[clamp(4.5rem,22vw,22rem)]";
  const subathonDigitSizeClass = isPreview
    ? charCount >= 10
      ? "text-[clamp(2rem,5.2vw,3.75rem)]"
      : charCount >= 9
        ? "text-[clamp(2.25rem,5.8vw,4.25rem)]"
        : showCue
          ? "text-[clamp(2.5rem,6.5vw,4.75rem)]"
          : "text-[clamp(2.85rem,7.4vw,5.5rem)]"
    : charCount >= 10
      ? "text-[clamp(2.75rem,12vw,13.5rem)]"
      : charCount >= 9
        ? "text-[clamp(3.25rem,14vw,15.5rem)]"
        : showCue
          ? "text-[clamp(3.75rem,16vw,16rem)]"
          : "text-[clamp(4.25rem,19vw,20rem)]";
  const digitSizeClass = isSubathon ? subathonDigitSizeClass : stageDigitSizeClass;

  // Monospace digits take about 0.56em each with the tight tracking, so these
  // container widths keep 8, 9 and 10+ characters inside about 90% of the box.
  const containerFontSize = fitContainer
    ? charCount >= 10
      ? "14.5cqw"
      : charCount >= 9
        ? "16cqw"
        : "18cqw"
    : undefined;

  const cueSizeClass = isPreview
    ? "px-4 py-1.5 text-sm sm:text-base"
    : "px-6 py-3 text-[clamp(1.25rem,3.6vw,3.25rem)]";

  return (
    <div
      data-stage-phase={phase}
      data-stage-variant={variant}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none ${
        isPreview ? "px-4 py-6" : "px-6 py-8 sm:px-12"
      }`}
      style={{
        backgroundColor: isTransparent ? "transparent" : palette.surfaceBg,
        ...(fitContainer ? { containerType: "inline-size" as const } : {}),
      }}
    >
      {/* Subtle status pill only in preview or paused fullscreen */}
      {!isTransparent && status === "paused" ? (
        <div
          className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 border border-border/80 bg-black/70 px-3 py-1 font-mono uppercase tracking-[0.26em] text-muted-foreground ${
            isPreview ? "text-[10px]" : "text-xs"
          }`}
        >
          Paused
        </div>
      ) : null}

      <div
        dir="ltr"
        data-testid="stage-timer-digits"
        data-room-mode={roomMode}
        className={`${isSubathon ? "whitespace-nowrap " : ""}font-mono font-bold leading-none tracking-[-0.04em] tabular-nums transition-colors duration-200 ${
          fitContainer ? "" : digitSizeClass
        } ${
          isFreshOvertime ? "motion-safe:animate-pulse" : ""
        }`}
        style={{
          ...(containerFontSize ? { fontSize: containerFontSize } : {}),
          color: digitColor,
          textShadow: isTransparent
            ? "0 3px 16px rgba(0, 0, 0, 0.92), 0 0 2px rgba(0, 0, 0, 0.98)"
            : phase === "overtime"
              ? "0 0 36px rgba(255, 59, 48, 0.28)"
              : phase === "warning"
                ? "0 0 32px rgba(255, 184, 0, 0.22)"
                : "none",
        }}
      >
        {formatted}
      </div>

      {/* Progress bar shown in preview & fullscreen (omitted in OBS transparent for clean overlay) */}
      {!isTransparent ? (
        <div
          aria-hidden="true"
          className={`w-full overflow-hidden bg-white/10 ${
            isPreview ? "mt-5 h-1.5 max-w-md" : "mt-8 h-2.5 max-w-4xl"
          }`}
        >
          <div
            className="h-full transition-[width,background-color] duration-150"
            style={{
              width: `${Math.round(progress * 1000) / 10}%`,
              backgroundColor: barColor,
            }}
          />
        </div>
      ) : null}

      {showCue ? (
        <div
          data-testid="stage-timer-cue"
          className={`max-w-[92%] text-center font-sans font-semibold leading-snug tracking-tight ${
            isPreview ? "mt-4" : "mt-8"
          } ${cueSizeClass}`}
          style={{
            backgroundColor: isTransparent
              ? "rgba(8, 10, 14, 0.82)"
              : phase === "overtime"
                ? "rgba(255, 59, 48, 0.16)"
                : phase === "warning"
                  ? "rgba(255, 184, 0, 0.16)"
                  : palette.cueBg,
            border: `1px solid ${
              phase === "overtime"
                ? "rgba(255, 59, 48, 0.55)"
                : phase === "warning"
                  ? "rgba(255, 184, 0, 0.55)"
                  : palette.cueBorder
            }`,
            color: isTransparent ? "#FFFFFF" : palette.cueText,
            textShadow: isTransparent
              ? "0 2px 10px rgba(0, 0, 0, 0.85)"
              : "none",
          }}
        >
          {message}
        </div>
      ) : null}
    </div>
  );
}
