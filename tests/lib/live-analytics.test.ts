import type { CaptureResult } from "posthog-js";
import { expect, it, vi } from "vitest";

vi.mock("posthog-js", () => ({ default: { capture: vi.fn() } }));

import { stripLiveLinkFromOutputEvents } from "@/lib/live/live-analytics";

const url = "https://timeoverlay.co/live?v=1&license=v1.secret.token&lid=abc";

function event(name: string): CaptureResult {
  return {
    uuid: "1",
    event: name,
    properties: { $current_url: url, $session_entry_url: url, mode: "countdown" },
    $set_once: { $initial_current_url: url },
  } as unknown as CaptureResult;
}

it.each(["live_overlay_streaming_started", "live_overlay_recording_started"])(
  "removes the link query from %s",
  (name) => {
    const result = stripLiveLinkFromOutputEvents(event(name));
    expect(JSON.stringify(result)).not.toContain("license");
    expect(result?.properties).toEqual({
      $current_url: "https://timeoverlay.co/live",
      $session_entry_url: "https://timeoverlay.co/live",
      mode: "countdown",
    });
  },
);

it("leaves other events as they were", () => {
  const loaded = event("live_overlay_loaded");
  expect(stripLiveLinkFromOutputEvents(loaded)).toBe(loaded);
  expect(stripLiveLinkFromOutputEvents(null)).toBeNull();
});
