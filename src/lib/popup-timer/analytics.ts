import { trackEvent } from "@/lib/analytics/events";
import type {
  PopupControlAction,
  PopupLaunchTrigger,
  PopupRenderMode,
  PopupSaveKind,
  PopupSourcePage,
  PopupTimerMode,
} from "./types";

/**
 * Exclude synthetic QA visits (?qa=1) even if exercised on the production host.
 * Standard local/preview/dev visits are already suppressed by `isPvuvHost()`.
 */
export function isPopupQaSession(
  search: string | undefined = typeof window !== "undefined"
    ? window.location.search
    : "",
): boolean {
  if (!search) {
    return false;
  }
  try {
    return new URLSearchParams(search).get("qa") === "1";
  } catch {
    return false;
  }
}

export type PopupLaunchedPayload = {
  popupRenderMode: PopupRenderMode;
  popupTimerMode: PopupTimerMode;
  popupDurationSec: number;
  popupSourcePage: PopupSourcePage;
  popupLaunchTrigger: PopupLaunchTrigger;
};

export type PopupControlUsedPayload = {
  popupAction: PopupControlAction;
  popupRenderMode: PopupRenderMode;
};

export type PopupCompletedPayload = {
  popupRenderMode: PopupRenderMode;
  popupTimerMode: PopupTimerMode;
  popupDurationSec: number;
};

export type PopupPresetSavedPayload = {
  popupSaveKind: PopupSaveKind;
};

export function trackPopupLaunched(payload: PopupLaunchedPayload): void {
  if (isPopupQaSession()) {
    return;
  }
  trackEvent("popup_launched", {
    popupRenderMode: payload.popupRenderMode,
    popupTimerMode: payload.popupTimerMode,
    popupDurationSec:
      payload.popupTimerMode === "stopwatch" ? 0 : Math.max(0, Math.round(payload.popupDurationSec)),
    popupSourcePage: payload.popupSourcePage,
    popupLaunchTrigger: payload.popupLaunchTrigger,
  });
}

export function trackPopupControlUsed(payload: PopupControlUsedPayload): void {
  if (isPopupQaSession()) {
    return;
  }
  trackEvent("popup_control_used", {
    popupAction: payload.popupAction,
    popupRenderMode: payload.popupRenderMode,
  });
}

export function trackPopupCompleted(payload: PopupCompletedPayload): void {
  if (isPopupQaSession()) {
    return;
  }
  trackEvent("popup_completed", {
    popupRenderMode: payload.popupRenderMode,
    popupTimerMode: payload.popupTimerMode,
    popupDurationSec:
      payload.popupTimerMode === "stopwatch" ? 0 : Math.max(0, Math.round(payload.popupDurationSec)),
  });
}

export function trackPopupPresetSaved(payload: PopupPresetSavedPayload): void {
  if (isPopupQaSession()) {
    return;
  }
  trackEvent("popup_preset_saved", {
    popupSaveKind: payload.popupSaveKind,
  });
}
