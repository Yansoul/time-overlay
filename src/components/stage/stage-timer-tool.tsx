"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Pause, Play, Radio, RotateCcw } from "lucide-react";

import { QuickPopOutButton } from "@/components/popup-timer/quick-pop-out-button";
import { StageShareModal } from "@/components/stage/stage-share-modal";
import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
import { Button } from "@/components/ui/button";
import { stageToolUiCopy } from "@/content/stage-tools/en";
import type { StageToolPreset } from "@/content/stage-tools/types";
import { trackEvent } from "@/lib/analytics/events";
import { siteConfig } from "@/lib/site";
import { createSyncRoom } from "@/lib/sync/api";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";
import {
  STAGE_THEME_PALETTES,
  STAGE_THEMES,
  type StageThemeId,
  type SyncSourcePage,
} from "@/lib/sync/types";

const WARNING_OPTIONS = [
  { label: "Off", seconds: 0 },
  { label: "30 sec", seconds: 30 },
  { label: "1 min", seconds: 60 },
  { label: "2 min", seconds: 120 },
  { label: "3 min", seconds: 180 },
  { label: "5 min", seconds: 300 },
] as const;

type PreviewMode = "live" | "warning" | "overtime";

type CreatedRoom = {
  roomId: string;
  controlToken: string;
  roomRef: string | null;
};

type StageTimerToolProps = {
  slug: SyncSourcePage;
  preset: StageToolPreset;
};

const labelClassName =
  "font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-none border border-border/80 bg-background/75 px-3 text-sm text-foreground outline-none transition-colors focus:border-tertiary";

function parseNonNegativeInt(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && Number.isInteger(parsed) && parsed >= 0
    ? parsed
    : -1;
}

