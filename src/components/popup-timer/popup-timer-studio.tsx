"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import { FloatingTimerSurface } from "@/components/popup-timer/floating-timer-surface";
import { usePopupTimerHost } from "@/components/popup-timer/use-popup-timer-host";
import { Button } from "@/components/ui/button";
import type { PopupTimerUiLabels } from "@/content/popup-timer/types";
import type { EnabledLocale } from "@/lib/i18n";
import { trackPopupPresetSaved } from "@/lib/popup-timer/analytics";
import { formatPopupDuration } from "@/lib/popup-timer/engine";
import {
  buildPopupPresetUrl,
  decodePopupPresetQuery,
  formatShortDurationPill,
  loadRecentPopupDurations,
  parseFreeformDurationInput,
  POPUP_QUICK_PRESETS,
  saveRecentPopupDuration,
} from "@/lib/popup-timer/presets";
import {
  getPopupThemeBasePalette,
  resolvePopupThemeColors,
} from "@/lib/popup-timer/themes";
import {
  POPUP_DEFAULT_DURATION_SEC,
  POPUP_THEMES,
  type PopupLaunchTrigger,
  type PopupThemeId,
} from "@/lib/popup-timer/types";

type PopupTimerStudioProps = {
  labels: PopupTimerUiLabels;
  canonicalPath: string;
  locale?: EnabledLocale;
};

