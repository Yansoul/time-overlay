/**
 * Reads whether OBS is streaming or recording from inside a browser source.
 *
 * OBS injects `window.obsstudio`. With the default page permission `getStatus`
 * answers with booleans; without it OBS answers `null`. Regular browsers have
 * no such object. Whatever cannot be read is "unknown", never "inactive".
 */
export type ObsOutput = "streaming" | "recording";
export type ObsOutputState = "active" | "inactive" | "unknown";
export type ObsOutputStatus = Record<ObsOutput, ObsOutputState>;

type ObsStudioWindow = Window & {
  obsstudio?: { getStatus?: (callback: (status: unknown) => void) => void };
};

const STATUS_TIMEOUT_MS = 1000;

const START_EVENTS: Record<ObsOutput, string> = {
  streaming: "obsStreamingStarted",
  recording: "obsRecordingStarted",
};

function toState(value: unknown): ObsOutputState {
  if (typeof value !== "boolean") {
    return "unknown";
  }
  return value ? "active" : "inactive";
}

/** Never rejects. Settles within a second even if the host never calls back. */
export function readObsOutputStatus(): Promise<ObsOutputStatus> {
  return new Promise((resolve) => {
    const settle = (status: unknown) => {
      const fields = (status ?? {}) as Partial<Record<ObsOutput, unknown>>;
      resolve({
        streaming: toState(fields.streaming),
        recording: toState(fields.recording),
      });
    };

    try {
      const obs = (window as ObsStudioWindow).obsstudio;
      if (typeof obs?.getStatus !== "function") {
        settle(null);
        return;
      }
      window.setTimeout(() => settle(null), STATUS_TIMEOUT_MS);
      obs.getStatus(settle);
    } catch {
      settle(null);
    }
  });
}

/** Calls back at most once per output, when OBS reports that it started. */
export function onObsOutputStarted(
  callback: (output: ObsOutput) => void,
  signal: AbortSignal,
): void {
  for (const output of ["streaming", "recording"] as const) {
    window.addEventListener(START_EVENTS[output], () => callback(output), {
      once: true,
      signal,
    });
  }
}
