"use client";

import Link from "next/link";
import {
  Fragment,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Grid,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

import {
  LiveLinkFeedbackCard,
  newFeedbackCard,
  type FeedbackCardState,
} from "@/components/generator/live-link-feedback";
import { QuickPopOutButton } from "@/components/popup-timer/quick-pop-out-button";
import { Button } from "@/components/ui/button";
import { getLiveLinkCopy } from "@/content/live-link";
import type { StreamToolUiLabels } from "@/content/stream-tools/types";
import { trackEvent } from "@/lib/analytics/events";
import {
  applyGeneratorTemplate,
  createGeneratorSettings,
  normalizeGeneratorSettings,
} from "@/lib/generator/defaults";
import { ensurePreviewFontsLoaded } from "@/lib/generator/export/font-assets";
import {
  advancePreviewPlayback,
  clampPreviewElapsedSeconds,
  syncCanvasElementSize,
} from "@/lib/generator/preview-runtime";
import {
  createRenderFrameState,
  measureRenderTextBox,
  renderStyledFrame,
  resolveCanvasFontFamily,
} from "@/lib/generator/render-frame";
import {
  getGeneratorTemplateById,
  isProTemplateId,
} from "@/lib/generator/templates";
import {
  formatCountdownTime,
  getRemainingDurationSeconds,
} from "@/lib/generator/time";
import type {
  BackgroundMode,
  GeneratorSettings,
  ResolutionPresetId,
  TemplateId,
} from "@/lib/generator/types";
import { buildLocalizedPath, type EnabledLocale } from "@/lib/i18n";
import type { LiveFeedbackContext } from "@/lib/live/live-feedback";
import { shouldAskLiveFeedback } from "@/lib/live/live-feedback-client";
import { getLiveLinkId } from "@/lib/live/live-link-id";
import {
  buildLiveTimerUrl,
  LIVE_TIMER_MAX_SECONDS,
  liveConfigFromGeneratorSettings,
  liveDurationSeconds,
  type LiveTimerEndBehavior,
  type LiveTimerMode,
} from "@/lib/live/live-timer-config";
import { usePro } from "@/lib/pro/client";
import { siteConfig } from "@/lib/site";

const QUICK_DURATION_PRESETS = [
  { label: "2m", seconds: 120 },
  { label: "5m", seconds: 300 },
  { label: "10m", seconds: 600 },
  { label: "15m", seconds: 900 },
  { label: "30m", seconds: 1800 },
] as const;

const STREAM_TEMPLATE_IDS: readonly TemplateId[] = [
  "obs-starting-soon",
  "obs-break-timer",
  "twitch-neon",
  "center-mono",
  "clean-corner",
  "vertical-stream",
] as const;

const STREAM_RESOLUTIONS: readonly {
  id: ResolutionPresetId;
  label: string;
}[] = [
  { id: "landscape-1080", label: "1920x1080 (16:9)" },
  { id: "landscape-720", label: "1280x720 (16:9)" },
  { id: "portrait-1080", label: "1080x1920 (9:16)" },
] as const;

const DIGIT_COLOR_SWATCHES = [
  "#FFFFFF",
  "#00FF88",
  "#00D4FF",
  "#FFB83E",
  "#FF5C8A",
] as const;

const CHECKERBOARD_STYLE = {
  backgroundImage:
    "repeating-conic-gradient(rgba(255,255,255,0.07) 0% 25%, rgba(12,14,20,0.92) 0% 50%)",
  backgroundSize: "24px 24px",
};

const QUESTION_DELAY_MS = 400;

const labelClassName =
  "font-mono text-[10px] uppercase tracking-[0.26em] text-muted-foreground";

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-none border border-border/80 bg-background/70 px-3 text-sm text-foreground outline-none transition-colors focus:border-tertiary";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateTimeLocal(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultUntilValue(): string {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setSeconds(0, 0);
  date.setMinutes(Math.floor(date.getMinutes() / 5) * 5 + 5);
  return formatDateTimeLocal(date);
}

function parseInputNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

type StreamLook = {
  templateId: TemplateId;
  resolutionPresetId: ResolutionPresetId;
};

/** Sizes a link to this page may ask for. Any other value is ignored. */
const REQUESTABLE_SIZES: readonly ResolutionPresetId[] = ["portrait-1080"];
const STORED_LOOK_KEY = "time-overlay:stream-timer-look";

