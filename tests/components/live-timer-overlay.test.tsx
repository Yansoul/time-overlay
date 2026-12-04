// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("posthog-js", () => ({
  default: { capture: vi.fn() },
}));
const fontState = vi.hoisted(() => ({
  promise: Promise.resolve(),
}));
vi.mock("@/lib/generator/export/font-assets", () => ({
  ensurePreviewFontsLoaded: () => fontState.promise,
}));

import posthog from "posthog-js";

import { LiveTimerOverlay } from "@/components/live/live-timer-overlay";

let root: Root;
let container: HTMLDivElement;
let rafQueue: FrameRequestCallback[];
let now: number;
let painted: string[];

function installCanvas() {
  const gradient = { addColorStop: () => undefined };
  const context = {
    canvas: null,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    lineWidth: 1,
    font: "",
    fillStyle: "",
    strokeStyle: "",
    shadowBlur: 0,
    shadowColor: "",
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    textAlign: "center",
    textBaseline: "middle",
    measureText: (text: string) => ({ width: text.length * 10 }),
    fillText: (text: string) => {
      painted.push(text);
    },
    strokeText: () => undefined,
    clearRect: () => undefined,
    fillRect: () => undefined,
    strokeRect: () => undefined,
    fill: () => undefined,
    stroke: () => undefined,
    beginPath: () => undefined,
    closePath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    arc: () => undefined,
    arcTo: () => undefined,
    quadraticCurveTo: () => undefined,
    save: () => undefined,
    restore: () => undefined,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => context as unknown as CanvasRenderingContext2D,
  );
}

const LINK_ID = "0123456789abcdef0123456789abcdef";

type ObsWindow = Window & { obsstudio?: unknown };

function installObs(getStatus: (callback: (status: unknown) => void) => void) {
  (window as ObsWindow).obsstudio = { getStatus };
}

async function renderOverlay(search = "") {
  window.history.replaceState({}, "", `/live${search}`);
  await act(async () => {
    root.render(<LiveTimerOverlay />);
  });
}

async function dispatchObs(...names: string[]) {
  await act(async () => {
    for (const name of names) {
      window.dispatchEvent(new CustomEvent(name, { detail: null }));
    }
  });
}

function captured(event: string) {
  return vi
    .mocked(posthog.capture)
    .mock.calls.filter(([name]) => name === event)
    .map(([, properties]) => properties);
}

