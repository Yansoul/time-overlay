"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Grid, Loader2, Pause, Play, Radio, RotateCcw } from "lucide-react";

import { SubathonShareModal } from "@/components/subathon/subathon-share-modal";
import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
import { Button } from "@/components/ui/button";
import { subathonTimerUiCopy } from "@/content/subathon-timer/en";
import { trackEvent } from "@/lib/analytics/events";
import { siteConfig } from "@/lib/site";
import { createSyncRoom } from "@/lib/sync/api";
import { formatSubathonCountdown } from "@/lib/sync/clock";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";
import {
  STAGE_THEME_PALETTES,
  STAGE_THEMES,
  type StageThemeId,
} from "@/lib/sync/types";

const QUICK_START_PRESETS = [
  { label: "2h", hours: 2 },
  { label: "4h", hours: 4 },
  { label: "12h", hours: 12 },
  { label: "24h", hours: 24 },
  { label: "36h", hours: 36 },
  { label: "100h", hours: 100 },
] as const;

const QUICK_CAP_HOURS = [24, 48, 72, 168] as const;

const PREVIEW_ADD_DELTAS = [
  { label: "+5m", deltaMs: 300_000 },
  { label: "+30m", deltaMs: 1_800_000 },
  { label: "+1h", deltaMs: 3_600_000 },
] as const;

const CHECKERBOARD_STYLE = {
  backgroundImage:
    "repeating-conic-gradient(rgba(255,255,255,0.07) 0% 25%, rgba(12,14,20,0.92) 0% 50%)",
  backgroundSize: "24px 24px",
};

const MAX_SUBATHON_HOURS = 720; // 30 days, matches the sync Worker
const MAX_SUBATHON_SECONDS = MAX_SUBATHON_HOURS * 3_600;

type CreatedSubathonRoom = {
  roomId: string;
  controlToken: string;
  roomRef: string | null;
};

const labelClassName =
  "font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-none border border-border/80 bg-background/75 px-3 text-sm text-foreground outline-none transition-colors focus:border-tertiary";

