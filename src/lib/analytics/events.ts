import { trackPvuvEvent } from "./pvuv-client";

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

export type AnalyticsEventPayload = Record<
  string,
  string | number | boolean | undefined
>;

export type AnalyticsEventName =
  | "editor_viewed"
  | "export_started"
  | "export_generated"
  | "export_download_requested"
  | "export_completed"
  | "export_failed"
  | "export_cancelled"
  | "export_abandoned"
  | "export_unsupported"
  | "template_gallery_opened"
  | "template_filter_changed"
  | "template_selected"
  | "preset_selected"
  | "pro_price_quoted"
  | "pro_price_quote_failed"
  | "pro_checkout_redirected"
  | "pro_purchase_verified"
  | "pro_purchase_verify_failed"
  | "pro_restore_succeeded"
  | "pro_restore_failed"
  | "guide_cta_clicked"
  | "live_link_dialog_opened"
  | "live_link_copied"
  | "live_link_use_case_answered"
  | "live_link_preview_opened"
  | "live_link_pro_locked"
  | "duration_limit_hit"
  | "pro_upsell_viewed"
  | "pro_cta_clicked"
  | "pro_page_viewed"
  | "pro_checkout_clicked"
  | "pro_restore_clicked"
  | "pro_feature_used"
  | "presenter_waitlist_submitted"
  | "presenter_waitlist_joined"
  | "presenter_waitlist_failed"
  | "email_captured"
  | "sync_room_created"
  | "sync_link_copied"
  | "popup_launched"
  | "popup_control_used"
  | "popup_completed"
  | "popup_preset_saved";

/** Events Google Analytics has no use for. They go to pvuv only. */
export type PvuvOnlyEventName =
  | "live_link_question_shown"
  | "live_link_question_skipped"
  | "exposure"
  | "home_entry_clicked";

/** Empty values are left out, so links without a number carry no `linkId`. */
function withoutEmpty(
  props: Record<string, string | null | undefined>,
): AnalyticsEventPayload {
  const kept: AnalyticsEventPayload = {};
  for (const [key, value] of Object.entries(props)) {
    if (value !== null && value !== undefined) {
      kept[key] = value;
    }
  }
  return kept;
}

export function trackPvuvOnlyEvent(
  event: PvuvOnlyEventName,
  payload: Record<string, string | null | undefined>,
): void {
  if (typeof window === "undefined") {
    return;
  }
  trackPvuvEvent(event, withoutEmpty(payload));
}

/**
 * `pvuvOnly` properties stay out of Google Analytics. Use it for identifiers
 * such as the anonymous live link number.
 */
export function trackEvent(
  event: AnalyticsEventName,
  payload: AnalyticsEventPayload = {},
  pvuvOnly: Record<string, string | null | undefined> = {},
): void {
  if (typeof window === "undefined") {
    return;
  }

  trackPvuvEvent(event, { ...payload, ...withoutEmpty(pvuvOnly) });

  const gtag: GtagFn | undefined =
    typeof window.gtag === "function" ? window.gtag : undefined;

  if (gtag) {
    try {
      gtag("event", event, payload);
    } catch {
      // Tracking must not interrupt the action being tracked.
    }
    return;
  }

  if (!window.dataLayer) {
    window.dataLayer = [];
  }
  window.dataLayer.push({ event, ...payload });
}
