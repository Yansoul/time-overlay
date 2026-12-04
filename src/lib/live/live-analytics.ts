import posthog, { type CaptureResult } from "posthog-js";

import type { ObsOutput } from "./obs-output-status";

export const LIVE_OUTPUT_STARTED_EVENTS = {
  streaming: "live_overlay_streaming_started",
  recording: "live_overlay_recording_started",
} as const satisfies Record<ObsOutput, string>;

type LiveAnalyticsEvent =
  | "live_overlay_loaded"
  | (typeof LIVE_OUTPUT_STARTED_EVENTS)[ObsOutput];

const OUTPUT_STARTED_EVENT_NAMES: readonly string[] = Object.values(
  LIVE_OUTPUT_STARTED_EVENTS,
);

/** A tracking failure must never reach the overlay the audience is watching. */
export function captureLiveEvent(
  event: LiveAnalyticsEvent,
  properties: Record<string, string | number | boolean | null>,
): void {
  try {
    posthog.capture(event, properties);
  } catch {
    // The timer matters more than the event.
  }
}

function withoutLiveQuery<T extends Record<string, unknown>>(properties: T): T {
  return Object.fromEntries(
    Object.entries(properties).map(([key, value]) => [
      key,
      typeof value === "string" ? value.replace(/(\/live)[?#].*$/, "$1") : value,
    ]),
  ) as T;
}

/**
 * PostHog attaches the page URL to every event, and a Pro live link carries its
 * license in the query. Cut the query from the output-started events.
 * `live_overlay_loaded` predates this and is deliberately left unchanged here.
 */
export function stripLiveLinkFromOutputEvents(
  event: CaptureResult | null,
): CaptureResult | null {
  if (event === null || !OUTPUT_STARTED_EVENT_NAMES.includes(event.event)) {
    return event;
  }
  return {
    ...event,
    properties: withoutLiveQuery(event.properties),
    ...(event.$set_once ? { $set_once: withoutLiveQuery(event.$set_once) } : {}),
  };
}
