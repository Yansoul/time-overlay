import {
  createRenderFrameState,
  measureRenderTextBox,
  renderStyledFrame,
} from "@/lib/generator/render-frame";
import {
  formatCountdownTime,
  getTimerDisplaySeconds,
} from "@/lib/generator/time";
import type { GeneratorSettings, TemplateId } from "@/lib/generator/types";

export type DrawExportFrameOptions = {
  context: OffscreenCanvasRenderingContext2D;
  settings: GeneratorSettings;
  frameIndex: number;
  fps: number;
};

/**
 * Templates whose canvas output changes continuously within a single displayed
 * second (e.g., animated progress rings, blinking colons, frame counters).
 * Audited across all 60 templates in `templates.ts` and `template-decorators.ts`:
 * every current template renders purely from whole-second display text. Register
 * any future sub-second animated template here so frame-byte caching skips it.
 */
export const SUBSECOND_ANIMATED_TEMPLATE_IDS: ReadonlySet<TemplateId> =
  new Set();

export function getExportFrameDisplayText(
  settings: GeneratorSettings,
  frameIndex: number,
  fps: number,
): string {
  const elapsedSeconds = frameIndex / fps;
  return formatCountdownTime(
    getTimerDisplaySeconds(
      settings.timer.durationSeconds,
      elapsedSeconds,
      settings.timer.direction,
    ),
    settings.timer.displayFormat,
  );
}

/**
 * Cache key for reusing encoded PNG bytes across identical frames within the
 * same export job (`settings` is constant for the entire run). Returns `null`
 * whenever a frame cannot be proven pixel-identical to other frames with the
 * same key, forcing full per-frame rendering and encoding.
 */
export function getExportFrameCacheKey(
  settings: GeneratorSettings,
  frameIndex: number,
  fps: number,
): string | null {
  if (
    !Number.isFinite(fps) ||
    fps <= 0 ||
    !Number.isFinite(frameIndex) ||
    frameIndex < 0
  ) {
    return null;
  }
  if (SUBSECOND_ANIMATED_TEMPLATE_IDS.has(settings.templateId)) {
    return null;
  }
  return getExportFrameDisplayText(settings, frameIndex, fps);
}

/**
 * Shared by every export format so sampling and the real run render the exact
 * same pixels for a given global frame index.
 */
export function drawExportFrame({
  context,
  settings,
  frameIndex,
  fps,
}: DrawExportFrameOptions) {
  const elapsedSeconds = frameIndex / fps;
  const displayText = getExportFrameDisplayText(settings, frameIndex, fps);
  const textBox = measureRenderTextBox(context, displayText, {
    fontFamily: settings.textStyle.fontFamily,
    customFontFamily: settings.textStyle.customFontFamily,
    fontSize: settings.textStyle.fontSize,
    fontWeight: settings.textStyle.fontWeight,
    letterSpacing: settings.textStyle.letterSpacing,
    textColor: settings.textStyle.textColor,
    strokeWidth: settings.textStyle.strokeWidth,
    strokeColor: settings.textStyle.strokeColor,
    glowBlur: settings.textStyle.glowBlur,
    glowColor: settings.textStyle.glowColor,
    shadowBlur: settings.textStyle.shadowBlur,
    shadowColor: settings.textStyle.shadowColor,
    shadowOffsetX: settings.textStyle.shadowOffsetX,
    shadowOffsetY: settings.textStyle.shadowOffsetY,
  });
  const frameState = createRenderFrameState({
    settings,
    elapsedSeconds,
    textBox,
    safeAreaInset: 32,
  });

  renderStyledFrame(
    context,
    frameState,
    settings.themePresetId,
    settings.templateId,
  );
}
