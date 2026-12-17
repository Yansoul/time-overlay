import type {
  AnalyticsEventName,
  AnalyticsEventPayload,
  PvuvOnlyEventName,
} from "./events";
import { PVUV_HOSTS } from "./pvuv-config";

type PvuvFunction = {
  (...args: unknown[]): void;
  q?: unknown[][];
};
declare global {
  interface Window { pvuv?: PvuvFunction }
}

/** Only the production site reports; local, preview and test builds do not. */
export function isPvuvHost(
  location: Pick<Location, "hostname"> = window.location,
): boolean {
  return process.env.NODE_ENV === "production" && PVUV_HOSTS.includes(location.hostname);
}

/**
 * Queues the call until f.js loads, which then sends the queue. Never throws.
 * Callers check `isPvuvHost` first.
 */
export function sendPvuvEvent(event: string, payload: AnalyticsEventPayload): void {
  try {
    if (!window.pvuv) {
      const queued: PvuvFunction = (...args) => { queued.q = [...(queued.q ?? []), args]; };
      window.pvuv = queued;
    }
    window.pvuv("event", event, payload);
  } catch { /* Tracking must not interrupt an export or checkout. */ }
}

/** Site pages only. The live overlay reports through `trackLiveOverlayEvent`. */
export function trackPvuvEvent(
  event: AnalyticsEventName | PvuvOnlyEventName,
  payload: AnalyticsEventPayload,
  location: Pick<Location, "hostname" | "pathname"> = window.location,
): void {
  if (!isPvuvHost(location) || /^\/(?:live|sync)(?:\/|$)/.test(location.pathname)) return;
  // Purchase comes from verified server state. The legacy export alias says
  // nothing beyond download_requested and would double-count that milestone.
  if (event === "pro_purchase_verified" || event === "export_completed") return;
  sendPvuvEvent(event, payload);
}
