import posthog from "posthog-js";

import type { ObsOutput } from "./obs-output-status";

export const LIVE_OUTPUT_STARTED_EVENTS = {
  streaming: "live_overlay_streaming_started",
  recording: "live_overlay_recording_started",
} as const satisfies Record<ObsOutput, string>;

type LiveAnalyticsEvent =
  | "live_overlay_loaded"
  | (typeof LIVE_OUTPUT_STARTED_EVENTS)[ObsOutput];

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
