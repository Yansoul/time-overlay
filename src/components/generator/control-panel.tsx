import { Upload, X } from "lucide-react";
import { useId, useRef } from "react";

import { ColorPicker } from "@/components/generator/color-picker";
import type {
  AudioCueVariant,
  BackgroundMode,
  CanvasPreset,
  FontFamilyPreset,
  GeneratorSettings,
  PlacementAnchor,
  ResolutionPresetId,
  TimerDirection,
  TimerDisplayFormat,
} from "@/lib/generator/types";
import type { RootPageContent } from "@/content/root/types";
import {
  GENERATOR_DURATION_LIMIT_SECONDS,
  GENERATOR_MIN_DURATION_SECONDS,
} from "@/lib/generator/defaults";
import {
  sanitizeDurationDraft,
  stepDurationDraft,
} from "@/lib/generator/duration-input";
import { isProResolution } from "@/lib/pro/entitlements";

export type DurationCommitSource = "blur" | "enter";

type ControlPanelProps = {
  settings: GeneratorSettings;
  canvasPresets: readonly CanvasPreset[];
  ui: RootPageContent["generatorUi"]["controlPanel"];
  // Pro raises the input cap to 3600; free sessions keep the historical 300.
  maxDurationSeconds?: number;
  // Shown under the duration input after a free request is clamped (spec 6.1).
  durationLimitNotice?: string | null;
  // Label for the inline upgrade CTA shown next to durationLimitNotice.
  durationUpsellCtaLabel?: string | null;
  // Shown under the duration input after a request below the minimum was
  // raised to it on commit.
  durationMinNotice?: string | null;
  // Raw text in the duration field. While the user edits, this is their draft
  // (it may be empty or out of range); otherwise the committed duration.
  durationInputValue: string;
  // Pro badge shown on resolution presets that need Pro (4K).
  proBadgeLabel?: string;
  uploadedFontName: string | null;
  // Receives every edit as raw digits. Nothing is validated or clamped here.
  onDurationDraftChange: (text: string) => void;
  onDirectionChange?: (direction: TimerDirection) => void;
  showDirectionToggle?: boolean;
  // Fires when the user finishes editing the duration (blur or Enter); the
  // draft is validated, clamped and applied only then.
  onDurationCommit: (source: DurationCommitSource) => void;
  // Opens the Pro paywall with the "duration" trigger when the notice shows.
  onUnlockPro?: () => void;
  onDisplayFormatChange: (displayFormat: TimerDisplayFormat) => void;
  onResolutionPresetChange: (resolutionPresetId: ResolutionPresetId) => void;
  onBackgroundModeChange: (backgroundMode: BackgroundMode) => void;
  onFontFamilyChange: (fontFamily: FontFamilyPreset) => void;
  onAnchorChange: (anchor: PlacementAnchor) => void;
  onTextColorChange: (textColor: string) => void;
  onUploadFont: (file: File) => void;
  onClearUploadedFont: () => void;
  onAudioVariantChange: (variant: AudioCueVariant) => void;
};

const fieldClassName =
  "mt-2 h-10 w-full rounded-none border border-border/80 bg-background/65 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-tertiary";

