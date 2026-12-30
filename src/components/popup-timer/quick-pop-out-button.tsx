"use client";

import { useImperativeHandle, type Ref } from "react";
import { createPortal } from "react-dom";
import { PictureInPicture2, X } from "lucide-react";

import { FloatingTimerSurface } from "@/components/popup-timer/floating-timer-surface";
import { usePopupTimerHost } from "@/components/popup-timer/use-popup-timer-host";
import { getPopupTimerUiLabels } from "@/content/popup-timer";
import type { EnabledLocale } from "@/lib/i18n";
import type {
  PopupSourcePage,
  PopupTimerConfig,
} from "@/lib/popup-timer/types";

export type QuickPopOutHandle = {
  /** Call straight from a click handler: browsers require the user gesture. */
  launch: () => void;
  prewarm: () => void;
};

type QuickPopOutButtonProps = {
  locale?: EnabledLocale;
  sourcePage: PopupSourcePage;
  // Returning null cancels the launch (e.g. the host page blocked the action).
  getLaunchConfig: () => Partial<PopupTimerConfig> | null;
  className?: string;
  handleRef?: Ref<QuickPopOutHandle>;
};

/**
 * Lightweight corner "Pop Out" trigger for existing core timer pages.
 * Positioned absolutely inside a relative preview frame so it introduces zero CLS.
 */
export function QuickPopOutButton({
  locale = "en",
  sourcePage,
  getLaunchConfig,
  className = "",
  handleRef,
}: QuickPopOutButtonProps) {
  const labels = getPopupTimerUiLabels(locale);
  const host = usePopupTimerHost({ labels, locale });
  const isActive = host.activeRenderMode !== null;

  const handleClick = () => {
    if (isActive) {
      host.focusFloating();
      return;
    }
    const config = getLaunchConfig();
    if (!config) {
      return;
    }
    void host.launch({
      configOverride: {
        ...config,
        autoStart: config.autoStart ?? true,
      },
      trigger: "quick_button",
      sourcePage,
    });
  };

  useImperativeHandle(handleRef, () => ({
    launch: handleClick,
    prewarm: host.prewarmVideoPipNow,
  }));

  return (
    <>
      <div className={`flex flex-col items-end gap-1.5 ${className}`}>
        <button
          type="button"
          data-testid={`quick-pop-out-${sourcePage}`}
          aria-label={labels.quickPopOutAria}
          title={labels.quickPopOutAria}
          onPointerEnter={host.prewarmVideoPipNow}
          onFocus={host.prewarmVideoPipNow}
          onTouchStart={host.prewarmVideoPipNow}
          onClick={handleClick}
          className={`inline-flex h-8 items-center gap-1.5 border border-border/80 bg-background/85 px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground backdrop-blur-md transition-colors hover:border-primary/80 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/70 ${
            isActive ? "border-primary/80 text-primary" : ""
          }`}
        >
          <PictureInPicture2 className="size-3.5 shrink-0" />
          <span>{labels.quickPopOutLabel}</span>
        </button>

        {host.popupBlocked ? (
          <div
            role="alert"
            data-testid={`quick-pop-out-blocked-${sourcePage}`}
            className="flex max-w-64 items-start gap-2 border border-destructive/60 bg-background/95 px-2.5 py-2 text-[11px] leading-4 text-destructive shadow-lg backdrop-blur-md"
          >
            <span>{labels.popupBlockedHint}</span>
            <button
              type="button"
              aria-label={labels.closeFloatingCta}
              onClick={host.clearPopupBlocked}
              className="shrink-0 text-destructive/80 hover:text-destructive"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}
      </div>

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
    </>
  );
}
