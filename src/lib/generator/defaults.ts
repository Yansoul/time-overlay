import type {
  CanvasPreset,
  ExportProgressState,
  GeneratorFormat,
  GeneratorSettings,
  PlacementAnchor,
  ThemePreset,
} from "@/lib/generator/types";
import type { ClientDeviceType } from "@/lib/analytics/environment";
import {
  DEFAULT_GENERATOR_TEMPLATE_ID,
  getDefaultTemplateForPreset,
  getGeneratorTemplateById,
  isProTemplateId,
} from "@/lib/generator/templates";
import { PRO_MAX_DURATION_SECONDS, isProFormat, isProResolution } from "@/lib/pro/entitlements";

export const GENERATOR_DURATION_LIMIT_SECONDS = 300;

export const GENERATOR_MIN_DURATION_SECONDS = 3;

export const GENERATOR_SUPPORTED_FORMATS: readonly GeneratorFormat[] = [
  "mp4",
  "png-sequence",
  "webm",
  "webm-vp9-alpha",
  "mov-hevc-alpha",
  "gif",
];

export const GENERATOR_ALLOWED_FPS = [24, 30] as const;

/**
 * Pro unlocks 60 fps (spec 6.1). The free fallback list above stays untouched
 * so free normalize results remain byte-identical to the pre-Pro behavior.
 */
export const GENERATOR_PRO_ALLOWED_FPS = [24, 30, 60] as const;

export const GENERATOR_ALLOWED_AUDIO_VARIANTS = [
  "none",
  "tick",
  "beep",
  "tick-and-beep",
] as const;

export const GENERATOR_ALLOWED_FONT_WEIGHTS = [500, 600, 700] as const;