function readRequestedSize(): ResolutionPresetId | undefined {
  const requested = new URLSearchParams(window.location.search).get("size");
  return REQUESTABLE_SIZES.find((size) => size === requested);
}

/**
 * True when this very address was reloaded. The entry describes the document, so
 * it also says "reload" after another page was reloaded and a link led here.
 */
function isReloadOfThisPage(): boolean {
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  const [loadedAddress] = (navigation?.name ?? "").split("#");
  const [currentAddress] = window.location.href.split("#");
  return navigation?.type === "reload" && loadedAddress === currentAddress;
}

function readStoredLook(): StreamLook | null {
  try {
    const stored = JSON.parse(
      window.sessionStorage.getItem(STORED_LOOK_KEY) ?? "null",
    ) as Partial<StreamLook> | null;
    const templateId = STREAM_TEMPLATE_IDS.find(
      (id) => id === stored?.templateId,
    );
    const resolution = STREAM_RESOLUTIONS.find(
      (preset) => preset.id === stored?.resolutionPresetId,
    );
    return templateId && resolution
      ? { templateId, resolutionPresetId: resolution.id }
      : null;
  } catch {
    return null;
  }
}

function storeLook(look: StreamLook): void {
  try {
    window.sessionStorage.setItem(STORED_LOOK_KEY, JSON.stringify(look));
  } catch {
    // Without storage a reload opens the size in the address again.
  }
}

function clearStoredLook(): void {
  try {
    window.sessionStorage.removeItem(STORED_LOOK_KEY);
  } catch {
    // Nothing was stored.
  }
}

function applyStreamLook(
  current: GeneratorSettings,
  { templateId, resolutionPresetId }: StreamLook,
): GeneratorSettings {
  const next =
    templateId === current.templateId
      ? current
      : applyGeneratorTemplate(current, templateId);
  return normalizeGeneratorSettings({
    ...next,
    canvas: {
      ...next.canvas,
      backgroundMode: current.canvas.backgroundMode,
      resolutionPresetId,
    },
  });
}

type StreamLiveTimerToolProps = {
  locale: EnabledLocale;
  pagePath: string;
  defaultTemplateId: TemplateId;
  labels: StreamToolUiLabels;
};