describe("LiveTimerOverlay", () => {
  beforeEach(() => {
    vi.mocked(posthog.capture).mockReset();
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    fontState.promise = Promise.resolve();
    rafQueue = [];
    now = 0;
    painted = [];
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      rafQueue.push(callback);
      return rafQueue.length;
    });
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("offline"))),
    );
    installCanvas();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    delete (window as ObsWindow).obsstudio;
    window.history.replaceState({}, "", "/");
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("starts rendering the fallback clock immediately when fonts fail", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    fontState.promise = Promise.reject(new Error("font unavailable"));

    await act(async () => {
      root.render(<LiveTimerOverlay />);
    });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(rafQueue).toHaveLength(1);

    for (let frame = 1; frame <= 80; frame += 1) {
      now = frame * 16;
      const callback = rafQueue.shift();
      await act(async () => {
        callback?.(now);
        await Promise.resolve();
      });
    }

    expect(painted[0]).toBe("05:00");
    expect(painted).toContain("04:59");
  });

  it("counts down across animation frames instead of resetting its start time", async () => {
    await act(async () => {
      root.render(<LiveTimerOverlay />);
    });
    // Let one-time font readiness settle and schedule the first frame.
    await act(async () => {
      await Promise.resolve();
    });
    expect(rafQueue).toHaveLength(1);

    for (let frame = 1; frame <= 80; frame += 1) {
      now = frame * 16;
      const callback = rafQueue.shift();
      expect(callback).toBeDefined();
      await act(async () => {
        callback?.(now);
        await Promise.resolve();
      });
    }

    expect(painted[0]).toBe("05:00");
    expect(painted).toContain("04:59");
    expect(new Set(painted).size).toBeGreaterThan(1);
  });

  it("reports the link number and unknown OBS state in a regular browser", async () => {
    await renderOverlay(`?v=1&mode=countdown&duration=60&lid=${LINK_ID}`);

    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({
        linkId: LINK_ID,
        mode: "countdown",
        durationSeconds: 60,
        warningsCount: 0,
        obsStreaming: "unknown",
        obsRecording: "unknown",
      }),
    ]);
  });

  it("sends no length or ending message for a count up", async () => {
    await renderOverlay("?v=1&mode=countup&duration=60&end=message&message=SECRET");

    const [event] = captured("live_overlay_loaded");
    expect(event).toMatchObject({ mode: "countup", durationSeconds: null });
    expect(JSON.stringify(event)).not.toContain("SECRET");
  });

  it("keeps old links working and reports them without a number", async () => {
    await renderOverlay("?v=1&mode=countdown&duration=60");

    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({ linkId: null, warningsCount: 0 }),
    ]);
    const callback = rafQueue.shift();
    await act(async () => callback?.(0));
    expect(painted[0]).toBe("01:00");
  });

  it("reports one start per output when the page loaded before going live", async () => {
    installObs((callback) => callback({ streaming: false, recording: false }));
    await renderOverlay(`?lid=${LINK_ID}`);
    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({ obsStreaming: "inactive", obsRecording: "inactive" }),
    ]);
    expect(captured("live_overlay_streaming_started")).toEqual([]);

    await dispatchObs("obsStreamingStarted", "obsRecordingStarted");
    await dispatchObs("obsStreamingStopped", "obsStreamingStarted", "obsRecordingStarted");

    const payload = {
      linkId: LINK_ID,
      mode: "countdown",
      templateId: expect.any(String),
      preview: false,
    };
    expect(captured("live_overlay_streaming_started")).toEqual([payload]);
    expect(captured("live_overlay_recording_started")).toEqual([payload]);
    expect(captured("live_overlay_loaded")).toHaveLength(1);
  });

  it("does not repeat an output that was already active at load", async () => {
    installObs((callback) => callback({ streaming: true, recording: false }));
    await renderOverlay();
    await dispatchObs("obsStreamingStarted", "obsRecordingStarted");

    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({ obsStreaming: "active", obsRecording: "inactive" }),
    ]);
    expect(captured("live_overlay_streaming_started")).toEqual([]);
    expect(captured("live_overlay_recording_started")).toHaveLength(1);
  });

  it.each([
    ["OBS denies the page permission", (callback: (status: unknown) => void) => callback(null)],
    [
      "getStatus throws",
      () => {
        throw new Error("blocked");
      },
    ],
  ])("records unknown and still hears starts when %s", async (_name, getStatus) => {
    installObs(getStatus);
    await renderOverlay();
    await dispatchObs("obsStreamingStarted");

    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({ obsStreaming: "unknown", obsRecording: "unknown" }),
    ]);
    expect(captured("live_overlay_streaming_started")).toHaveLength(1);
  });

  it("stops waiting after a second when OBS never answers", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    installObs(() => undefined);
    await renderOverlay();
    expect(captured("live_overlay_loaded")).toEqual([]);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(captured("live_overlay_loaded")).toEqual([
      expect.objectContaining({ obsStreaming: "unknown", obsRecording: "unknown" }),
    ]);
  });

  it("stops listening after unmount", async () => {
    installObs((callback) => callback({ streaming: false, recording: false }));
    await renderOverlay();
    await act(async () => root.render(null));
    await dispatchObs("obsStreamingStarted");

    expect(captured("live_overlay_streaming_started")).toEqual([]);
  });

  it("keeps drawing the timer when analytics throws", async () => {
    vi.mocked(posthog.capture).mockImplementation(() => {
      throw new Error("analytics broken");
    });
    await renderOverlay("?v=1&mode=countdown&duration=60");
    await dispatchObs("obsStreamingStarted");

    const callback = rafQueue.shift();
    await act(async () => callback?.(0));
    expect(posthog.capture).toHaveBeenCalled();
    expect(painted[0]).toBe("01:00");
  });
});