export const GENERATOR_ALLOWED_ANCHORS: readonly PlacementAnchor[] = [
  "top-left",
  "top-center",
  "top-right",
  "center-left",
  "center",
  "center-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

export const GENERATOR_CANVAS_PRESETS: readonly CanvasPreset[] = [
  { id: "landscape-720", label: "Landscape 1280x720", width: 1280, height: 720 },
  { id: "landscape-1080", label: "Landscape 1920x1080", width: 1920, height: 1080 },
  { id: "landscape-2160", label: "Landscape 3840x2160 (4K)", width: 3840, height: 2160 },
  { id: "portrait-720", label: "Portrait 720x1280", width: 720, height: 1280 },
  { id: "portrait-1080", label: "Portrait 1080x1920", width: 1080, height: 1920 },
  { id: "portrait-2160", label: "Portrait 2160x3840 (4K)", width: 2160, height: 3840 },
  { id: "square-1080", label: "Square 1080x1080", width: 1080, height: 1080 },
] as const;

export const GENERATOR_THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "cyber",
    label: "Cyber",
    description: "Sharp mono numerals with a restrained cyan glow.",
    textStyle: {
      fontFamily: "geist-mono",
      fontSize: 88,
      fontWeight: 700,
      letterSpacing: 0.08,
      textColor: "#F8FAFC",
      strokeWidth: 0,
      strokeColor: "#00D4FF",
      glowBlur: 16,
      glowColor: "rgba(0, 212, 255, 0.34)",
      shadowBlur: 10,
      shadowColor: "rgba(0, 0, 0, 0.38)",
      shadowOffsetX: 0,
      shadowOffsetY: 0,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Quiet sans numerals tuned for tutorials and screen recordings.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 80,
      fontWeight: 600,
      letterSpacing: 0.02,
      textColor: "#E2E8F0",
      strokeWidth: 2,
      strokeColor: "rgba(15, 23, 42, 0.72)",
      glowBlur: 0,
      glowColor: "rgba(0, 0, 0, 0)",
      shadowBlur: 12,
      shadowColor: "rgba(15, 23, 42, 0.28)",
      shadowOffsetX: 0,
      shadowOffsetY: 2,
    },
    placement: { anchor: "top-right", offsetX: -28, offsetY: 28 },
  },
  {
    id: "mono",
    label: "Mono",
    description: "Plain monospace numerals. No glow, no fuss.",
    textStyle: {
      fontFamily: "geist-mono",
      fontSize: 84,
      fontWeight: 700,
      letterSpacing: 0.06,
      textColor: "#F8FAFC",
      strokeWidth: 0,
      strokeColor: "#000000",
      glowBlur: 0,
      glowColor: "rgba(0,0,0,0)",
      shadowBlur: 8,
      shadowColor: "rgba(0, 0, 0, 0.32)",
      shadowOffsetX: 0,
      shadowOffsetY: 2,
    },
    placement: { anchor: "bottom-right", offsetX: -32, offsetY: -32 },
  },
  {
    id: "neon",
    label: "Neon",
    description: "Bright magenta glow for nightlife streams and party countdowns.",
    textStyle: {
      fontFamily: "geist-mono",
      fontSize: 92,
      fontWeight: 700,
      letterSpacing: 0.1,
      textColor: "#FFE2F3",
      strokeWidth: 0,
      strokeColor: "#FF00C8",
      glowBlur: 32,
      glowColor: "rgba(255, 0, 200, 0.85)",
      shadowBlur: 18,
      shadowColor: "rgba(255, 0, 200, 0.45)",
      shadowOffsetX: 0,
      shadowOffsetY: 0,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "glow",
    label: "Glow",
    description: "Soft warm glow for cinematic intros and lifestyle content.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 88,
      fontWeight: 600,
      letterSpacing: 0.02,
      textColor: "#FFF5E6",
      strokeWidth: 0,
      strokeColor: "rgba(255,255,255,0)",
      glowBlur: 28,
      glowColor: "rgba(255, 220, 170, 0.6)",
      shadowBlur: 14,
      shadowColor: "rgba(150, 90, 30, 0.35)",
      shadowOffsetX: 0,
      shadowOffsetY: 4,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "scanline",
    label: "Scanline",
    description: "CRT phosphor green with horizontal scanline overlay.",
    textStyle: {
      fontFamily: "geist-mono",
      fontSize: 90,
      fontWeight: 700,
      letterSpacing: 0.1,
      textColor: "#7CFFB2",
      strokeWidth: 0,
      strokeColor: "#000",
      glowBlur: 12,
      glowColor: "rgba(0, 255, 136, 0.6)",
      shadowBlur: 8,
      shadowColor: "rgba(0, 80, 40, 0.5)",
      shadowOffsetX: 0,
      shadowOffsetY: 1,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "classic",
    label: "Classic",
    description: "Bold broadcast numerals with a heavy stroke for noisy footage.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 96,
      fontWeight: 700,
      letterSpacing: 0.04,
      textColor: "#F8FAFC",
      strokeWidth: 6,
      strokeColor: "#091018",
      glowBlur: 0,
      glowColor: "rgba(0, 0, 0, 0)",
      shadowBlur: 18,
      shadowColor: "rgba(0, 0, 0, 0.4)",
      shadowOffsetX: 0,
      shadowOffsetY: 6,
    },
    placement: { anchor: "bottom-center", offsetX: 0, offsetY: -32 },
  },
  {
    id: "retro",
    label: "Retro 80s",
    description: "Yellow and magenta shadow split for a synthwave countdown.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 92,
      fontWeight: 700,
      letterSpacing: 0.06,
      textColor: "#FFD166",
      strokeWidth: 2,
      strokeColor: "#3C096C",
      glowBlur: 0,
      glowColor: "rgba(0,0,0,0)",
      shadowBlur: 0,
      shadowColor: "#FF1F8F",
      shadowOffsetX: 6,
      shadowOffsetY: 6,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "glass",
    label: "Glass",
    description: "Frosted glassmorphism pill behind clean numerals.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 84,
      fontWeight: 600,
      letterSpacing: 0.03,
      textColor: "#F8FAFC",
      strokeWidth: 0,
      strokeColor: "rgba(0,0,0,0)",
      glowBlur: 12,
      glowColor: "rgba(255,255,255,0.18)",
      shadowBlur: 16,
      shadowColor: "rgba(15, 23, 42, 0.5)",
      shadowOffsetX: 0,
      shadowOffsetY: 6,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
  },
  {
    id: "neumorphic",
    label: "Neumorphic",
    description: "Soft mono-tone numerals with paired light and shadow.",
    textStyle: {
      fontFamily: "geist-sans",
      fontSize: 82,
      fontWeight: 600,
      letterSpacing: 0.02,
      textColor: "#D9DEE6",
      strokeWidth: 0,
      strokeColor: "rgba(0,0,0,0)",
      glowBlur: 18,
      glowColor: "rgba(255, 255, 255, 0.18)",
      shadowBlur: 18,
      shadowColor: "rgba(8, 11, 17, 0.55)",
      shadowOffsetX: 6,
      shadowOffsetY: 6,
    },
    placement: { anchor: "center", offsetX: 0, offsetY: 0 },
    canvas: { backgroundMode: "solid", backgroundColor: "#1F2330" },
  },
] as const;

