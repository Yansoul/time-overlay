import posthog from "posthog-js";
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
  | "email_captured";

/** Events the other providers have no use for. */
export type PosthogOnlyEventName =
  | "live_link_question_shown"
  | "live_link_question_skipped";

export function trackPosthogEvent(
  event: AnalyticsEventName | PosthogOnlyEventName,
  properties: Record<string, string | number | boolean | null | undefined>,
): void {
  try {
    posthog.capture(event, properties);
  } catch {
    // Tracking must not interrupt the action being tracked.
  }
}

/**
 * `posthogOnly` properties stay out of Google Analytics and pvuv. Use it for
 * identifiers such as the anonymous live link number.
 */
export function trackEvent(
  event: AnalyticsEventName,
  payload: AnalyticsEventPayload = {},
  posthogOnly: Record<string, string | null> = {},
): void {
  if (typeof window === "undefined") {
    return;
  }

  trackPvuvEvent(event, payload);

  // PostHog (initialised in instrumentation-client.ts before hydration).
  // Forwarding the funnel events here lets us analyse them alongside
  // autocaptured pageviews. Every caller fires on a user interaction, which
  // can only happen after init has run — capture() is a noop before init.
  trackPosthogEvent(event, { ...payload, ...posthogOnly });

  const gtag: GtagFn | undefined =
    typeof window.gtag === "function" ? window.gtag : undefined;

  if (gtag) {
    gtag("event", event, payload);
    return;
  }

  if (!window.dataLayer) {
    window.dataLayer = [];
  }
  window.dataLayer.push({ event, ...payload });
}
