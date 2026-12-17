import type { AnalyticsEventPayload } from "@/lib/analytics/events";
import { isPvuvHost, sendPvuvEvent } from "@/lib/analytics/pvuv-client";
import {
  PVUV_API_ORIGIN,
  PVUV_SCRIPT_SRC,
  PVUV_SITE_ID,
} from "@/lib/analytics/pvuv-config";
import { installPvuvRedaction } from "@/lib/analytics/pvuv-redaction";

export type SyncPageEventName =
  | "sync_controller_opened"
  | "sync_control_action"
  | "sync_display_opened"
  | "sync_link_copied";

let started = false;

/**
 * Mirrors src/lib/live/live-analytics.ts:
 * Installs PVUV transport redaction BEFORE loading f.js so even automatic
 * pageview URLs and referrers redact /sync/control/<roomId>#<token> and
 * /sync/display/<roomId> down to /sync/control/:room or /sync/display/:room.
 */
export function startSyncAnalytics(): void {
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
    script.setAttribute("data-spa", "false");
    script.setAttribute("data-downloads", "off");
    script.setAttribute("data-exit-intent", "off");
    document.head.appendChild(script);
  } catch {
    // Never load f.js if redaction setup failed; timer UX always wins.
  }
}

export function trackSyncEvent(
  event: SyncPageEventName,
  payload: AnalyticsEventPayload,
): void {
  if (!isPvuvHost()) {
    return;
  }
  sendPvuvEvent(event, payload);
}