export const DEFAULT_GENERATOR_SETTINGS: GeneratorSettings = {
  timer: {
    durationSeconds: 30,
    displayFormat: "mm:ss",
  },
  canvas: {
    resolutionPresetId: "landscape-720",
    width: 1280,
    height: 720,
    backgroundMode: "transparent",
    backgroundColor: "#090B10",
    showSafeArea: true,
  },
  textStyle: {
    fontFamily: "geist-mono",
    fontSize: 88,
    fontWeight: 700,
    letterSpacing: 0.08,
    textColor: "#F8FAFC",
    strokeWidth: 0,
    strokeColor: "#00D4FF",
    glowBlur: 16,
    glowColor: "rgba(0, 212, 255, 0.34)",
    shadowBlur: 10,
    shadowColor: "rgba(0, 0, 0, 0.38)",
    shadowOffsetX: 0,
    shadowOffsetY: 0,
  },
  placement: {
    anchor: "center",
    offsetX: 0,
    offsetY: 0,
  },
  export: {
    format: "png-sequence",
    fps: 30,
    quality: "standard",
  },
  audio: {
    variant: "none",
  },
  themePresetId: "cyber",
  templateId: DEFAULT_GENERATOR_TEMPLATE_ID,
};

export const DEFAULT_EXPORT_PROGRESS_STATE: ExportProgressState = {
  stage: "idle",
  completedFrames: 0,
  totalFrames: 0,
  message: "",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getCanvasPresetById(
  presetId: GeneratorSettings["canvas"]["resolutionPresetId"],
) {
  return (
    GENERATOR_CANVAS_PRESETS.find((preset) => preset.id === presetId) ??
    GENERATOR_CANVAS_PRESETS[0]
  );
}

function getThemePresetById(themePresetId: GeneratorSettings["themePresetId"]) {
  return (
    GENERATOR_THEME_PRESETS.find((preset) => preset.id === themePresetId) ??
    GENERATOR_THEME_PRESETS[0]
  );
}

export type NormalizeGeneratorSettingsOptions = {
  /**
   * Pro raises the duration cap to PRO_MAX_DURATION_SECONDS and unlocks the
   * 60 fps entry, 4K canvases and single-file alpha video. Omitted/false keeps
   * the historical free-tier fallback.
   */
  isPro?: boolean;
};

/**
 * The free-tier equivalent of a Pro-only 4K preset: same orientation, 1080p.
 * Falls back to the first preset if the id is unknown.
 */
export function getFreeResolutionPresetId(
  presetId: GeneratorSettings["canvas"]["resolutionPresetId"],
): GeneratorSettings["canvas"]["resolutionPresetId"] {
  const preset = GENERATOR_CANVAS_PRESETS.find((item) => item.id === presetId);
  if (!preset || !isProResolution(preset.width, preset.height)) {
    return presetId;
  }

  const fallbackId = preset.height > preset.width ? "portrait-1080" : "landscape-1080";
  return (
    GENERATOR_CANVAS_PRESETS.find((item) => item.id === fallbackId)?.id ??
    DEFAULT_GENERATOR_SETTINGS.canvas.resolutionPresetId
  );
}

/**
 * The free-tier equivalent of a Pro-only alpha video format: a PNG sequence,
 * which still carries transparency and imports into every editor.
 */
export function getFreeExportFormat(
  format: GeneratorSettings["export"]["format"],
): GeneratorSettings["export"]["format"] {
  return isProFormat(format) ? "png-sequence" : format;
}

export type ProFallbackReason = "resolution" | "format";

/**
 * Which parts of a settings object a free session is not allowed to keep.
 * Callers check this before normalizeGeneratorSettings so the downgrade can be
 * shown to the user instead of happening silently.
 */
export function getProFallbackReasons(
  settings: GeneratorSettings,
): ProFallbackReason[] {
  const reasons: ProFallbackReason[] = [];
  const preset = getCanvasPresetById(settings.canvas.resolutionPresetId);
  if (isProResolution(preset.width, preset.height)) {
    reasons.push("resolution");
  }
  if (isProFormat(settings.export.format)) {
    reasons.push("format");
  }
  return reasons;
}

export function normalizeGeneratorSettings(
  settings: GeneratorSettings,
  options: NormalizeGeneratorSettingsOptions = {},
): GeneratorSettings {
  const isPro = options.isPro === true;
  const durationLimitSeconds = isPro
    ? PRO_MAX_DURATION_SECONDS
    : GENERATOR_DURATION_LIMIT_SECONDS;
  const allowedFpsList: readonly number[] = isPro
    ? GENERATOR_PRO_ALLOWED_FPS
    : GENERATOR_ALLOWED_FPS;
  // Free sessions fall back from Pro-only canvases and alpha video formats to
  // their free equivalents. This is the safety net behind the UI gates: a
  // settings object hydrated from an old localStorage or a shared URL still
  // exports something a free user is allowed to make.
  const requestedPreset = getCanvasPresetById(settings.canvas.resolutionPresetId);
  const canvasPreset = isPro
    ? requestedPreset
    : getCanvasPresetById(getFreeResolutionPresetId(requestedPreset.id));
  const themePreset = getThemePresetById(settings.themePresetId);
  const template = getGeneratorTemplateById(settings.templateId);
  const supportedFormat = GENERATOR_SUPPORTED_FORMATS.includes(settings.export.format)
    ? settings.export.format
    : DEFAULT_GENERATOR_SETTINGS.export.format;
  const allowedFormat = isPro ? supportedFormat : getFreeExportFormat(supportedFormat);
  const allowedFps = allowedFpsList.includes(settings.export.fps)
    ? settings.export.fps
    : DEFAULT_GENERATOR_SETTINGS.export.fps;
  const allowedFontWeight = GENERATOR_ALLOWED_FONT_WEIGHTS.includes(
    settings.textStyle.fontWeight as (typeof GENERATOR_ALLOWED_FONT_WEIGHTS)[number],
  )
    ? settings.textStyle.fontWeight
    : DEFAULT_GENERATOR_SETTINGS.textStyle.fontWeight;
  const allowedAnchor = GENERATOR_ALLOWED_ANCHORS.includes(settings.placement.anchor)
    ? settings.placement.anchor
    : DEFAULT_GENERATOR_SETTINGS.placement.anchor;

  return {
    ...settings,
    themePresetId: themePreset.id,
    templateId: template.id,
    timer: {
      ...settings.timer,
      durationSeconds: clamp(
        Math.round(settings.timer.durationSeconds),
        GENERATOR_MIN_DURATION_SECONDS,
        durationLimitSeconds,
      ),
    },
    canvas: {
      ...settings.canvas,
      resolutionPresetId: canvasPreset.id,
      width: canvasPreset.width,
      height: canvasPreset.height,
    },
    textStyle: {
      ...settings.textStyle,
      fontSize: clamp(settings.textStyle.fontSize, 36, 180),
      fontWeight: allowedFontWeight,
      letterSpacing: clamp(settings.textStyle.letterSpacing, -0.02, 0.2),
      strokeWidth: clamp(settings.textStyle.strokeWidth, 0, 12),
      glowBlur: clamp(settings.textStyle.glowBlur, 0, 40),
      shadowBlur: clamp(settings.textStyle.shadowBlur, 0, 36),
      shadowOffsetX: clamp(settings.textStyle.shadowOffsetX, -24, 24),
      shadowOffsetY: clamp(settings.textStyle.shadowOffsetY, -24, 24),
    },
    placement: {
      ...settings.placement,
      anchor: allowedAnchor,
      offsetX: clamp(settings.placement.offsetX, -240, 240),
      offsetY: clamp(settings.placement.offsetY, -240, 240),
    },
    export: {
      ...settings.export,
      format: allowedFormat,
      fps: allowedFps,
    },
    audio: {
      ...settings.audio,
      variant: GENERATOR_ALLOWED_AUDIO_VARIANTS.includes(
        settings.audio.variant as (typeof GENERATOR_ALLOWED_AUDIO_VARIANTS)[number],
      )
        ? settings.audio.variant
        : DEFAULT_GENERATOR_SETTINGS.audio.variant,
    },
  };
}

/**
 * Pick the export format a fresh session starts with. Phones that can encode
 * H.264 jump straight to MP4 (the only format their editors accept); desktop
 * and tablets keep the historical png-sequence default. A manual format pick
 * always wins.
 */
export function resolveDefaultExportFormat({
  deviceType,
  supportsMp4,
  hasUserSelectedFormat = false,
}: {
  deviceType: ClientDeviceType;
  supportsMp4: boolean | null | undefined;
  hasUserSelectedFormat?: boolean;
}): GeneratorFormat {
  if (
    deviceType === "mobile" &&
    supportsMp4 === true &&
    !hasUserSelectedFormat
  ) {
    return "mp4";
  }

  return DEFAULT_GENERATOR_SETTINGS.export.format;
}

type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

export function createGeneratorSettings(
  overrides: DeepPartial<GeneratorSettings> = {},
  options: NormalizeGeneratorSettingsOptions = {},
): GeneratorSettings {
  const hasExplicitTemplate = overrides.templateId !== undefined;
  const hasExplicitTheme = overrides.themePresetId !== undefined;
  const template = hasExplicitTemplate
    ? getGeneratorTemplateById(overrides.templateId)
    : hasExplicitTheme
      ? getDefaultTemplateForPreset(overrides.themePresetId ?? "")
      : getGeneratorTemplateById(DEFAULT_GENERATOR_TEMPLATE_ID);
  const templateSettings =
    hasExplicitTheme && !hasExplicitTemplate ? {} : template.settings;
  const themePreset = getThemePresetById(
    overrides.themePresetId ??
      template.themePresetId ??
      DEFAULT_GENERATOR_SETTINGS.themePresetId,
  );
  const canvasPreset = getCanvasPresetById(
    overrides.canvas?.resolutionPresetId ??
      templateSettings.canvas?.resolutionPresetId ??
      DEFAULT_GENERATOR_SETTINGS.canvas.resolutionPresetId,
  );

  return normalizeGeneratorSettings({
    ...DEFAULT_GENERATOR_SETTINGS,
    ...overrides,
    timer: {
      ...DEFAULT_GENERATOR_SETTINGS.timer,
      ...templateSettings.timer,
      ...overrides.timer,
    },
    canvas: {
      ...DEFAULT_GENERATOR_SETTINGS.canvas,
      ...themePreset.canvas,
      ...templateSettings.canvas,
      ...overrides.canvas,
      resolutionPresetId: canvasPreset.id,
      width: canvasPreset.width,
      height: canvasPreset.height,
    },
    textStyle: {
      ...DEFAULT_GENERATOR_SETTINGS.textStyle,
      ...themePreset.textStyle,
      ...templateSettings.textStyle,
      ...overrides.textStyle,
    },
    placement: {
      ...DEFAULT_GENERATOR_SETTINGS.placement,
      ...themePreset.placement,
      ...templateSettings.placement,
      ...overrides.placement,
    },
    export: {
      ...DEFAULT_GENERATOR_SETTINGS.export,
      ...overrides.export,
    },
    audio: {
      ...DEFAULT_GENERATOR_SETTINGS.audio,
      ...templateSettings.audio,
      ...overrides.audio,
    },
    themePresetId: themePreset.id,
    templateId: template.id,
  }, options);
}

export function applyGeneratorTemplate(
  current: GeneratorSettings,
  templateId: GeneratorSettings["templateId"],
  options: NormalizeGeneratorSettingsOptions = {},
): GeneratorSettings {
  const template = getGeneratorTemplateById(templateId);
  const templateSettings = createGeneratorSettings(
    { templateId: template.id },
    options,
  );

  return normalizeGeneratorSettings({
    ...current,
    timer: {
      ...templateSettings.timer,
      durationSeconds: current.timer.durationSeconds,
      ...(current.timer.direction ? { direction: current.timer.direction } : {}),
    },
    canvas: {
      ...templateSettings.canvas,
      showSafeArea: current.canvas.showSafeArea,
    },
    textStyle: {
      ...templateSettings.textStyle,
      customFontFamily: current.textStyle.customFontFamily,
    },
    placement: templateSettings.placement,
    export: current.export,
    audio: template.settings.audio ? templateSettings.audio : current.audio,
    themePresetId: templateSettings.themePresetId,
    templateId: template.id,
  }, options);
}

export type ProExportBlockReason = "template" | null;

/**
 * Free users can select and preview Pro templates; only the export click is
 * gated (spec 6.1). Returns null for Pro users and every original template.
 */
export function getProExportBlockReason(
  templateId: GeneratorSettings["templateId"],
  isPro: boolean,
): ProExportBlockReason {
  if (isPro) {
    return null;
  }
  return isProTemplateId(templateId) ? "template" : null;
}

export type ProFeatureUsage = {
  feature: "duration" | "fps60" | "template" | "resolution" | "format";
  value: string | number;
};

/**
 * Pro features actually in use by the current settings, reported once per
 * pro export_started (spec 6.3).
 */
export function getProFeatureUsage(
  settings: GeneratorSettings,
): ProFeatureUsage[] {
  const usage: ProFeatureUsage[] = [];
  if (settings.timer.durationSeconds > GENERATOR_DURATION_LIMIT_SECONDS) {
    usage.push({
      feature: "duration",
      value: settings.timer.durationSeconds,
    });
  }
  if (settings.export.fps === 60) {
    usage.push({ feature: "fps60", value: 60 });
  }
  if (isProTemplateId(settings.templateId)) {
    usage.push({ feature: "template", value: settings.templateId });
  }
  if (isProResolution(settings.canvas.width, settings.canvas.height)) {
    usage.push({ feature: "resolution", value: settings.canvas.resolutionPresetId });
  }
  if (isProFormat(settings.export.format)) {
    usage.push({ feature: "format", value: settings.export.format });
  }
  return usage;
}
