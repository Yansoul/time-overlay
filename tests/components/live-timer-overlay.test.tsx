// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/"}
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fontState = vi.hoisted(() => ({
  promise: Promise.resolve(),
}));
vi.mock("@/lib/generator/export/font-assets", () => ({
  ensurePreviewFontsLoaded: () => fontState.promise,
}));

import { LiveTimerOverlay } from "@/components/live/live-timer-overlay";
import { PRO_SIGNATURE_TEMPLATE_IDS } from "@/lib/generator/templates";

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
// Same shape as a real license; not a real one.
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const OBS_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.7871.252 OBS/33.0.1 Safari/537.36";
const TIKTOK_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) TikTokLIVEStudio/1.41.2 Chrome/142.0.7444.48 Electron/39.5.1-rc.2 TTElectron/39.5.1-rc.2 Safari/537.36";

type ObsWindow = Window & { obsstudio?: unknown };

function installObs(getStatus: (callback: (status: unknown) => void) => void) {
  (window as ObsWindow).obsstudio = { getStatus };
}

async function dispatchObs(...names: string[]) {
  await act(async () => {
    for (const name of names) {
      window.dispatchEvent(new CustomEvent(name, { detail: null }));
    }
  });
}

/** Properties of each pvuv event with this name, in order. */
function sent(event: string) {
  return vi
    .mocked(window.pvuv!)
    .mock.calls.filter(([kind, name]) => kind === "event" && name === event)
    .map(([, , properties]) => properties as Record<string, unknown> | undefined);
}

async function renderOverlay(search = "") {
  window.history.replaceState({}, "", `/live${search}`);
  await act(async () => {
    root.render(<LiveTimerOverlay />);
  });
}