export function ControlPanel({
  settings,
  canvasPresets,
  ui,
  maxDurationSeconds = GENERATOR_DURATION_LIMIT_SECONDS,
  durationLimitNotice = null,
  durationUpsellCtaLabel = null,
  durationMinNotice = null,
  durationInputValue,
  proBadgeLabel = "Pro",
  uploadedFontName,
  onDurationDraftChange,
  onDirectionChange,
  showDirectionToggle = false,
  onDurationCommit,
  onUnlockPro,
  onDisplayFormatChange,
  onResolutionPresetChange,
  onBackgroundModeChange,
  onFontFamilyChange,
  onAnchorChange,
  onTextColorChange,
  onUploadFont,
  onClearUploadedFont,
  onAudioVariantChange,
}: ControlPanelProps) {
  const fontInputRef = useRef<HTMLInputElement | null>(null);
  const durationMinNoticeId = useId();

  const handleUploadClick = () => {
    fontInputRef.current?.click();
  };

  const handleFontInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFont(file);
    }
    event.target.value = "";
  };

  const durationMax = maxDurationSeconds;

  return (
    <section className="cyber-panel cyber-chamfer overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        <span>{ui.title}</span>
        <span className="text-primary">{ui.subtitle}</span>
      </div>

      <div className="space-y-6 px-5 py-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-tertiary">
            {ui.timerSetupTitle}
          </p>
          {showDirectionToggle && onDirectionChange ? (
            <div className="mt-3">
              <span className="block text-sm font-medium text-foreground">
                Timer direction
              </span>
              <div
                role="group"
                aria-label="Timer direction"
                className="mt-2 grid grid-cols-2 gap-1.5"
              >
                {(
                  [
                    ["countup", "Stopwatch (Up)"],
                    ["countdown", "Countdown"],
                  ] as const
                ).map(([dir, label]) => {
                  const active = (settings.timer.direction ?? "countdown") === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      aria-pressed={active}
                      data-testid={`direction-toggle-${dir}`}
                      onClick={() => onDirectionChange(dir)}
                      className={`h-9 border px-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? "border-primary/75 bg-primary/15 text-primary"
                          : "border-border/80 bg-background/65 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.durationLabel}
            {/* A text field with a numeric keypad instead of type="number":
                number inputs report "" for partial values, change on scroll
                and differ across browsers, which made mid-edit states
                impossible to keep. */}
            <input
              className={fieldClassName}
              data-testid="duration-input"
              onChange={(event) => {
                const text = sanitizeDurationDraft(event.target.value);
                if (text !== null) onDurationDraftChange(text);
              }}
              onBlur={() => onDurationCommit("blur")}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  onDurationCommit("enter");
                  return;
                }
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  onDurationDraftChange(
                    stepDurationDraft(
                      durationInputValue,
                      settings.timer.durationSeconds,
                      event.key === "ArrowUp" ? 1 : -1,
                      {
                        minSeconds: GENERATOR_MIN_DURATION_SECONDS,
                        maxSeconds: durationMax,
                      },
                    ),
                  );
                }
              }}
              value={durationInputValue}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              enterKeyHint="done"
              autoComplete="off"
              aria-describedby={
                durationMinNotice ? durationMinNoticeId : undefined
              }
            />
          </label>
          <p
            id={durationMinNoticeId}
            className={
              durationMinNotice ? "mt-2 text-[12px] leading-5 text-secondary" : "sr-only"
            }
            data-testid="duration-min-notice"
            role="status"
            aria-live="polite"
          >
            {durationMinNotice}
          </p>
          {durationLimitNotice ? (
            <p
              className="mt-2 text-[12px] leading-5 text-secondary"
              role="status"
            >
              {durationLimitNotice}{" "}
              {onUnlockPro && durationUpsellCtaLabel ? (
                <button
                  type="button"
                  onClick={onUnlockPro}
                  className="font-medium text-foreground underline underline-offset-2 transition-colors hover:text-tertiary"
                >
                  {durationUpsellCtaLabel}
                </button>
              ) : null}
            </p>
          ) : null}
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.displayFormatLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onDisplayFormatChange(event.target.value as TimerDisplayFormat)
              }
              value={settings.timer.displayFormat}
            >
              <option value="ss">{ui.displayFormatOptions.ss}</option>
              <option value="mm:ss">{ui.displayFormatOptions["mm:ss"]}</option>
              <option value="hh:mm:ss">{ui.displayFormatOptions["hh:mm:ss"]}</option>
            </select>
          </label>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-tertiary">
            {ui.canvasTitle}
          </p>
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.resolutionPresetLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onResolutionPresetChange(event.target.value as ResolutionPresetId)
              }
              value={settings.canvas.resolutionPresetId}
            >
              {canvasPresets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {ui.resolutionPresetOptions[preset.id]}
                  {isProResolution(preset.width, preset.height)
                    ? ` (${proBadgeLabel})`
                    : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.backgroundModeLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onBackgroundModeChange(event.target.value as BackgroundMode)
              }
              value={settings.canvas.backgroundMode}
            >
              <option value="transparent">{ui.transparentOptionLabel}</option>
              <option value="solid">{ui.solidOptionLabel}</option>
            </select>
          </label>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-tertiary">
            {ui.audioTitle}
          </p>
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.audioVariantLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onAudioVariantChange(event.target.value as AudioCueVariant)
              }
              value={settings.audio.variant}
            >
              <option value="none">{ui.audioVariantOptions.none}</option>
              <option value="tick">{ui.audioVariantOptions.tick}</option>
              <option value="beep">{ui.audioVariantOptions.beep}</option>
              <option value="tick-and-beep">
                {ui.audioVariantOptions["tick-and-beep"]}
              </option>
            </select>
          </label>
          <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
            {ui.audioNote}
          </p>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-tertiary">
            {ui.styleTitle}
          </p>
          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.fontFamilyLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onFontFamilyChange(event.target.value as FontFamilyPreset)
              }
              value={settings.textStyle.fontFamily}
              disabled={Boolean(uploadedFontName)}
            >
              <option value="geist-mono">{ui.fontFamilyOptions["geist-mono"]}</option>
              <option value="geist-sans">{ui.fontFamilyOptions["geist-sans"]}</option>
            </select>
          </label>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleUploadClick}
              className="inline-flex h-9 items-center gap-2 rounded-none border border-border/80 bg-background/65 px-3 text-xs font-mono uppercase tracking-[0.22em] text-foreground transition-colors hover:border-tertiary disabled:opacity-60"
            >
              <Upload className="size-3.5" />
              Upload font
            </button>
            {uploadedFontName ? (
              <button
                type="button"
                onClick={onClearUploadedFont}
                aria-label="Clear uploaded font"
                className="inline-flex h-9 items-center gap-2 rounded-none border border-border/80 bg-background/65 px-3 text-xs font-mono uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" />
                {uploadedFontName.replace(/^user-/, "").slice(0, 14)}
              </button>
            ) : null}
            <input
              ref={fontInputRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              onChange={handleFontInputChange}
              className="hidden"
            />
          </div>

          <div className="mt-4">
            <ColorPicker
              label="Text color"
              value={settings.textStyle.textColor}
              onChange={onTextColorChange}
            />
          </div>

          <label className="mt-4 block text-sm font-medium text-foreground">
            {ui.anchorLabel}
            <select
              className={fieldClassName}
              onChange={(event) =>
                onAnchorChange(event.target.value as PlacementAnchor)
              }
              value={settings.placement.anchor}
            >
              <option value="top-left">{ui.anchorOptions["top-left"]}</option>
              <option value="top-center">{ui.anchorOptions["top-center"]}</option>
              <option value="top-right">{ui.anchorOptions["top-right"]}</option>
              <option value="center-left">{ui.anchorOptions["center-left"]}</option>
              <option value="center">{ui.anchorOptions.center}</option>
              <option value="center-right">{ui.anchorOptions["center-right"]}</option>
              <option value="bottom-left">{ui.anchorOptions["bottom-left"]}</option>
              <option value="bottom-center">{ui.anchorOptions["bottom-center"]}</option>
              <option value="bottom-right">{ui.anchorOptions["bottom-right"]}</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