export function StreamLiveTimerTool({
  locale,
  pagePath,
  defaultTemplateId,
  labels,
}: StreamLiveTimerToolProps) {
  const { status: proStatus } = usePro();
  const isPro = proStatus === "pro";
  const feedbackCopy = getLiveLinkCopy(locale);

  const [settings, setSettings] = useState<GeneratorSettings>(() =>
    createGeneratorSettings({
      templateId: defaultTemplateId,
      timer: { durationSeconds: 300, displayFormat: "mm:ss" },
      canvas: { backgroundMode: "transparent" },
    }),
  );
  const [mode, setMode] = useState<LiveTimerMode>("countdown");
  const [minutesInput, setMinutesInput] = useState("5");
  const [secondsInput, setSecondsInput] = useState("0");
  const [untilValue, setUntilValue] = useState("");
  const [endBehavior, setEndBehavior] = useState<LiveTimerEndBehavior>("hold");
  const [message, setMessage] = useState(labels.messagePlaceholder);
  const [showGrid, setShowGrid] = useState(true);

  const [origin, setOrigin] = useState<string>(siteConfig.url);
  const [linkId, setLinkId] = useState<string | null>(null);
  const [timeZone, setTimeZone] = useState("UTC");
  const [nowEpochMs, setNowEpochMs] = useState<number | null>(null);

  const [copied, setCopied] = useState(false);
  const [copyFallback, setCopyFallback] = useState(false);
  const [card, setCard] = useState<FeedbackCardState | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const linkInputRef = useRef<HTMLInputElement | null>(null);
  const copyResetRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);
  const cardActiveRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const lookChangedRef = useRef(false);
  const keepSizeRef = useRef(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Hydrate browser-only state after mount so SSR and initial client HTML stay identical.
    setOrigin(window.location.origin);
    setLinkId(getLiveLinkId());
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    setUntilValue(defaultUntilValue());
    setNowEpochMs(Date.now());
  }, []);

  useEffect(
    () => () => {
      if (copyResetRef.current !== null) {
        window.clearTimeout(copyResetRef.current);
      }
      if (cardTimerRef.current !== null) {
        window.clearTimeout(cardTimerRef.current);
      }
    },
    [],
  );

  // `?size=portrait-1080` lets a guide open the tool in portrait. Other styles
  // then keep that size until the user changes it. On a reload, a style or size
  // the user picked wins over the address.
  useEffect(() => {
    const requested = readRequestedSize();
    if (!requested) {
      return;
    }
    keepSizeRef.current = true;
    if (!isReloadOfThisPage()) {
      // A full page change skips the cleanup below and leaves an old choice.
      clearStoredLook();
    }
    const choice = readStoredLook();
    setSettings((current) =>
      applyStreamLook(
        current,
        choice ?? {
          templateId: current.templateId,
          resolutionPresetId: requested,
        },
      ),
    );
    return clearStoredLook;
  }, []);

  useEffect(() => {
    if (lookChangedRef.current && readRequestedSize()) {
      storeLook({
        templateId: settings.templateId,
        resolutionPresetId: settings.canvas.resolutionPresetId,
      });
    }
  }, [settings.canvas.resolutionPresetId, settings.templateId]);

  const minutes = parseInputNumber(minutesInput);
  const seconds = parseInputNumber(secondsInput);
  const durationSeconds = minutes * 60 + seconds;
  const durationInvalid =
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds) ||
    seconds < 0 ||
    seconds > 59 ||
    durationSeconds < 1 ||
    durationSeconds > LIVE_TIMER_MAX_SECONDS;

  const untilMs = untilValue ? new Date(untilValue).getTime() : Number.NaN;
  const referenceNow = nowEpochMs ?? 0;
  const untilPast =
    mode === "until" &&
    nowEpochMs !== null &&
    (!Number.isFinite(untilMs) || untilMs <= referenceNow);
  const untilTooFar =
    mode === "until" &&
    nowEpochMs !== null &&
    Number.isFinite(untilMs) &&
    untilMs > referenceNow + 99 * 60 * 60 * 1000;
  const untilInvalid = mode === "until" && (untilPast || untilTooFar);

  const disabled = (mode === "countdown" && durationInvalid) || untilInvalid;

  const previewDurationSeconds = useMemo(() => {
    if (mode === "countup") {
      return 3600;
    }
    if (mode === "until" && Number.isFinite(untilMs) && nowEpochMs !== null) {
      return Math.max(1, Math.min(LIVE_TIMER_MAX_SECONDS, Math.round((untilMs - nowEpochMs) / 1000)));
    }
    return Math.max(1, Math.min(LIVE_TIMER_MAX_SECONDS, durationSeconds || 300));
  }, [durationSeconds, mode, nowEpochMs, untilMs]);

  const effectiveDisplayFormat = useMemo(
    () => (previewDurationSeconds >= 3600 ? "hh:mm:ss" : "mm:ss"),
    [previewDurationSeconds],
  );

  const effectiveSettings = useMemo<GeneratorSettings>(
    () => ({
      ...settings,
      timer: {
        ...settings.timer,
        durationSeconds: previewDurationSeconds,
        displayFormat: effectiveDisplayFormat,
      },
    }),
    [effectiveDisplayFormat, previewDurationSeconds, settings],
  );

  const liveLink = useMemo(
    () =>
      buildLiveTimerUrl(
        origin,
        liveConfigFromGeneratorSettings(effectiveSettings, {
          mode,
          durationSeconds: Math.max(1, durationSeconds || 300),
          untilEpochMs:
            mode === "until" && Number.isFinite(untilMs) ? untilMs : null,
          endBehavior,
          message,
          licenseToken: null,
        }),
        linkId,
      ),
    [
      durationSeconds,
      effectiveSettings,
      endBehavior,
      linkId,
      message,
      mode,
      origin,
      untilMs,
    ],
  );

  const displayText = useMemo(() => {
    if (mode === "countup") {
      return formatCountdownTime(Math.floor(elapsedSeconds), effectiveDisplayFormat);
    }
    return formatCountdownTime(
      getRemainingDurationSeconds(previewDurationSeconds, elapsedSeconds),
      effectiveDisplayFormat,
    );
  }, [effectiveDisplayFormat, elapsedSeconds, mode, previewDurationSeconds]);

  useEffect(() => {
    setElapsedSeconds((current) =>
      clampPreviewElapsedSeconds(current, previewDurationSeconds),
    );
  }, [previewDurationSeconds]);

  const stepPreview = useEffectEvent(function tick(timestamp: number) {
    const nextState = advancePreviewPlayback({
      timestamp,
      previousElapsedSeconds: elapsedSeconds,
      durationSeconds: previewDurationSeconds,
      startedAtTimestamp: startedAtRef.current,
    });
    startedAtRef.current = nextState.startedAtTimestamp;
    setElapsedSeconds(nextState.elapsedSeconds);
    if (nextState.completed) {
      setIsPlaying(false);
      rafRef.current = null;
      return;
    }
    rafRef.current = window.requestAnimationFrame(tick);
  });

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    rafRef.current = window.requestAnimationFrame((timestamp) => {
      stepPreview(timestamp);
    });
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    syncCanvasElementSize(
      canvas,
      effectiveSettings.canvas.width,
      effectiveSettings.canvas.height,
    );
  }, [effectiveSettings.canvas.height, effectiveSettings.canvas.width]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    let cancelled = false;
    const resolvedFamily = resolveCanvasFontFamily(
      effectiveSettings.textStyle.fontFamily,
      effectiveSettings.textStyle.customFontFamily,
    );

    const draw = () => {
      if (cancelled || !canvasRef.current) {
        return;
      }
      // Keep canvas coordinate/text layout LTR even inside RTL pages (e.g. /ar)
      // so centered digits never shift off the left edge.
      context.direction = "ltr";
      context.font = `${effectiveSettings.textStyle.fontWeight} ${effectiveSettings.textStyle.fontSize}px ${resolvedFamily}`;
      const textBox = measureRenderTextBox(
        context,
        displayText,
        effectiveSettings.textStyle,
      );
      const frameState = createRenderFrameState({
        settings: effectiveSettings,
        elapsedSeconds: mode === "countup" ? 0 : elapsedSeconds,
        textBox,
        safeAreaInset: 32,
        textOverride: mode === "countup" ? displayText : undefined,
      });
      renderStyledFrame(
        context,
        frameState,
        effectiveSettings.themePresetId,
        effectiveSettings.templateId,
      );
    };

    if (typeof document !== "undefined" && "fonts" in document) {
      void ensurePreviewFontsLoaded()
        .then(() =>
          document.fonts.load(
            `${effectiveSettings.textStyle.fontWeight} ${effectiveSettings.textStyle.fontSize}px ${resolvedFamily}`,
          ),
        )
        .then(draw)
        .catch(draw);
    } else {
      draw();
    }

    return () => {
      cancelled = true;
    };
  }, [displayText, effectiveSettings, elapsedSeconds, mode]);

  const previewFrameStyle = useMemo(() => {
    const aspectRatio = `${effectiveSettings.canvas.width} / ${effectiveSettings.canvas.height}`;
    if (effectiveSettings.canvas.height > effectiveSettings.canvas.width) {
      return {
        aspectRatio,
        height: "clamp(16rem, 42vw, 24rem)",
      };
    }
    return {
      aspectRatio,
      width: "100%",
    };
  }, [effectiveSettings.canvas.height, effectiveSettings.canvas.width]);

  const selectPresetDuration = (totalSeconds: number) => {
    setMode("countdown");
    setMinutesInput(String(Math.floor(totalSeconds / 60)));
    setSecondsInput(String(totalSeconds % 60));
    setIsPlaying(false);
    setElapsedSeconds(0);
    startedAtRef.current = null;
  };

  const selectMode = (nextMode: LiveTimerMode) => {
    setMode(nextMode);
    setIsPlaying(false);
    setElapsedSeconds(0);
    startedAtRef.current = null;
    if (nextMode === "until") {
      setUntilValue(defaultUntilValue());
      setNowEpochMs(Date.now());
    }
    if (
      nextMode === "countup" ||
      (nextMode !== "countdown" && endBehavior === "loop")
    ) {
      setEndBehavior("hold");
    }
  };

  const handleTemplateSelect = (templateId: TemplateId) => {
    lookChangedRef.current = true;
    if (keepSizeRef.current) {
      setSettings((current) =>
        applyStreamLook(current, {
          templateId,
          resolutionPresetId: current.canvas.resolutionPresetId,
        }),
      );
      return;
    }
    setSettings((current) => {
      const next = applyGeneratorTemplate(current, templateId, { isPro });
      return {
        ...next,
        canvas: {
          ...next.canvas,
          backgroundMode: current.canvas.backgroundMode,
        },
      };
    });
  };

  const handleBackgroundChange = (backgroundMode: BackgroundMode) => {
    setSettings((current) =>
      normalizeGeneratorSettings(
        {
          ...current,
          canvas: {
            ...current.canvas,
            backgroundMode,
          },
        },
        { isPro },
      ),
    );
  };

  const handleResolutionChange = (resolutionPresetId: ResolutionPresetId) => {
    lookChangedRef.current = true;
    setSettings((current) =>
      normalizeGeneratorSettings(
        {
          ...current,
          canvas: {
            ...current.canvas,
            resolutionPresetId,
          },
        },
        { isPro },
      ),
    );
  };

  const handleTextColorChange = (textColor: string) => {
    setSettings((current) => ({
      ...current,
      textStyle: {
        ...current.textStyle,
        textColor,
      },
    }));
  };

  const updateCard = useCallback((patch: Partial<FeedbackCardState>) => {
    setCard((current) => (current ? { ...current, ...patch } : current));
  }, []);

  const handleCardDone = useCallback((hadFocus: boolean) => {
    cardActiveRef.current = false;
    setCard(null);
    if (!hadFocus) {
      return;
    }
    document
      .querySelector<HTMLElement>("[data-live-copy-button]")
      ?.focus({ preventScroll: true });
  }, []);

  const handleCopy = async () => {
    if (disabled) {
      return;
    }
    const activeLinkId = linkId ?? getLiveLinkId();
    if (activeLinkId && activeLinkId !== linkId) {
      setLinkId(activeLinkId);
    }
    const activeOrigin =
      typeof window === "undefined" ? origin : window.location.origin;
    const activeLink = buildLiveTimerUrl(
      activeOrigin,
      liveConfigFromGeneratorSettings(effectiveSettings, {
        mode,
        durationSeconds: Math.max(1, durationSeconds || 300),
        untilEpochMs:
          mode === "until" && Number.isFinite(untilMs) ? untilMs : null,
        endBehavior,
        message,
        licenseToken: null,
      }),
      activeLinkId,
    );

    let succeeded = false;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("clipboard_unavailable");
      }
      await navigator.clipboard.writeText(activeLink);
      setCopied(true);
      setCopyFallback(false);
      if (copyResetRef.current !== null) {
        window.clearTimeout(copyResetRef.current);
      }
      copyResetRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
      succeeded = true;
    } catch {
      linkInputRef.current?.select();
      setCopied(false);
      setCopyFallback(true);
    }

    const sourcePath =
      typeof window === "undefined" ? pagePath : window.location.pathname;
    trackEvent(
      "live_link_copied",
      {
        mode,
        durationSeconds: liveDurationSeconds(mode, durationSeconds),
        templateId: effectiveSettings.templateId,
        endBehavior,
        resolution: effectiveSettings.canvas.resolutionPresetId,
        isPro,
        proTemplate: isProTemplateId(effectiveSettings.templateId),
        sourcePath,
      },
      { linkId: activeLinkId },
    );

    if (succeeded && !cardActiveRef.current && shouldAskLiveFeedback()) {
      cardActiveRef.current = true;
      const context: LiveFeedbackContext = {
        timerMode: mode,
        durationSeconds: liveDurationSeconds(mode, durationSeconds),
        endBehavior,
        templateId: effectiveSettings.templateId,
        uiLocale: locale,
        linkId: activeLinkId,
      };
      cardTimerRef.current = window.setTimeout(() => {
        cardTimerRef.current = null;
        setCard(newFeedbackCard(context, true));
      }, QUESTION_DELAY_MS);
    }
  };

  const handlePreview = () => {
    if (disabled) {
      return;
    }
    const previewUrl = new URL(liveLink);
    previewUrl.searchParams.set("preview", "1");
    window.open(previewUrl.toString(), "_blank", "noopener,noreferrer");
    trackEvent("live_link_preview_opened", {
      mode,
      templateId: effectiveSettings.templateId,
    });
  };

  const dimensionsHint = renderDimensionsHint(
    labels.dimensionsHint,
    effectiveSettings.canvas.width,
    effectiveSettings.canvas.height,
  );

  const fullEditorHref = `${buildLocalizedPath("/", locale)}?template=${effectiveSettings.templateId}#tool`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] lg:items-start">
      {/* Primary column: Live Transparent Preview + Instant Copy Bar */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="cyber-panel cyber-chamfer overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.26em] text-muted-foreground sm:px-5">
            <span>{labels.previewTitle}</span>
            <span className="text-primary">{labels.previewBadge}</span>
          </div>

          <div className="space-y-3 p-4 sm:p-4">
            <div
              className="relative flex min-h-52 items-center justify-center overflow-hidden border border-border/80 bg-[#0b0d13] p-2.5 sm:min-h-60 sm:p-3"
              style={
                effectiveSettings.canvas.backgroundMode === "transparent" && showGrid
                  ? CHECKERBOARD_STYLE
                  : undefined
              }
            >
              <QuickPopOutButton
                locale={locale}
                sourcePage={
                  pagePath.endsWith("/stream-timer")
                    ? "stream-timer"
                    : "obs-countdown-timer"
                }
                className="absolute end-2.5 top-2.5 z-20"
                getLaunchConfig={() => {
                  const remaining = Math.max(
                    1,
                    Math.round(
                      getRemainingDurationSeconds(
                        previewDurationSeconds,
                        elapsedSeconds,
                      ),
                    ),
                  );
                  const useRemaining =
                    mode !== "countup" &&
                    elapsedSeconds > 0 &&
                    remaining < previewDurationSeconds;
                  return {
                    mode: mode === "countup" ? "stopwatch" : "countdown",
                    durationSec: useRemaining ? remaining : previewDurationSeconds,
                    initialElapsedMs:
                      mode === "countup"
                        ? Math.max(0, Math.round(elapsedSeconds * 1000))
                        : undefined,
                    theme: "dark",
                    autoStart: true,
                  };
                }}
              />
              <div className="relative max-w-full" style={previewFrameStyle}>
                <canvas
                  ref={canvasRef}
                  width={effectiveSettings.canvas.width}
                  height={effectiveSettings.canvas.height}
                  dir="ltr"
                  onClick={() => setIsPlaying((playing) => !playing)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setIsPlaying((playing) => !playing);
                    }
                  }}
                  aria-label={isPlaying ? labels.pauseButton : labels.playButton}
                  className="block h-full w-full cursor-pointer bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-primary/60"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 rounded-none"
                  onClick={() => {
                    if (!isPlaying && elapsedSeconds >= previewDurationSeconds) {
                      setElapsedSeconds(0);
                      startedAtRef.current = null;
                    }
                    setIsPlaying((playing) => !playing);
                  }}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="size-3.5" />
                      {labels.pauseButton}
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" />
                      {labels.playButton}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 rounded-none"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedSeconds(0);
                    startedAtRef.current = null;
                  }}
                >
                  <RotateCcw className="size-3.5" />
                  {labels.resetButton}
                </Button>
                <Button
                  type="button"
                  variant={showGrid ? "default" : "outline"}
                  size="sm"
                  className="gap-1.5 rounded-none"
                  onClick={() => setShowGrid((current) => !current)}
                >
                  <Grid className="size-3.5" />
                  {labels.checkerboardLabel}
                </Button>
              </div>
              <span
                dir="ltr"
                className="font-mono text-sm text-foreground"
                data-testid="stream-timer-readout"
              >
                {displayText}
              </span>
            </div>
          </div>
        </div>

        {/* Instant Browser Source Link + Copy Card */}
        <div className="cyber-panel cyber-chamfer border border-primary/45 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="stream-live-url"
              className={`${labelClassName} text-primary`}
            >
              {labels.liveLinkLabel}
            </label>
            <span
              className="font-mono text-[11px] text-muted-foreground"
              data-testid="stream-dimensions-hint"
            >
              {dimensionsHint}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="stream-live-url"
              ref={linkInputRef}
              dir="ltr"
              data-clarity-mask="true"
              readOnly
              type="text"
              value={liveLink}
              onFocus={(event) => event.currentTarget.select()}
              className="h-11 min-w-0 flex-1 rounded-none border border-border/80 bg-background/80 px-3 font-mono text-xs text-foreground outline-none focus:border-primary"
            />
            <Button
              type="button"
              disabled={disabled}
              data-live-copy-button="true"
              onClick={handleCopy}
              className="h-11 shrink-0 gap-2 rounded-none px-5 font-mono text-xs uppercase tracking-[0.2em]"
            >
              {copied ? (
                <>
                  <Check className="size-4" />
                  {labels.copiedButton}
                </>
              ) : (
                <>
                  <Copy className="size-4" />
                  {labels.copyButton}
                </>
              )}
            </Button>
          </div>

          {copyFallback ? (
            <p className="mt-2 text-xs text-destructive" role="alert">
              {labels.copyFallback}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={handlePreview}
              className="gap-2 rounded-none font-mono text-[11px] uppercase tracking-[0.2em]"
            >
              <ExternalLink className="size-3.5" />
              {labels.previewButton}
            </Button>

            <Link
              href={fullEditorHref}
              className="text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
            >
              {labels.fullEditorLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Controls Column */}
      <div className="cyber-panel-muted cyber-chamfer flex min-w-0 flex-col gap-5 p-4 sm:p-5">
        {/* Mode */}
        <div>
          <p className={labelClassName}>{labels.modeLabel}</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {(
              [
                ["countdown", labels.modeCountdown],
                ["until", labels.modeUntil],
                ["countup", labels.modeCountup],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => selectMode(value)}
                className={`min-h-10 border px-2 text-xs font-medium transition-colors ${
                  mode === value
                    ? "border-primary/80 bg-primary/15 text-primary"
                    : "border-border/80 bg-background/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Duration / Presets */}
        {mode === "countdown" ? (
          <div className="space-y-3">
            <div>
              <p className={labelClassName}>{labels.presetsLabel}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_DURATION_PRESETS.map((preset) => {
                  const isActive =
                    !durationInvalid && durationSeconds === preset.seconds;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => selectPresetDuration(preset.seconds)}
                      className={`h-9 min-w-12 border px-3 font-mono text-xs transition-colors ${
                        isActive
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/80 bg-background/55 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-muted-foreground">
                {labels.minutesLabel}
                <input
                  dir="ltr"
                  type="number"
                  min={0}
                  max={5999}
                  value={minutesInput}
                  onChange={(event) => setMinutesInput(event.target.value)}
                  className={fieldClassName}
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                {labels.secondsLabel}
                <input
                  dir="ltr"
                  type="number"
                  min={0}
                  max={59}
                  value={secondsInput}
                  onChange={(event) => setSecondsInput(event.target.value)}
                  className={fieldClassName}
                />
              </label>
            </div>
            {durationInvalid ? (
              <p className="text-xs text-destructive" role="alert">
                {labels.errorDuration}
              </p>
            ) : null}
          </div>
        ) : null}

        {mode === "until" ? (
          <div>
            <label className="block text-xs text-muted-foreground">
              {labels.untilLabel}
              <input
                dir="ltr"
                type="datetime-local"
                value={untilValue}
                onChange={(event) => {
                  setUntilValue(event.target.value);
                  setNowEpochMs(Date.now());
                }}
                className={fieldClassName}
              />
            </label>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {labels.timeZoneTemplate.replace("{zone}", timeZone)}
            </p>
            {untilPast ? (
              <p className="mt-1.5 text-xs text-destructive" role="alert">
                {labels.errorUntilPast}
              </p>
            ) : untilTooFar ? (
              <p className="mt-1.5 text-xs text-destructive" role="alert">
                {labels.errorUntilTooFar}
              </p>
            ) : null}
          </div>
        ) : null}

        {mode === "countup" ? (
          <p className="border border-border/60 bg-background/45 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
            {labels.countupHint}
          </p>
        ) : null}

        {/* Style presets */}
        <div>
          <p className={labelClassName}>{labels.templateLabel}</p>
          <div
            className="mt-2 grid grid-cols-2 gap-1.5"
            data-testid="stream-template-grid"
          >
            {STREAM_TEMPLATE_IDS.map((templateId) => {
              const template = getGeneratorTemplateById(templateId);
              const isSelected = settings.templateId === templateId;
              return (
                <button
                  key={templateId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleTemplateSelect(templateId)}
                  className={`flex items-center gap-2 border px-2.5 py-2 text-start text-xs transition-colors ${
                    isSelected
                      ? "border-primary/80 bg-primary/12 text-foreground"
                      : "border-border/75 bg-background/45 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0"
                    style={{ backgroundColor: template.visual.accent }}
                  />
                  <span className="truncate">{template.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Background & Canvas Size */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className={labelClassName}>{labels.backgroundLabel}</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {(
                [
                  ["transparent", labels.transparentLabel],
                  ["solid", labels.solidLabel],
                ] as const
              ).map(([bgMode, label]) => (
                <button
                  key={bgMode}
                  type="button"
                  aria-pressed={settings.canvas.backgroundMode === bgMode}
                  onClick={() => handleBackgroundChange(bgMode)}
                  className={`h-10 border px-2 text-xs transition-colors ${
                    settings.canvas.backgroundMode === bgMode
                      ? "border-primary/80 bg-primary/15 text-primary"
                      : "border-border/80 bg-background/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className={labelClassName}>{labels.resolutionLabel}</span>
            <select
              value={settings.canvas.resolutionPresetId}
              onChange={(event) =>
                handleResolutionChange(event.target.value as ResolutionPresetId)
              }
              className={fieldClassName}
            >
              {STREAM_RESOLUTIONS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Digit color */}
        <div>
          <p className={labelClassName}>{labels.textColorLabel}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {DIGIT_COLOR_SWATCHES.map((swatch) => {
              const active =
                settings.textStyle.textColor.toUpperCase() === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  aria-label={swatch}
                  aria-pressed={active}
                  onClick={() => handleTextColorChange(swatch)}
                  className={`size-8 border transition-transform ${
                    active
                      ? "scale-105 border-primary ring-2 ring-primary/40"
                      : "border-border/80"
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              );
            })}
            <input
              aria-label={labels.textColorLabel}
              type="color"
              value={settings.textStyle.textColor}
              onChange={(event) => handleTextColorChange(event.target.value)}
              className="h-8 w-10 cursor-pointer border border-border/80 bg-transparent p-0.5"
            />
          </div>
        </div>

        {/* End behavior */}
        {mode !== "countup" ? (
          <div>
            <label className="block">
              <span className={labelClassName}>{labels.endBehaviorLabel}</span>
              <select
                value={endBehavior}
                onChange={(event) =>
                  setEndBehavior(event.target.value as LiveTimerEndBehavior)
                }
                className={fieldClassName}
              >
                <option value="hold">{labels.endHold}</option>
                <option value="hide">{labels.endHide}</option>
                <option value="message">{labels.endMessage}</option>
                {mode === "countdown" ? (
                  <option value="loop">{labels.endLoop}</option>
                ) : null}
              </select>
            </label>
            {endBehavior === "message" ? (
              <input
                type="text"
                maxLength={40}
                value={message}
                placeholder={labels.messagePlaceholder}
                onChange={(event) => setMessage(event.target.value)}
                className={fieldClassName}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      {card ? (
        <LiveLinkFeedbackCard
          copy={feedbackCopy}
          onChange={updateCard}
          onDone={handleCardDone}
          privacyHref={buildLocalizedPath("/privacy", locale)}
          state={card}
        />
      ) : null}
    </div>
  );
}

function renderDimensionsHint(
  template: string,
  width: number,
  height: number,
): ReactNode {
  return template.split(/(\{w\}\s*x\s*\{h\}|\{w\}|\{h\})/g).map((token, index) => {
    if (/^\{w\}\s*x\s*\{h\}$/.test(token)) {
      return (
        <bdi key={index} dir="ltr">
          {`${width} x ${height}`}
        </bdi>
      );
    }
    if (token === "{w}") {
      return (
        <bdi key={index} dir="ltr">
          {String(width)}
        </bdi>
      );
    }
    if (token === "{h}") {
      return (
        <bdi key={index} dir="ltr">
          {String(height)}
        </bdi>
      );
    }
    return <Fragment key={index}>{token}</Fragment>;
  });
}