export function PopupTimerStudio({
  labels,
  canonicalPath,
  locale = "en",
}: PopupTimerStudioProps) {
  const host = usePopupTimerHost({
    initialConfig: {
      mode: "countdown",
      durationSec: POPUP_DEFAULT_DURATION_SEC,
      theme: "dark",
      autoStart: true,
      soundEnabled: true,
      overtimeEnabled: true,
    },
    labels,
    locale,
    prewarmVideoPip: true,
  });

  const [autoStart, setAutoStart] = useState(true);
  const [recentDurations, setRecentDurations] = useState<number[]>([]);
  const [lastTrigger, setLastTrigger] = useState<PopupLaunchTrigger>("preset");
  const [editingDigits, setEditingDigits] = useState(false);
  const [digitDraft, setDigitDraft] = useState("10:00");
  const [digitError, setDigitError] = useState(false);
  const [copiedPreset, setCopiedPreset] = useState(false);
  const [bookmarkNoted, setBookmarkNoted] = useState(false);

  const digitInputRef = useRef<HTMLInputElement | null>(null);
  const queryAppliedRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  // Hydrate recent durations and URL preset params after mount (zero SSR mismatch).
  useEffect(() => {
    setRecentDurations(loadRecentPopupDurations());

    if (queryAppliedRef.current) {
      return;
    }
    queryAppliedRef.current = true;

    const decoded = decodePopupPresetQuery(window.location.search);
    if (decoded.mode) {
      host.setMode(decoded.mode);
    }
    if (decoded.durationSec) {
      host.setDuration(decoded.durationSec);
      setDigitDraft(formatPopupDuration(decoded.durationSec));
      const isPreset = POPUP_QUICK_PRESETS.some(
        (p) => p.seconds === decoded.durationSec,
      );
      setLastTrigger(isPreset ? "preset" : "custom");
    }
    if (decoded.theme) {
      host.setTheme(decoded.theme);
    }
    if (typeof decoded.autoStart === "boolean") {
      setAutoStart(decoded.autoStart);
    }
    if (typeof decoded.soundEnabled === "boolean") {
      host.setSoundEnabled(decoded.soundEnabled);
    }
    if (typeof decoded.overtimeEnabled === "boolean") {
      host.setOvertime(decoded.overtimeEnabled);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (editingDigits) {
      digitInputRef.current?.focus();
      digitInputRef.current?.select();
    }
  }, [editingDigits]);

  const currentDurationSec = Math.max(1, Math.round(host.state.durationMs / 1000));
  const activePalette = resolvePopupThemeColors(
    host.state.theme,
    host.snapshot.phase,
  );
  const isFloatingConsole =
    host.activeRenderMode === "doc_pip" ||
    host.activeRenderMode === "video_pip" ||
    host.activeRenderMode === "window_open";

  const commitDigitEdit = () => {
    const parsed = parseFreeformDurationInput(digitDraft);
    if (parsed === null) {
      setDigitError(true);
      return;
    }
    setDigitError(false);
    setEditingDigits(false);
    host.setMode("countdown");
    host.setDuration(parsed);
    const isPreset = POPUP_QUICK_PRESETS.some((p) => p.seconds === parsed);
    setLastTrigger(isPreset ? "preset" : "custom");
    if (!isPreset) {
      setRecentDurations(saveRecentPopupDuration(parsed));
    }
  };

  const selectDurationPill = (seconds: number, trigger: PopupLaunchTrigger) => {
    setEditingDigits(false);
    setDigitError(false);
    host.setMode("countdown");
    host.setDuration(seconds);
    setDigitDraft(formatPopupDuration(seconds));
    setLastTrigger(trigger);
  };

  const handlePopOut = (preferIndependentWindow = false) => {
    if (host.state.mode === "countdown") {
      const isPreset = POPUP_QUICK_PRESETS.some(
        (p) => p.seconds === currentDurationSec,
      );
      if (!isPreset) {
        setRecentDurations(saveRecentPopupDuration(currentDurationSec));
      }
    }
    void host.launch({
      configOverride: {
        mode: host.state.mode,
        durationSec: currentDurationSec,
        theme: host.state.theme,
        autoStart,
        soundEnabled: host.state.soundEnabled,
        overtimeEnabled: host.state.overtimeEnabled,
      },
      preferIndependentWindow,
      trigger: lastTrigger,
      sourcePage: "popup-timer",
    });
  };

  const getCurrentPresetUrl = () => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://timeoverlay.co";
    return buildPopupPresetUrl(origin, canonicalPath, {
      mode: host.state.mode,
      durationSec: currentDurationSec,
      theme: host.state.theme,
      autoStart,
      soundEnabled: host.state.soundEnabled,
      overtimeEnabled: host.state.overtimeEnabled,
    });
  };

  const handleCopyPresetLink = async () => {
    const url = getCurrentPresetUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPreset(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedPreset(false);
      }, 2400);
    } catch {
      window.history.replaceState(null, "", url);
      setCopiedPreset(true);
    }
    trackPopupPresetSaved({ popupSaveKind: "link" });
  };

  const handleBookmarkShortcut = () => {
    const url = getCurrentPresetUrl();
    try {
      const parsed = new URL(url);
      window.history.replaceState(null, "", `${parsed.pathname}${parsed.search}`);
    } catch {
      // Ignore history errors.
    }
    setBookmarkNoted(true);
    trackPopupPresetSaved({ popupSaveKind: "bookmark" });
  };

  const progressPercent = `${Math.max(0, Math.min(100, host.snapshot.progress * 100)).toFixed(2)}%`;

  // Filter recent durations so we don't duplicate quick presets unnecessarily
  const customRecentDurations = recentDurations.filter(
    (sec) => !POPUP_QUICK_PRESETS.some((p) => p.seconds === sec),
  );

  return (
    <div className="mx-auto w-full max-w-4xl">
      {isFloatingConsole ? (
        /* Active Floating Timer Console on Mother Page */
        <div
          data-testid="popup-active-console"
          className="cyber-panel overflow-hidden border border-primary/50 p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-2.5 rounded-full bg-primary shadow-[0_0_12px_#00ff88]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                {labels.activeConsoleBadge}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={host.focusFloating}
                className="h-9 rounded-none font-mono text-[11px] uppercase tracking-[0.16em]"
              >
                {labels.reopenFloatingCta}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={host.closeFloating}
                data-testid="close-floating-btn"
                className="h-9 gap-1.5 rounded-none border-destructive/50 text-destructive hover:bg-destructive/10"
              >
                <X className="size-3.5" />
                {labels.closeFloatingCta}
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-center">
            {/* Synchronized live mirror preview */}
            <div
              style={{
                backgroundColor: activePalette.bg,
                color: activePalette.text,
                borderColor: activePalette.border,
              }}
              className="relative flex min-h-44 flex-col items-center justify-center overflow-hidden border px-6 py-8 transition-colors duration-300"
            >
              <span
                style={{ color: activePalette.mutedText }}
                className="font-mono text-[10px] uppercase tracking-[0.26em]"
              >
                {host.state.mode === "stopwatch"
                  ? labels.modeStopwatch
                  : host.snapshot.isOvertime
                    ? labels.statusOvertime
                    : host.state.status === "paused"
                      ? labels.statusPaused
                      : labels.statusRunning}
              </span>
              <div
                dir="ltr"
                data-testid="popup-console-readout"
                style={{ fontVariantNumeric: "tabular-nums" }}
                className="mt-2 font-mono text-5xl font-bold tracking-[-0.04em] sm:text-6xl"
              >
                {host.snapshot.formatted}
              </div>
              <div
                aria-hidden="true"
                style={{ backgroundColor: activePalette.progressTrack }}
                className="absolute inset-x-0 bottom-0 h-1.5 w-full"
              >
                <div
                  style={{
                    width: progressPercent,
                    backgroundColor: activePalette.progressFill,
                  }}
                  className="h-full transition-[width] duration-150 ease-linear"
                />
              </div>
            </div>

            {/* Live controls synced directly to floating window */}
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {labels.activeConsoleTitle}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {labels.activeConsoleSubtext}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={host.togglePlayPause}
                  className="h-10 gap-1.5 rounded-none px-4 font-mono text-xs uppercase tracking-[0.16em]"
                >
                  {host.state.status === "running" ? (
                    <>
                      <Pause className="size-3.5" />
                      {labels.pauseLabel}
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" />
                      {host.state.status === "idle"
                        ? labels.startLabel
                        : labels.resumeLabel}
                    </>
                  )}
                </Button>
                {host.state.mode === "countdown" ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={host.addOneMinute}
                    className="h-10 gap-1 rounded-none px-3.5 font-mono text-xs"
                  >
                    <Plus className="size-3.5" />
                    1m
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={host.reset}
                  className="h-10 gap-1.5 rounded-none px-3.5 font-mono text-xs"
                >
                  <RotateCcw className="size-3.5" />
                  {labels.resetLabel}
                </Button>
                {host.state.mode === "countdown" ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => host.toggleSound()}
                    aria-label={
                      host.state.soundEnabled ? labels.muteLabel : labels.unmuteLabel
                    }
                    className="h-10 w-10 rounded-none p-0"
                  >
                    {host.state.soundEnabled ? (
                      <Volume2 className="size-4" />
                    ) : (
                      <VolumeX className="size-4 text-muted-foreground" />
                    )}
                  </Button>
                ) : null}
              </div>

              {/* Live duration quick jump while floating */}
              {host.state.mode === "countdown" ? (
                <div className="flex flex-wrap gap-1.5">
                  {POPUP_QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.seconds}
                      type="button"
                      onClick={() => host.setDuration(preset.seconds)}
                      className={`h-8 border px-2.5 font-mono text-xs transition-colors ${
                        currentDurationSec === preset.seconds
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/80 bg-background/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Live theme switch while floating */}
              <div className="flex flex-wrap gap-1.5">
                {POPUP_THEMES.map((themeId) => {
                  const palette = getPopupThemeBasePalette(themeId);
                  const active = host.state.theme === themeId;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => host.setTheme(themeId)}
                      className={`inline-flex h-8 items-center gap-2 border px-2.5 text-xs transition-colors ${
                        active
                          ? "border-primary bg-primary/12 text-primary"
                          : "border-border/75 bg-background/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full border border-white/30"
                        style={{ backgroundColor: palette.accentSwatch }}
                      />
                      <span>{labels.themeNames[themeId]}</span>
                    </button>
                  );
                })}
              </div>

              <p className="border-l-2 border-primary/50 pl-3 text-xs leading-5 text-muted-foreground">
                {host.activeRenderMode === "window_open"
                  ? labels.activeConsoleWindowNote
                  : labels.activeConsoleKeepTabNote}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Instant Zero-Friction Ready Stage */
        <div
          aria-hidden={host.activeRenderMode === "mobile_fullscreen" || undefined}
          className="cyber-panel overflow-hidden border border-border/80 p-4 sm:p-7"
        >
          {/* Top segmented mode switcher + skin quick swatches */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label={labels.timerModeAriaLabel}
              className="inline-flex border border-border/80 bg-background/80 p-1"
            >
              {(
                [
                  ["countdown", labels.modeCountdown],
                  ["stopwatch", labels.modeStopwatch],
                ] as const
              ).map(([modeId, label]) => {
                const selected = host.state.mode === modeId;
                return (
                  <button
                    key={modeId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`mode-tab-${modeId}`}
                    onClick={() => {
                      setEditingDigits(false);
                      setDigitError(false);
                      host.setMode(modeId);
                    }}
                    className={`h-9 px-4 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                      selected
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 1-click skin swatches */}
            <div
              role="group"
              aria-label={labels.themeLabel}
              className="flex flex-wrap items-center gap-1.5"
            >
              {POPUP_THEMES.map((themeId: PopupThemeId) => {
                const palette = getPopupThemeBasePalette(themeId);
                const selected = host.state.theme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    aria-pressed={selected}
                    aria-label={labels.themeNames[themeId]}
                    title={labels.themeNames[themeId]}
                    data-testid={`skin-pill-${themeId}`}
                    onClick={() =>
                      host.setTheme(themeId, { trackControl: false })
                    }
                    className={`inline-flex h-9 items-center gap-2 border px-2.5 text-xs transition-colors ${
                      selected
                        ? "border-primary bg-primary/12 text-foreground"
                        : "border-border/75 bg-background/60 text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-4 items-center justify-center rounded-full border"
                      style={{
                        backgroundColor: palette.swatch,
                        borderColor:
                          themeId === "stage"
                            ? palette.accentSwatch
                            : themeId === "focus"
                              ? "#34D399"
                              : themeId === "light"
                                ? "#94A3B8"
                                : "rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: palette.accentSwatch }}
                      />
                    </span>
                    <span className="hidden sm:inline">
                      {labels.themeNames[themeId]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* WYSIWYG Floating Mini Preview Stage (click digits to edit inline) */}
          <div className="mt-4 flex flex-col items-center sm:mt-5">
            <div
              data-testid="popup-wysiwyg-preview"
              style={{
                backgroundColor: activePalette.bg,
                color: activePalette.text,
                borderColor: activePalette.border,
              }}
              className="relative flex w-full max-w-xl flex-col items-center justify-center overflow-hidden border px-5 py-6 shadow-[0_24px_64px_rgba(0,0,0,0.45)] transition-colors duration-300 sm:px-6 sm:py-11"
            >
              <span
                style={{ color: activePalette.mutedText }}
                className="font-mono text-[10px] uppercase tracking-[0.28em]"
              >
                {host.state.mode === "stopwatch"
                  ? labels.modeStopwatch
                  : labels.themeNames[host.state.theme]}
              </span>

              {host.state.mode === "countdown" && editingDigits ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    commitDigitEdit();
                  }}
                  className="mt-2 flex flex-col items-center"
                >
                  <input
                    ref={digitInputRef}
                    dir="ltr"
                    type="text"
                    inputMode="text"
                    aria-label={labels.editTimeHint}
                    data-testid="popup-inline-time-input"
                    value={digitDraft}
                    onChange={(event) => {
                      setDigitDraft(event.target.value);
                      if (digitError) setDigitError(false);
                    }}
                    onBlur={commitDigitEdit}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setEditingDigits(false);
                        setDigitError(false);
                        setDigitDraft(formatPopupDuration(currentDurationSec));
                      }
                    }}
                    style={{
                      color: activePalette.text,
                      borderColor: activePalette.progressFill,
                    }}
                    className="w-60 border-b-2 bg-transparent text-center font-mono text-5xl font-bold tracking-[-0.04em] outline-none sm:w-72 sm:text-7xl"
                  />
                  {digitError ? (
                    <span className="mt-2 text-xs text-destructive" role="alert">
                      {labels.invalidTimeHint}
                    </span>
                  ) : null}
                </form>
              ) : (
                <button
                  type="button"
                  disabled={host.state.mode === "stopwatch"}
                  data-testid="popup-preview-digits"
                  onClick={() => {
                    if (host.state.mode !== "countdown") return;
                    setDigitDraft(formatPopupDuration(currentDurationSec));
                    setDigitError(false);
                    setEditingDigits(true);
                  }}
                  title={
                    host.state.mode === "countdown" ? labels.editTimeHint : undefined
                  }
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  className={`mt-2 bg-transparent font-mono text-6xl font-bold tracking-[-0.04em] outline-none transition-opacity sm:text-7xl ${
                    host.state.mode === "countdown"
                      ? "cursor-text hover:opacity-85 focus-visible:underline"
                      : "cursor-default"
                  }`}
                >
                  <span dir="ltr">{host.snapshot.formatted}</span>
                </button>
              )}

              {host.state.mode === "countdown" && !editingDigits ? (
                <span
                  style={{ color: activePalette.mutedText }}
                  className="mt-2 text-[11px] opacity-80"
                >
                  {labels.editTimeHint}
                </span>
              ) : null}

              {/* Live progress bar preview */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: activePalette.progressTrack }}
                className="absolute inset-x-0 bottom-0 h-1.5 w-full"
              >
                <div
                  style={{
                    width:
                      host.state.mode === "stopwatch" ? "35%" : progressPercent,
                    backgroundColor: activePalette.progressFill,
                  }}
                  className="h-full transition-all duration-300"
                />
              </div>
            </div>
          </div>

          {/* One-handed Quick Duration Pills + Recent Custom Durations */}
          {host.state.mode === "countdown" ? (
            <div className="mt-4 flex flex-col items-center gap-2 sm:mt-5 sm:gap-2.5">
              <div
                role="group"
                aria-label={labels.presetsLabel}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {POPUP_QUICK_PRESETS.map((preset) => {
                  const selected = currentDurationSec === preset.seconds;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={selected}
                      data-testid={`preset-pill-${preset.label}`}
                      onClick={() => selectDurationPill(preset.seconds, "preset")}
                      className={`h-10 min-w-[3.4rem] rounded-full border px-4 font-mono text-xs font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary/18 text-primary shadow-[0_0_16px_rgba(0,255,136,0.18)]"
                          : "border-border/80 bg-background/65 text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {customRecentDurations.length > 0 ? (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {labels.recentLabel}:
                  </span>
                  {customRecentDurations.map((sec) => {
                    const selected = currentDurationSec === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => selectDurationPill(sec, "custom")}
                        className={`h-7 rounded-full border px-3 font-mono text-[11px] transition-colors ${
                          selected
                            ? "border-tertiary bg-tertiary/15 text-tertiary"
                            : "border-border/70 bg-background/50 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {formatShortDurationPill(sec)}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Primary High-Weight CTA + Lightweight Independent Window Entry */}
          <div className="mt-4 flex flex-col items-center gap-2.5 sm:mt-6 sm:gap-3">
            <div className="flex w-full max-w-md flex-col items-center gap-2.5 sm:flex-row sm:justify-center">
              <Button
                type="button"
                size="lg"
                data-testid="pop-out-primary-btn"
                onClick={() => handlePopOut(false)}
                className="h-13 w-full gap-2.5 rounded-none px-7 font-mono text-sm font-semibold uppercase tracking-[0.18em] shadow-[0_0_32px_rgba(0,255,136,0.28)] sm:w-auto sm:min-w-[16rem]"
              >
                <PictureInPicture2 className="size-4" />
                {labels.popOutCta}
              </Button>
            </div>

            {!host.capabilities.isMobile ? (
              <button
                type="button"
                data-testid="open-independent-window-btn"
                onClick={() => handlePopOut(true)}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
              >
                <ExternalLink className="size-3.5" />
                <span>{labels.independentWindowCta}</span>
              </button>
            ) : null}

            {host.popupBlocked ? (
              <p role="alert" className="text-center text-xs text-destructive">
                {labels.popupBlockedHint}
              </p>
            ) : null}
          </div>

          {/* Subtle behavior options strip */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <label className="inline-flex cursor-pointer items-center gap-2 hover:text-foreground">
              <input
                type="checkbox"
                checked={autoStart}
                onChange={(event) => setAutoStart(event.target.checked)}
                className="size-3.5 accent-[#00FF88]"
              />
              <span>{labels.autoStartLabel}</span>
            </label>

            {host.state.mode === "countdown" ? (
              <>
                <label className="inline-flex cursor-pointer items-center gap-2 hover:text-foreground">
                  <input
                    type="checkbox"
                    checked={host.state.soundEnabled}
                    onChange={() => host.toggleSound({ trackControl: false })}
                    className="size-3.5 accent-[#00FF88]"
                  />
                  <span>{labels.soundLabel}</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 hover:text-foreground">
                  <input
                    type="checkbox"
                    checked={host.state.overtimeEnabled}
                    onChange={(event) => host.setOvertime(event.target.checked)}
                    className="size-3.5 accent-[#00FF88]"
                  />
                  <span>{labels.overtimeLabel}</span>
                </label>
              </>
            ) : null}
          </div>

          {/* Zero-Account Preset Link & Bookmark Shortcut (collapsible, clean) */}
          <details className="mt-4 border-t border-border/50 pt-3">
            <summary className="flex cursor-pointer list-none items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground">
              <span>{labels.presetToolsSummary}</span>
            </summary>
            <div className="mt-3 flex flex-col items-center gap-2.5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="copy-preset-link-btn"
                  onClick={handleCopyPresetLink}
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.16em]"
                >
                  {copiedPreset ? (
                    <>
                      <Check className="size-3.5 text-primary" />
                      {labels.copiedPresetLinkLabel}
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      {labels.copyPresetLinkCta}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="bookmark-shortcut-btn"
                  onClick={handleBookmarkShortcut}
                  className="h-9 gap-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.16em]"
                >
                  <Bookmark className="size-3.5" />
                  {labels.bookmarkShortcutCta}
                </Button>
              </div>
              {bookmarkNoted ? (
                <p className="max-w-lg text-center text-xs leading-5 text-primary">
                  {labels.bookmarkShortcutHint}
                </p>
              ) : null}
            </div>
          </details>
        </div>
      )}

      {/* Tier 1: Document Picture-in-Picture Portal (Zero iframes) */}
      {host.activeRenderMode === "doc_pip" && host.pipContainer
        ? createPortal(
            <FloatingTimerSurface
              state={host.state}
              snapshot={host.snapshot}
              labels={labels}
              variant="pip"
              onTogglePlayPause={host.togglePlayPause}
              onAddOneMinute={host.addOneMinute}
              onReset={host.reset}
              onToggleSound={() => host.toggleSound()}
              onCycleTheme={host.cycleTheme}
            />,
            host.pipContainer,
          )
        : null}

      {/* Tier 4: Mobile Fullscreen Focus View + Wake Lock + Optional Video PiP */}
      {host.activeRenderMode === "mobile_fullscreen" &&
      typeof document !== "undefined"
        ? createPortal(
            <FloatingTimerSurface
              state={host.state}
              snapshot={host.snapshot}
              labels={labels}
              variant="mobile-fullscreen"
              onTogglePlayPause={host.togglePlayPause}
              onAddOneMinute={host.addOneMinute}
              onReset={host.reset}
              onToggleSound={() => host.toggleSound()}
              onCycleTheme={host.cycleTheme}
              onClose={host.closeFloating}
              onEnterMobilePip={host.launchMobileVideoPip}
              showMobilePipButton={host.capabilities.supportsVideoPip}
              wakeLockActive={host.wakeLockActive}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