function parseNonNegativeInt(raw: string): number {
  if (raw.trim() === "") {
    return -1;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && Number.isInteger(parsed) && parsed >= 0
    ? parsed
    : -1;
}

export function SubathonTimerTool() {
  const [hoursInput, setHoursInput] = useState("4");
  const [minutesInput, setMinutesInput] = useState("0");
  const [capEnabled, setCapEnabled] = useState(false);
  const [capHoursInput, setCapHoursInput] = useState("48");
  const [theme, setTheme] = useState<StageThemeId>("stage-dark");
  const [showGrid, setShowGrid] = useState(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [previewBonusMs, setPreviewBonusMs] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [previewCapHit, setPreviewCapHit] = useState(false);
  const lastTickRef = useRef<number | null>(null);

  const [origin, setOrigin] = useState<string>(siteConfig.url);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdRoom, setCreatedRoom] = useState<CreatedSubathonRoom | null>(
    null,
  );
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const hours = parseNonNegativeInt(hoursInput);
  const minutes = parseNonNegativeInt(minutesInput);
  const totalSeconds =
    hours >= 0 && minutes >= 0 && minutes <= 59
      ? hours * 3600 + minutes * 60
      : -1;
  const durationInvalid =
    totalSeconds < 60 || totalSeconds > MAX_SUBATHON_SECONDS;
  const baseDurationMs = durationInvalid ? 14_400_000 : totalSeconds * 1000;

  const capHours = parseNonNegativeInt(capHoursInput);
  const capSeconds = capEnabled ? capHours * 3600 : null;
  const capInvalid =
    capEnabled &&
    (capHours < 1 ||
      capHours > MAX_SUBATHON_HOURS ||
      (!durationInvalid && capSeconds !== null && capSeconds < totalSeconds));
  const effectiveCapMs =
    capEnabled && !capInvalid && capSeconds !== null
      ? capSeconds * 1000
      : MAX_SUBATHON_SECONDS * 1000;

  useEffect(() => {
    if (!isPlaying) {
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
  }, [isPlaying]);

  const previewRemainingMs = useMemo(() => {
    const raw = Math.max(0, baseDurationMs + previewBonusMs - elapsedMs);
    return Math.min(effectiveCapMs, raw);
  }, [baseDurationMs, effectiveCapMs, elapsedMs, previewBonusMs]);

  const handleSelectStartHours = (targetHours: number) => {
    setHoursInput(String(targetHours));
    setMinutesInput("0");
    setPreviewBonusMs(0);
    setElapsedMs(0);
    setIsPlaying(false);
    setPreviewCapHit(false);
    if (capEnabled && capHours > 0 && capHours < targetHours) {
      setCapHoursInput(String(targetHours));
    }
  };

  const handlePreviewAdd = (deltaMs: number) => {
    const currentVisible = Math.max(0, baseDurationMs + previewBonusMs - elapsedMs);
    const next = currentVisible + deltaMs;
    if (next > effectiveCapMs) {
      setPreviewBonusMs(effectiveCapMs - baseDurationMs + elapsedMs);
      setPreviewCapHit(true);
    } else {
      setPreviewBonusMs((prev) => prev + deltaMs);
      setPreviewCapHit(false);
    }
  };

  const handleCreateRoom = async () => {
    if (durationInvalid || capInvalid || creating) {
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const { data } = await createSyncRoom({
        roomMode: "subathon",
        durationSeconds: totalSeconds,
        capSeconds: capEnabled ? capSeconds : null,
        warningSeconds: 0,
        overtimeEnabled: false,
        theme,
        initialMessage: "",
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
          syncSourcePage: "subathon-timer",
          syncRoomMode: "subathon",
          syncInitialDurationSec: totalSeconds,
          syncCapEnabled: capEnabled,
          ...(capEnabled && capSeconds !== null ? { syncCapSec: capSeconds } : {}),
          syncTheme: theme,
        },
        { syncRoomRef: roomRef },
      );
    } catch {
      setCreateError(subathonTimerUiCopy.errorCreateFailed);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] lg:items-start">
      {/* Left column: Fixed-ratio transparent OBS preview (CLS = 0) */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="cyber-panel cyber-chamfer overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground sm:px-5">
            <span>{subathonTimerUiCopy.previewHeader}</span>
            <span className="text-primary">
              {capEnabled && !capInvalid && capSeconds !== null
                ? `Cap ${formatSubathonCountdown(capSeconds * 1000)}`
                : subathonTimerUiCopy.previewBadge}
            </span>
          </div>

          <div className="p-3.5 sm:p-4">
            <div
              className="relative aspect-[16/9] min-h-[210px] w-full overflow-hidden border border-border/80 bg-[#0b0d13] sm:min-h-[290px]"
              style={showGrid ? CHECKERBOARD_STYLE : undefined}
            >
              <StageTimerDisplayView
                remainingMs={previewRemainingMs}
                durationMs={baseDurationMs}
                warningSeconds={0}
                overtimeEnabled={false}
                theme={theme}
                message=""
                messageVisible={false}
                status={isPlaying ? "running" : "idle"}
                variant="transparent"
                roomMode="subathon"
                fitContainer
              />
              {previewCapHit && capEnabled && !capInvalid && capSeconds !== null ? (
                <div
                  role="status"
                  className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 border border-[#FFB800]/65 bg-black/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFD166]"
                >
                  Cap reached: {formatSubathonCountdown(capSeconds * 1000)}
                </div>
              ) : null}
            </div>

            {/* Interactive test controls */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.16em]"
                  onClick={() => setIsPlaying((prev) => !prev)}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="size-3.5" />
                      {subathonTimerUiCopy.previewTestPause}
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" />
                      {subathonTimerUiCopy.previewTestPlay}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.16em]"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedMs(0);
                    setPreviewBonusMs(0);
                    setPreviewCapHit(false);
                  }}
                >
                  <RotateCcw className="size-3.5" />
                  {subathonTimerUiCopy.previewTestReset}
                </Button>
                <Button
                  type="button"
                  variant={showGrid ? "default" : "outline"}
                  size="sm"
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.14em]"
                  onClick={() => setShowGrid((prev) => !prev)}
                >
                  <Grid className="size-3.5" />
                  {subathonTimerUiCopy.checkerboardLabel}
                </Button>
              </div>

              <div className="flex flex-wrap gap-1">
                {PREVIEW_ADD_DELTAS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    data-testid={`subathon-preview-add-${item.label}`}
                    onClick={() => handlePreviewAdd(item.deltaMs)}
                    className="h-8 border border-border/80 bg-background/70 px-2.5 font-mono text-xs font-semibold text-foreground transition-colors hover:border-primary/80 hover:text-primary"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Theme selector strip */}
        <div className="cyber-panel-muted cyber-chamfer flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className={labelClassName}>{subathonTimerUiCopy.themeLabel}</span>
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

      {/* Right column: Subathon configurator + 1-click room creation */}
      <div className="cyber-panel cyber-chamfer flex min-w-0 flex-col gap-4 border border-primary/40 p-4 sm:p-5">
        {/* Starting duration presets */}
        <div>
          <p className={labelClassName}>
            {subathonTimerUiCopy.startingDurationLabel}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_START_PRESETS.map((item) => {
              const selected = totalSeconds === item.hours * 3600;
              return (
                <button
                  key={item.label}
                  type="button"
                  data-testid={`subathon-start-preset-${item.label}`}
                  onClick={() => handleSelectStartHours(item.hours)}
                  className={`h-9 min-w-[3.1rem] border px-2.5 font-mono text-xs transition-colors ${
                    selected
                      ? "border-primary bg-primary/15 text-primary"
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
              {subathonTimerUiCopy.hoursLabel}
              <input
                type="number"
                min={0}
                max={MAX_SUBATHON_HOURS}
                data-testid="subathon-hours-input"
                value={hoursInput}
                onChange={(e) => {
                  setHoursInput(e.target.value);
                  setPreviewBonusMs(0);
                  setElapsedMs(0);
                  setIsPlaying(false);
                  setPreviewCapHit(false);
                }}
                className={inputClassName}
              />
            </label>
            <label className="block text-xs text-muted-foreground">
              {subathonTimerUiCopy.minutesLabel}
              <input
                type="number"
                min={0}
                max={59}
                data-testid="subathon-minutes-input"
                value={minutesInput}
                onChange={(e) => {
                  setMinutesInput(e.target.value);
                  setPreviewBonusMs(0);
                  setElapsedMs(0);
                  setIsPlaying(false);
                  setPreviewCapHit(false);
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
            {durationInvalid ? subathonTimerUiCopy.errorDurationInvalid : "."}
          </p>
        </div>

        {/* Optional Max Cap Config */}
        <div className="border border-border/80 bg-background/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className={labelClassName}>
              {subathonTimerUiCopy.capSectionLabel}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {capEnabled && !capInvalid && capSeconds !== null
                ? `${capHours}h max`
                : subathonTimerUiCopy.capOffLabel}
            </span>
          </div>

          <label className="mt-2 flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-foreground">
            <span>{subathonTimerUiCopy.capToggleLabel}</span>
            <input
              type="checkbox"
              data-testid="subathon-cap-toggle"
              checked={capEnabled}
              onChange={(e) => {
                const enabled = e.target.checked;
                setCapEnabled(enabled);
                setPreviewCapHit(false);
                if (enabled && capHours < Math.max(1, hours)) {
                  setCapHoursInput(String(Math.max(24, hours)));
                }
              }}
              className="size-4 accent-[#00FF88]"
            />
          </label>
          <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
            {subathonTimerUiCopy.capToggleHint}
          </p>

          {capEnabled ? (
            <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CAP_HOURS.map((capPreset) => (
                  <button
                    key={capPreset}
                    type="button"
                    onClick={() => {
                      setCapHoursInput(String(capPreset));
                      setPreviewCapHit(false);
                    }}
                    className={`h-7 border px-2 font-mono text-[11px] transition-colors ${
                      capHours === capPreset
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {capPreset}h
                  </button>
                ))}
              </div>
              <label className="block text-xs text-muted-foreground">
                {subathonTimerUiCopy.capHoursLabel}
                <input
                  type="number"
                  min={1}
                  max={MAX_SUBATHON_HOURS}
                  data-testid="subathon-cap-hours-input"
                  value={capHoursInput}
                  onChange={(e) => {
                    setCapHoursInput(e.target.value);
                    setPreviewCapHit(false);
                  }}
                  className={inputClassName}
                />
              </label>
              {capInvalid ? (
                <p role="alert" className="text-xs text-destructive">
                  {subathonTimerUiCopy.errorCapInvalid}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Primary Create CTA */}
        <div className="pt-1">
          <Button
            type="button"
            disabled={durationInvalid || capInvalid || creating}
            data-testid="create-subathon-room-btn"
            onClick={handleCreateRoom}
            className="h-12 w-full gap-2 rounded-none font-mono text-xs uppercase tracking-[0.2em]"
          >
            {creating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {subathonTimerUiCopy.creatingButton}
              </>
            ) : (
              <>
                <Radio className="size-4" />
                {subathonTimerUiCopy.createButton}
              </>
            )}
          </Button>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {subathonTimerUiCopy.createSubnote}
          </p>
          {createdRoom && !shareOpen ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShareOpen(true)}
              className="mt-2.5 h-9 w-full rounded-none font-mono text-[11px] uppercase tracking-[0.2em]"
            >
              {subathonTimerUiCopy.showLinksButton}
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
        <SubathonShareModal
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
                syncSourcePage: "subathon-timer",
              },
              { syncRoomRef: createdRoom.roomRef },
            );
          }}
        />
      ) : null}
    </div>
  );
}
