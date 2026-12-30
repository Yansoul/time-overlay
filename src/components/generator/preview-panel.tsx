"use client";

import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";

import { Pause, Play, ScanLine, RotateCcw } from "lucide-react";

import {
  QuickPopOutButton,
  type QuickPopOutHandle,
} from "@/components/popup-timer/quick-pop-out-button";
import { Button } from "@/components/ui/button";
import type { RootPageContent } from "@/content/root/types";
import type { EnabledLocale } from "@/lib/i18n";
import {
  advancePreviewPlayback,
  clampPreviewElapsedSeconds,
  syncCanvasElementSize,
} from "@/lib/generator/preview-runtime";
import { ensurePreviewFontsLoaded } from "@/lib/generator/export/font-assets";
import {
  createRenderFrameState,
  measureRenderTextBox,
  renderStyledFrame,
  resolveCanvasFontFamily,
} from "@/lib/generator/render-frame";
import {
  formatCountdownTime,
  getRemainingDurationSeconds,
  getTimerDisplaySeconds,
} from "@/lib/generator/time";
import type { GeneratorSettings } from "@/lib/generator/types";
import type { PopupSourcePage } from "@/lib/popup-timer/types";

type PreviewPanelProps = {
  settings: GeneratorSettings;
  ui: RootPageContent["generatorUi"]["previewPanel"];
  onToggleSafeArea: () => void;
  locale?: EnabledLocale;
  popOutSourcePage?: PopupSourcePage;
  // Applies an unconfirmed duration draft before Play or Pop Out reads the
  // duration. Returns null when the action should stop (free cap clamp).
  prepareAction?: () => GeneratorSettings | null;
  popOutRef?: Ref<QuickPopOutHandle>;
};