describe("LiveTimerOverlay", () => {
  beforeEach(() => {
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
    window.history.replaceState({}, "", "/");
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

  it("keeps old links without a link number working", async () => {
    await renderOverlay("?v=1&mode=countdown&duration=60");

    const callback = rafQueue.shift();
    await act(async () => callback?.(0));
    expect(painted[0]).toBe("01:00");
  });

  it("sends nothing to pvuv outside the production build", async () => {
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    await renderOverlay(`?lid=${LINK_ID}`);

    expect(window.pvuv).not.toHaveBeenCalled();
    expect(document.querySelector('script[src^="https://www.pvuv.ai/"]')).toBeNull();
    delete window.pvuv;
  });

  describe("pvuv events", () => {
    beforeEach(() => {
      vi.stubEnv("NODE_ENV", "production");
      window.pvuv = vi.fn<(...args: unknown[]) => void>();
    });

    afterEach(() => {
      vi.unstubAllEnvs();
      delete window.pvuv;
      delete (window as ObsWindow).obsstudio;
      vi.useRealTimers();
    });

    it("reports the link number, the client and unknown OBS state in a regular browser", async () => {
      await renderOverlay(`?v=1&mode=countdown&duration=60&lid=${LINK_ID}`);

      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({
          linkId: LINK_ID,
          client: "browser",
          mode: "countdown",
          durationSeconds: 60,
          warningsCount: 0,
          hasLicense: false,
          preview: false,
          obsStreaming: "unknown",
          obsRecording: "unknown",
        }),
      ]);
      expect(document.querySelector('script[src="https://www.pvuv.ai/f.js"]')).not.toBeNull();
    });

    it("tells OBS and TikTok LIVE Studio apart by their user agent", async () => {
      const userAgent = vi.spyOn(navigator, "userAgent", "get");
      userAgent.mockReturnValue(OBS_USER_AGENT);
      await renderOverlay(`?lid=${LINK_ID}`);
      await act(async () => root.render(null));
      userAgent.mockReturnValue(TIKTOK_USER_AGENT);
      await renderOverlay(`?lid=${LINK_ID}`);

      expect(sent("live_overlay_loaded").map((event) => event?.client)).toEqual([
        "obs",
        "tiktok_live_studio",
      ]);
    });

    it("sends no length, ending message or license", async () => {
      await renderOverlay(
        `?v=1&mode=countup&duration=60&end=message&message=SECRET&license=${LICENSE}`,
      );

      const [event] = sent("live_overlay_loaded");
      expect(event).toMatchObject({ mode: "countup", hasLicense: true });
      expect(event?.durationSeconds).toBeUndefined();
      const everything = JSON.stringify(vi.mocked(window.pvuv!).mock.calls);
      expect(everything).not.toContain("SECRET");
      expect(everything).not.toContain(LICENSE);
      expect(everything).not.toContain("license=");
    });

    it("keeps old links working and reports them without a number", async () => {
      await renderOverlay("?v=1&mode=countdown&duration=60");

      const [event] = sent("live_overlay_loaded");
      expect(event).toMatchObject({ warningsCount: 0, client: "browser" });
      expect(event?.linkId).toBeUndefined();
      expect(JSON.stringify(event)).not.toContain("linkId");
      const callback = rafQueue.shift();
      await act(async () => callback?.(0));
      expect(painted[0]).toBe("01:00");
    });

    it("reports a Pro link once its license check settles", async () => {
      let settle: (response: Response) => void = () => undefined;
      vi.stubGlobal(
        "fetch",
        vi.fn(() => new Promise<Response>((resolve) => (settle = resolve))),
      );
      const proTemplate = PRO_SIGNATURE_TEMPLATE_IDS[0];
      await renderOverlay(`?template=${proTemplate}&license=${LICENSE}&lid=${LINK_ID}`);
      expect(sent("live_overlay_loaded")).toEqual([]);

      await act(async () => {
        settle(Response.json({ valid: false }));
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({
          linkId: LINK_ID,
          requestedTemplateId: proTemplate,
          hasLicense: true,
        }),
      ]);
      expect(sent("live_overlay_loaded")[0]?.templateId).not.toBe(proTemplate);
    });

    it("still reports a Pro link after three seconds when its license check hangs", async () => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      vi.stubGlobal(
        "fetch",
        vi.fn(() => new Promise<Response>(() => undefined)),
      );
      const proTemplate = PRO_SIGNATURE_TEMPLATE_IDS[0];
      await renderOverlay(`?template=${proTemplate}&license=${LICENSE}&lid=${LINK_ID}`);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2999);
      });
      expect(sent("live_overlay_loaded")).toEqual([]);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });
      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({
          linkId: LINK_ID,
          templateId: proTemplate,
          requestedTemplateId: proTemplate,
          hasLicense: true,
        }),
      ]);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(10_000);
      });
      expect(sent("live_overlay_loaded")).toHaveLength(1);
    });

    it("reports one start per output when the page loaded before going live", async () => {
      installObs((callback) => callback({ streaming: false, recording: false }));
      await renderOverlay(`?lid=${LINK_ID}`);
      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({ obsStreaming: "inactive", obsRecording: "inactive" }),
      ]);
      expect(sent("live_overlay_streaming_started")).toEqual([]);

      await dispatchObs("obsStreamingStarted", "obsRecordingStarted");
      await dispatchObs("obsStreamingStopped", "obsStreamingStarted", "obsRecordingStarted");

      const payload = {
        linkId: LINK_ID,
        mode: "countdown",
        templateId: expect.any(String),
        preview: false,
      };
      expect(sent("live_overlay_streaming_started")).toEqual([payload]);
      expect(sent("live_overlay_recording_started")).toEqual([payload]);
      expect(sent("live_overlay_loaded")).toHaveLength(1);
    });

    it("keeps a start that happens while OBS has not answered yet", async () => {
      let answer: (status: unknown) => void = () => undefined;
      installObs((callback) => {
        answer = callback;
      });
      await renderOverlay(`?lid=${LINK_ID}`);
      await dispatchObs("obsStreamingStarted");
      expect(sent("live_overlay_streaming_started")).toEqual([]);

      await act(async () => {
        answer({ streaming: true, recording: false });
      });
      await dispatchObs("obsRecordingStarted");

      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({ obsStreaming: "active", obsRecording: "inactive" }),
      ]);
      expect(sent("live_overlay_streaming_started")).toEqual([
        expect.objectContaining({ linkId: LINK_ID }),
      ]);
      expect(sent("live_overlay_recording_started")).toHaveLength(1);
    });

    it("does not repeat an output that was already active at load", async () => {
      installObs((callback) => callback({ streaming: true, recording: false }));
      await renderOverlay();
      await dispatchObs("obsStreamingStarted", "obsRecordingStarted");

      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({ obsStreaming: "active", obsRecording: "inactive" }),
      ]);
      expect(sent("live_overlay_streaming_started")).toEqual([]);
      expect(sent("live_overlay_recording_started")).toHaveLength(1);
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

      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({ obsStreaming: "unknown", obsRecording: "unknown" }),
      ]);
      expect(sent("live_overlay_streaming_started")).toHaveLength(1);
    });

    it("stops waiting after a second when OBS never answers", async () => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      installObs(() => undefined);
      await renderOverlay();
      expect(sent("live_overlay_loaded")).toEqual([]);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
      expect(sent("live_overlay_loaded")).toEqual([
        expect.objectContaining({ obsStreaming: "unknown", obsRecording: "unknown" }),
      ]);
    });

    it("stops listening after unmount", async () => {
      installObs((callback) => callback({ streaming: false, recording: false }));
      await renderOverlay();
      await act(async () => root.render(null));
      await dispatchObs("obsStreamingStarted");

      expect(sent("live_overlay_streaming_started")).toEqual([]);
    });

    it("keeps drawing the timer when analytics throws", async () => {
      window.pvuv = vi.fn<(...args: unknown[]) => void>(() => {
        throw new Error("analytics broken");
      });
      await renderOverlay("?v=1&mode=countdown&duration=60");
      await dispatchObs("obsStreamingStarted");

      const callback = rafQueue.shift();
      await act(async () => callback?.(0));
      expect(window.pvuv).toHaveBeenCalled();
      expect(painted[0]).toBe("01:00");
    });
  });
});
