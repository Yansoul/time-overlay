import posthog from "posthog-js";

import { posthogConfig } from "@/lib/analytics/posthog";
import { detectAiReferrerSource } from "@/lib/analytics/ai-referrer";
import {
  createRedactingBeforeSend,
  redactPersistedSecrets,
} from "@/lib/analytics/redact-secrets";

// `instrumentation-client` runs after the HTML document loads but before React
// hydration (Next.js 15.3+ convention). That is the point PostHog recommends
// for initialising the browser SDK so the first pageview is captured. Wrapped
// in try/catch per the Next.js docs so a tracking failure can never break
// hydration.
try {
  const isLiveOverlay =
    typeof window !== "undefined" && window.location.pathname === "/live";
  posthog.init(posthogConfig.key, {
    api_host: posthogConfig.apiHost,
    ui_host: posthogConfig.uiHost,
    // Opt into PostHog's latest recommended defaults: autocapture plus automatic
    // pageview + pageleave tracking via the History API, which covers App Router
    // client-side navigations without any manual route listeners.
    defaults: "2025-05-24",
    // On every page, not just /live: PostHog remembers session and first-visit
    // URLs, so a live link opened earlier would resurface on later pages.
    before_send: createRedactingBeforeSend(posthog),
    loaded: () => redactPersistedSecrets(posthog),
    ...(isLiveOverlay
      ? {
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
        }
      : {}),
  });

  // Tag sessions that arrived from an AI answer engine so AI citations can be
  // segmented in PostHog. Registered as a super property on every event.
  const aiReferrerSource = detectAiReferrerSource(
    typeof document !== "undefined" ? document.referrer : null,
  );
  if (aiReferrerSource) {
    posthog.register({ ai_referrer_source: aiReferrerSource });
  }
} catch (error) {
  console.error("PostHog init failed:", error);
}