export function StageTimerTool({ slug, preset }: StageTimerToolProps) {
  const [minutesInput, setMinutesInput] = useState(
    String(Math.floor(preset.defaultDurationSeconds / 60)),
  );
  const [secondsInput, setSecondsInput] = useState(
    String(preset.defaultDurationSeconds % 60),
  );
  const [warningSeconds, setWarningSeconds] = useState(
    preset.defaultWarningSeconds,
  );
  const [overtimeEnabled, setOvertimeEnabled] = useState(
    preset.defaultOvertimeEnabled,
  );
  const [theme, setTheme] = useState<StageThemeId>(preset.defaultTheme);
  const [cueText, setCueText] = useState(preset.defaultPreviewMessage);

  const [previewMode, setPreviewMode] = useState<PreviewMode>("live");
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const lastTickRef = useRef<number | null>(null);

  const [origin, setOrigin] = useState<string>(siteConfig.url);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdRoom, setCreatedRoom] = useState<CreatedRoom | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const minutes = parseNonNegativeInt(minutesInput);
  const seconds = parseNonNegativeInt(secondsInput);
  const totalSeconds = minutes >= 0 && seconds >= 0 && seconds <= 59
    ? minutes * 60 + seconds
    : -1;
  const durationInvalid = totalSeconds < 5 || totalSeconds > 86_400;
  const durationMs = durationInvalid
    ? preset.defaultDurationSeconds * 1000
    : totalSeconds * 1000;

  useEffect(() => {
    if (!isPlaying || previewMode !== "live") {
      lastTickRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastTickRef.current !== null) {
        const delta = Math.max(0, now - lastTickRef.current);
        setElapsedMs((prev) => prev + delta);
      }
      lastTickRef.current = now;
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, previewMode]);

  const previewRemainingMs = useMemo(() => {
    if (previewMode === "warning") {
      const warnMs = Math.max(30_000, warningSeconds * 1000 || 60_000);
      return Math.min(durationMs, Math.max(15_000, Math.round(warnMs * 0.65)));
    }
    if (previewMode === "overtime") {
      return overtimeEnabled ? -42_000 : 0;
    }
    const raw = durationMs - elapsedMs;
    return overtimeEnabled ? raw : Math.max(0, raw);
  }, [durationMs, elapsedMs, overtimeEnabled, previewMode, warningSeconds]);

  const handleSelectQuickDuration = (targetSeconds: number) => {
    setMinutesInput(String(Math.floor(targetSeconds / 60)));
    setSecondsInput(String(targetSeconds % 60));
    setIsPlaying(false);
    setElapsedMs(0);
    setPreviewMode("live");
  };

  const handleCreateRoom = async () => {
    if (durationInvalid || creating) {
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const { data } = await createSyncRoom({
        durationSeconds: totalSeconds,
        warningSeconds,
        overtimeEnabled,
        theme,
        initialMessage: cueText.trim(),
      });
      const roomRef = await computeSyncRoomRef(data.roomId);
      setCreatedRoom({
        roomId: data.roomId,
        controlToken: data.controlToken,
        roomRef,
      });
      setShareOpen(true);

      trackEvent(
        "sync_room_created",
        {
          syncSourcePage: slug,
          syncInitialDurationSec: totalSeconds,
          syncWarningSec: warningSeconds,
          syncOvertimeEnabled: overtimeEnabled,
          syncTheme: theme,
        },
        { syncRoomRef: roomRef },
      );
    } catch {
      setCreateError(stageToolUiCopy.errorCreateFailed);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] lg:items-start">
      {/* Left column: Locked-height interactive stage display preview (CLS = 0) */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="cyber-panel cyber-chamfer overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground sm:px-5">
            <span>{stageToolUiCopy.previewHeader}</span>
            <span className="text-primary">{stageToolUiCopy.previewBadge}</span>
          </div>

          <div className="p-3.5 sm:p-4">
            {/* Fixed aspect ratio prevents layout shift across SSR & hydration */}
            <div className="relative aspect-[16/9] min-h-[210px] w-full overflow-hidden border border-border/80 bg-black sm:min-h-[290px]">
              <QuickPopOutButton
                locale="en"
                sourcePage={slug}
                className="absolute right-2.5 top-2.5 z-20"
                getLaunchConfig={() => {
                  const fullDurationSec = Math.max(1, Math.round(durationMs / 1000));
                  const isInOvertime =
                    overtimeEnabled &&
                    (previewMode === "overtime" ||
                      (previewMode === "live" && previewRemainingMs < 0));
                  const activeRemainingSec =
                    previewMode === "live" && elapsedMs > 0
                      ? Math.max(1, Math.round(previewRemainingMs / 1000))
                      : fullDurationSec;
                  const mappedTheme =
                    theme === "clean-minimal"
                      ? "light"
                      : theme === "stage-dark"
                        ? "stage"
                        : theme === "stage-green"
                          ? "focus"
                          : "dark";
                  return {
                    mode: "countdown",
                    durationSec: isInOvertime
                      ? fullDurationSec
                      : activeRemainingSec,
                    initialRemainingMs: isInOvertime
                      ? previewRemainingMs
                      : undefined,
                    completedNotified: isInOvertime ? true : undefined,
                    theme: mappedTheme,
                    overtimeEnabled,
                    autoStart: true,
                    label: cueText.trim() || undefined,
                  };
                }}
              />
              <StageTimerDisplayView
                remainingMs={previewRemainingMs}
                durationMs={durationMs}
                warningSeconds={warningSeconds}
                overtimeEnabled={overtimeEnabled}
                theme={theme}
                message={cueText}
                messageVisible={cueText.trim().length > 0}
                status={isPlaying && previewMode === "live" ? "running" : "idle"}
                variant="preview"
              />
            </div>

            {/* Preview playback & color-phase controls */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.18em]"
                  onClick={() => {
                    setPreviewMode("live");
                    setIsPlaying((prev) => !prev);
                  }}
                >
                  {isPlaying && previewMode === "live" ? (
                    <>
                      <Pause className="size-3.5" />
                      {stageToolUiCopy.pauseButton}
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" />
                      {stageToolUiCopy.playButton}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.18em]"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedMs(0);
                    setPreviewMode("live");
                  }}
                >
                  <RotateCcw className="size-3.5" />
                  {stageToolUiCopy.resetButton}
                </Button>
              </div>

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ["live", stageToolUiCopy.previewStateNormal],
                    ["warning", stageToolUiCopy.previewStateWarning],
                    ["overtime", stageToolUiCopy.previewStateOvertime],
                  ] as const
                ).map(([modeId, label]) => (
                  <button
                    key={modeId}
                    type="button"
                    aria-pressed={previewMode === modeId}
                    onClick={() => {
                      setIsPlaying(false);
                      setPreviewMode(modeId);
                    }}
                    className={`h-8 border px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                      previewMode === modeId
                        ? modeId === "overtime"
                          ? "border-[#FF3B30]/80 bg-[#FF3B30]/15 text-[#FF6B62]"
                          : modeId === "warning"
                            ? "border-[#FFB800]/80 bg-[#FFB800]/15 text-[#FFD166]"
                            : "border-primary/70 bg-primary/12 text-primary"
                        : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Theme selector strip */}
        <div className="cyber-panel-muted cyber-chamfer flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className={labelClassName}>{stageToolUiCopy.themeLabel}</span>
          <div className="flex flex-wrap gap-1.5">
            {STAGE_THEMES.map((themeId) => {
              const info = STAGE_THEME_PALETTES[themeId];
              const active = theme === themeId;
              return (
                <button
                  key={themeId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTheme(themeId)}
                  className={`inline-flex h-8 items-center gap-2 border px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-primary/75 bg-primary/12 text-primary"
                      : "border-border/75 bg-background/65 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 border border-white/30"
                    style={{ backgroundColor: info.swatch }}
                  />
                  {info.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right column: Compact preset configurator + 1-click room creation */}
      <div className="cyber-panel cyber-chamfer flex min-w-0 flex-col gap-4 border border-primary/40 p-4 sm:p-5">
        {/* Quick duration presets */}
        <div>
          <p className={labelClassName}>{stageToolUiCopy.durationLabel}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {preset.quickDurations.map((item) => {
              const isSelected = totalSeconds === item.seconds;
              const isHighlighted = preset.highlightedSeconds?.includes(item.seconds);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelectQuickDuration(item.seconds)}
                  className={`h-9 min-w-[3.1rem] border px-2.5 font-mono text-xs transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/15 text-primary"
                      : isHighlighted
                        ? "border-tertiary/65 bg-tertiary/10 text-foreground hover:border-primary"
                        : "border-border/80 bg-background/70 text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <label className="block text-xs text-muted-foreground">
              {stageToolUiCopy.minutesLabel}
              <input
                type="number"
                min={0}
                max={1440}
                value={minutesInput}
                onChange={(e) => {
                  setMinutesInput(e.target.value);
                  setIsPlaying(false);
                  setElapsedMs(0);
                  setPreviewMode("live");
                }}
                className={inputClassName}
              />
            </label>
            <label className="block text-xs text-muted-foreground">
              {stageToolUiCopy.secondsLabel}
              <input
                type="number"
                min={0}
                max={59}
                value={secondsInput}
                onChange={(e) => {
                  setSecondsInput(e.target.value);
                  setIsPlaying(false);
                  setElapsedMs(0);
                  setPreviewMode("live");
                }}
                className={inputClassName}
              />
            </label>
          </div>
          <p
            className={`mt-1 min-h-4 text-xs ${
              durationInvalid ? "text-destructive" : "text-transparent select-none"
            }`}
            role={durationInvalid ? "alert" : undefined}
          >
            {durationInvalid ? stageToolUiCopy.errorDurationInvalid : "."}
          </p>
        </div>

        {/* Warning threshold & overtime toggle */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={labelClassName}>{stageToolUiCopy.warningLabel}</span>
            <select
              value={warningSeconds}
              onChange={(e) => setWarningSeconds(Number(e.target.value))}
              className={inputClassName}
            >
              {WARNING_OPTIONS.map((opt) => (
                <option key={opt.seconds} value={opt.seconds}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex cursor-pointer flex-col justify-between border border-border/80 bg-background/60 px-3 py-2">
            <span className="flex items-center justify-between gap-2 text-xs font-medium text-foreground">
              <span>{stageToolUiCopy.overtimeLabel}</span>
              <input
                type="checkbox"
                checked={overtimeEnabled}
                onChange={(e) => setOvertimeEnabled(e.target.checked)}
                className="size-4 accent-[#00FF88]"
              />
            </span>
            <span className="mt-1 text-[11px] leading-4 text-muted-foreground">
              {stageToolUiCopy.overtimeHint}
            </span>
          </label>
        </div>

        {/* Optional cue text */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="stage-cue-input" className={labelClassName}>
              {stageToolUiCopy.cueLabel}
            </label>
            <span className="font-mono text-[10px] text-muted-foreground">
              {Array.from(cueText).length}/120
            </span>
          </div>
          <input
            id="stage-cue-input"
            type="text"
            maxLength={120}
            value={cueText}
            onChange={(e) => setCueText(e.target.value)}
            placeholder={stageToolUiCopy.cuePlaceholder}
            className={inputClassName}
          />
        </div>

        {/* Primary CTA */}
        <div className="pt-1">
          <Button
            type="button"
            disabled={durationInvalid || creating}
            data-testid="create-sync-room-btn"
            onClick={handleCreateRoom}
            className="h-12 w-full gap-2 rounded-none font-mono text-xs uppercase tracking-[0.2em]"
          >
            {creating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {stageToolUiCopy.creatingButton}
              </>
            ) : (
              <>
                <Radio className="size-4" />
                {stageToolUiCopy.createButton}
              </>
            )}
          </Button>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {stageToolUiCopy.createSubnote}
          </p>
          {createdRoom && !shareOpen ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShareOpen(true)}
              className="mt-2.5 h-9 w-full rounded-none font-mono text-[11px] uppercase tracking-[0.2em]"
            >
              Show Room Links & QR Code
            </Button>
          ) : null}
          {createError ? (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {createError}
            </p>
          ) : null}
        </div>
      </div>

      {createdRoom ? (
        <StageShareModal
          open={shareOpen}
          origin={origin}
          roomId={createdRoom.roomId}
          controlToken={createdRoom.controlToken}
          onClose={() => setShareOpen(false)}
          onCopyLink={(kind) => {
            trackEvent(
              "sync_link_copied",
              {
                syncLinkKind: kind,
                syncSourcePage: slug,
              },
              { syncRoomRef: createdRoom.roomRef },
            );
          }}
        />
      ) : null}
    </div>
  );
}
