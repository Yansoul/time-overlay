import { trackEvent } from "@/lib/analytics/events";
import { isPvuvHost } from "@/lib/analytics/pvuv-client";
import {
  PVUV_API_ORIGIN,
  PVUV_SCRIPT_SRC,
  PVUV_SITE_ID,
} from "@/lib/analytics/pvuv-config";
import { installPvuvRedaction } from "@/lib/analytics/pvuv-redaction";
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

let windowAnalyticsStarted = false;

/**
 * Dynamically initializes PVUV on `/popup-timer/window` ONLY on production hosts
 * and NEVER on `?qa=1` sessions. Installs PVUV transport redaction with
 * `dropPageviews: true` BEFORE loading `f.js` so random `?ch=...` window URLs
 * never inflate pageview metrics or pollute page breakdowns while explicit
 * `popup_control_used` and `popup_completed` events are still delivered cleanly.
 */
export function startPopupWindowAnalytics(): void {
  if (
    windowAnalyticsStarted ||
    typeof window === "undefined" ||
    !isPvuvHost() ||
    isPopupQaSession()
  ) {
    return;
  }
  windowAnalyticsStarted = true;
  try {
    installPvuvRedaction(window, { allowedEventPrefix: "popup_" });
    const script = document.createElement("script");
    script.src = PVUV_SCRIPT_SRC;
    script.async = true;
    script.setAttribute("data-site", PVUV_SITE_ID);
    script.setAttribute("data-api", PVUV_API_ORIGIN);
    script.setAttribute("data-spa", "false");
    script.setAttribute("data-downloads", "off");
    script.setAttribute("data-exit-intent", "off");
    document.head.appendChild(script);
  } catch {
    // Timer UX always wins over analytics setup.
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
      payload.popupTimerMode === "stopwatch"
        ? 0
        : Math.max(0, Math.round(payload.popupDurationSec)),
    popupSourcePage: payload.popupSourcePage,
    popupLaunchTrigger: payload.popupLaunchTrigger,
  });
}

// One tap must produce one report. PVUV showed mobile_fullscreen mute/theme
// taps logged twice in the same millisecond, so an identical action and mode
// repeated inside this window is treated as the same tap. Real repeat taps
// are always further apart than this.
const CONTROL_DEDUPE_WINDOW_MS = 50;
let lastControlKey: string | null = null;
let lastControlAtMs = Number.NEGATIVE_INFINITY;

/** Test hook: forget the last reported control. */
export function resetPopupControlDedupe(): void {
  lastControlKey = null;
  lastControlAtMs = Number.NEGATIVE_INFINITY;
}

export function trackPopupControlUsed(payload: PopupControlUsedPayload): void {
  if (isPopupQaSession()) {
    return;
  }
  const key = `${payload.popupAction}|${payload.popupRenderMode}`;
  const nowMs =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  if (key === lastControlKey && nowMs - lastControlAtMs < CONTROL_DEDUPE_WINDOW_MS) {
    return;
  }
  lastControlKey = key;
  lastControlAtMs = nowMs;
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
      payload.popupTimerMode === "stopwatch"
        ? 0
        : Math.max(0, Math.round(payload.popupDurationSec)),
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
