"use client";

import { createPortal } from "react-dom";
import { PictureInPicture2 } from "lucide-react";

import { FloatingTimerSurface } from "@/components/popup-timer/floating-timer-surface";
import { usePopupTimerHost } from "@/components/popup-timer/use-popup-timer-host";
import { getPopupTimerUiLabels } from "@/content/popup-timer";
import type { EnabledLocale } from "@/lib/i18n";
import type {
  PopupSourcePage,
  PopupTimerConfig,
} from "@/lib/popup-timer/types";

type QuickPopOutButtonProps = {
  locale?: EnabledLocale;
  sourcePage: PopupSourcePage;
  getLaunchConfig: () => Partial<PopupTimerConfig>;
  className?: string;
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
}: QuickPopOutButtonProps) {
  const labels = getPopupTimerUiLabels(locale);
  const host = usePopupTimerHost({ labels });
  const isActive = host.activeRenderMode !== null;

  const handleClick = () => {
    if (isActive) {
      host.focusFloating();
      return;
    }
    const config = getLaunchConfig();
    void host.launch({
      configOverride: {
        ...config,
        autoStart: config.autoStart ?? true,
      },
      trigger: "quick_button",
      sourcePage,
    });
  };

  return (
    <>
      <button
        type="button"
        data-testid={`quick-pop-out-${sourcePage}`}
        aria-label={labels.quickPopOutAria}
        title={labels.quickPopOutAria}
        onClick={handleClick}
        className={`inline-flex h-8 items-center gap-1.5 border border-border/80 bg-background/85 px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground backdrop-blur-md transition-colors hover:border-primary/80 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/70 ${
          isActive ? "border-primary/80 text-primary" : ""
        } ${className}`}
      >
        <PictureInPicture2 className="size-3.5 shrink-0" />
        <span>{labels.quickPopOutLabel}</span>
      </button>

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
              onToggleSound={host.toggleSound}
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
              onToggleSound={host.toggleSound}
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