export function PreviewPanel({
  settings,
  ui,
  onToggleSafeArea,
  locale = "en",
  popOutSourcePage = "home",
  prepareAction,
  popOutRef,
}: PreviewPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [previewFontError, setPreviewFontError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const previewFrameStyle = useMemo(() => {
    const aspectRatio = `${settings.canvas.width} / ${settings.canvas.height}`;

    if (settings.canvas.height > settings.canvas.width) {
      return {
        aspectRatio,
        height: "clamp(20rem, 52vw, 34rem)",
      };
    }

    if (settings.canvas.height === settings.canvas.width) {
      return {
        aspectRatio,
        width: "min(100%, 34rem)",
      };
    }

    return {
      aspectRatio,
      width: "100%",
    };
  }, [settings.canvas.height, settings.canvas.width]);
  const isCountup = settings.timer.direction === "countup";
  const displayText = useMemo(
    () =>
      formatCountdownTime(
        getTimerDisplaySeconds(
          settings.timer.durationSeconds,
          elapsedSeconds,
          settings.timer.direction,
        ),
        settings.timer.displayFormat,
      ),
    [
      elapsedSeconds,
      settings.timer.direction,
      settings.timer.displayFormat,
      settings.timer.durationSeconds,
    ],
  );

  useEffect(() => {
    setElapsedSeconds((current) =>
      clampPreviewElapsedSeconds(current, settings.timer.durationSeconds),
    );
  }, [settings.timer.durationSeconds]);

  const stepPreview = useEffectEvent(function tick(timestamp: number) {
    const nextState = advancePreviewPlayback({
      timestamp,
      previousElapsedSeconds: elapsedSeconds,
      durationSeconds: settings.timer.durationSeconds,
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

    syncCanvasElementSize(canvas, settings.canvas.width, settings.canvas.height);
  }, [settings.canvas.height, settings.canvas.width]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    let cancelled = false;
    const resolvedFamily = resolveCanvasFontFamily(
      settings.textStyle.fontFamily,
      settings.textStyle.customFontFamily,
    );

    const draw = () => {
      if (cancelled || !canvasRef.current) {
        return;
      }
      setPreviewFontError(false);
      context.font = `${settings.textStyle.fontWeight} ${settings.textStyle.fontSize}px ${resolvedFamily}`;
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
    };

    if (typeof document !== "undefined" && "fonts" in document) {
      // The first preview paint must wait for the same pinned face the worker
      // uses; otherwise the canvas briefly measures/paints an OS fallback.
      void ensurePreviewFontsLoaded()
        .then(() =>
          document.fonts.load(
            `${settings.textStyle.fontWeight} ${settings.textStyle.fontSize}px ${resolvedFamily}`,
          ),
        )
        .then(draw)
        .catch(() => {
          if (!cancelled) {
            setPreviewFontError(true);
          }
        });
    } else {
      draw();
    }

    return () => {
      cancelled = true;
    };
  }, [displayText, elapsedSeconds, settings]);

  const handlePlay = () => {
    const playSettings = prepareAction ? prepareAction() : settings;
    if (!playSettings) {
      return;
    }
    if (elapsedSeconds >= playSettings.timer.durationSeconds) {
      setElapsedSeconds(0);
      startedAtRef.current = null;
    }

    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSeconds(0);
    startedAtRef.current = null;
  };

  return (
    <section className="cyber-panel cyber-chamfer overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        <span>{ui.title}</span>
        <span className="text-primary">{ui.subtitle}</span>
      </div>

      <div className="space-y-4 px-5 py-5">
        <div className="relative flex min-h-72 items-center justify-center overflow-hidden border border-border/80 bg-[linear-gradient(180deg,rgba(8,11,16,0.96),rgba(9,10,14,0.98))] p-3 sm:p-4">
          <QuickPopOutButton
            locale={locale}
            sourcePage={popOutSourcePage}
            handleRef={popOutRef}
            className="absolute right-2.5 top-2.5 z-20"
            getLaunchConfig={() => {
              const launchSettings = prepareAction ? prepareAction() : settings;
              if (!launchSettings) {
                return null;
              }
              const mappedTheme =
                launchSettings.canvas.backgroundMode === "solid" &&
                launchSettings.canvas.backgroundColor.toLowerCase() === "#ffffff"
                  ? "light"
                  : "dark";
              if (isCountup) {
                return {
                  mode: "stopwatch",
                  durationSec: Math.max(
                    1,
                    Math.round(launchSettings.timer.durationSeconds),
                  ),
                  initialElapsedMs: Math.max(
                    0,
                    Math.round(elapsedSeconds * 1000),
                  ),
                  theme: mappedTheme,
                  autoStart: true,
                };
              }
              const remaining = Math.max(
                1,
                Math.round(
                  getRemainingDurationSeconds(
                    launchSettings.timer.durationSeconds,
                    elapsedSeconds,
                  ),
                ),
              );
              const useRemaining =
                elapsedSeconds > 0 && remaining < launchSettings.timer.durationSeconds;
              return {
                mode: "countdown",
                durationSec: useRemaining
                  ? remaining
                  : Math.max(1, Math.round(launchSettings.timer.durationSeconds)),
                theme: mappedTheme,
                autoStart: true,
              };
            }}
          />
          <div className="relative max-w-full" style={previewFrameStyle}>
            {previewFontError ? (
              <p
                className="absolute inset-x-3 top-3 z-10 border border-destructive/40 bg-background/90 px-3 py-2 text-[12px] leading-5 text-destructive"
                role="alert"
              >
                {ui.fontUnavailable ??
                  "The preview font could not be loaded. Reload the page before exporting."}
              </p>
            ) : null}
            <canvas
              ref={canvasRef}
              width={settings.canvas.width}
              height={settings.canvas.height}
              dir="ltr"
              onClick={() => (isPlaying ? handlePause() : handlePlay())}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  if (isPlaying) {
                    handlePause();
                  } else {
                    handlePlay();
                  }
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={isPlaying ? ui.pauseButton : ui.playButton}
              className="block h-full w-full cursor-pointer bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-primary/60"
            />
            {settings.canvas.showSafeArea ? (
              <div className="pointer-events-none absolute inset-[8%] border border-dashed border-white/10" />
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={isPlaying}
              className={`gap-1.5 rounded-none px-3 ${
                isPlaying ? "border-primary/70 text-primary" : ""
              }`}
              onClick={isPlaying ? handlePause : handlePlay}
            >
              {isPlaying ? (
                <>
                  <Pause className="size-3.5 shrink-0" />
                  {ui.pauseButton}
                </>
              ) : (
                <>
                  <Play className="size-3.5 shrink-0" />
                  {ui.playButton}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-none px-3"
              onClick={handleReset}
            >
              <RotateCcw className="size-3.5 shrink-0" />
              {ui.resetButton}
            </Button>
          </div>
          <Button
            type="button"
            variant={settings.canvas.showSafeArea ? "default" : "outline"}
            size="sm"
            aria-pressed={settings.canvas.showSafeArea}
            className="gap-1.5 rounded-none px-3"
            onClick={onToggleSafeArea}
          >
            <ScanLine className="size-3.5 shrink-0" />
            {settings.canvas.showSafeArea
              ? ui.safeAreaOnButton
              : ui.safeAreaOffButton}
          </Button>
        </div>

        <div className="flex items-center justify-between rounded-none border border-border/80 bg-background/65 px-4 py-3 text-sm text-muted-foreground">
          <span>{ui.currentReadoutLabel}</span>
          <span dir="ltr" className="font-mono text-foreground">
            {displayText}
          </span>
        </div>
      </div>
    </section>
  );
}
