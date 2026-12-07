import type { AnalyticsEventPayload } from "@/lib/analytics/events";
import { isPvuvHost, sendPvuvEvent } from "@/lib/analytics/pvuv-client";
import {
  PVUV_API_ORIGIN,
  PVUV_SCRIPT_SRC,
  PVUV_SITE_ID,
} from "@/lib/analytics/pvuv-config";
import { installPvuvRedaction } from "@/lib/analytics/pvuv-redaction";

import type { ObsOutput } from "./obs-output-status";

export const LIVE_OUTPUT_STARTED_EVENTS = {
  streaming: "live_overlay_streaming_started",
  recording: "live_overlay_recording_started",
} as const satisfies Record<ObsOutput, string>;

export type LiveOverlayEventName =
  | "live_overlay_loaded"
  | (typeof LIVE_OUTPUT_STARTED_EVENTS)[ObsOutput];

export type LiveClient = "obs" | "tiktok_live_studio" | "browser";

/**
 * Which app opened the live page, from its user agent:
 * - `tiktok_live_studio`: contains `TikTokLIVEStudio/`
 * - `obs`: contains an `OBS/<version>` token. OBS adds it to its browser
 *   sources on Windows, macOS and Linux; Streamlabs Desktop (`OBS/… SLD`) too.
 * - `browser`: anything else, including a preview opened from the dialog.
 */
export function detectLiveClient(userAgent: string): LiveClient {
  if (userAgent.includes("TikTokLIVEStudio/")) {
    return "tiktok_live_studio";
  }
  if (/(?:^|\s)OBS\/\d/.test(userAgent)) {
    return "obs";
  }
  return "browser";
}

let started = false;

/**
 * Loads pvuv on the live page, after every request to it is set to be cleaned
 * (see pvuv-redaction). If that cannot be set up, the script is not loaded.
 */
export function startLiveAnalytics(): void {
  if (started || !isPvuvHost()) {
    return;
  }
  started = true;
  try {
    installPvuvRedaction(window);
    const script = document.createElement("script");
    script.src = PVUV_SCRIPT_SRC;
    script.async = true;
    script.setAttribute("data-site", PVUV_SITE_ID);
    script.setAttribute("data-api", PVUV_API_ORIGIN);
    // Nothing on this page changes the address, clicks a link or downloads.
    script.setAttribute("data-spa", "false");
    script.setAttribute("data-downloads", "off");
    script.setAttribute("data-exit-intent", "off");
    document.head.appendChild(script);
  } catch {
    // The timer matters more than the event.
  }
}

/** Queued until f.js loads. Never throws, so the overlay keeps drawing. */
export function trackLiveOverlayEvent(
  event: LiveOverlayEventName,
  payload: AnalyticsEventPayload,
): void {
  if (!isPvuvHost()) {
    return;
  }
  sendPvuvEvent(event, payload);
}
