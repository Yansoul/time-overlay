// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import en from "@/content/root/en";
import type { ExportWorkerMessage, ExportWorkerRequest } from "@/lib/generator/export/job";
import { createVisibilityAwareWatchdog } from "@/lib/generator/export/watchdog";

const {
  trackEvent,
  downloadBlob,
  validateExportArtifact,
  exportWebmLocallyMock,
  lockReleaseMock,
  workerState,
} = vi.hoisted(() => ({
  trackEvent: vi.fn(),
  downloadBlob: vi.fn(),
  validateExportArtifact: vi.fn(async () => undefined),
  exportWebmLocallyMock: vi.fn(),
  lockReleaseMock: vi.fn(),
  workerState: {
    current: null as FakeWorker | null,
    terminatedCount: 0,
  },
}));

type FakeWorker = {
  onmessage: ((event: MessageEvent<ExportWorkerMessage>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  posted: ExportWorkerRequest[];
  postMessage: (message: ExportWorkerRequest) => void;
  terminate: () => void;
  emit: (message: ExportWorkerMessage) => void;
};

function createFakeWorker(): FakeWorker {
  const worker: FakeWorker = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    posted: [],
    postMessage(message) {
      worker.posted.push(message);
    },
    terminate() {
      workerState.terminatedCount += 1;
    },
    emit(message) {
      worker.onmessage?.({ data: message } as MessageEvent<ExportWorkerMessage>);
    },
  };
  workerState.current = worker;
  return worker;
}

vi.mock("@/lib/analytics/events", () => ({ trackEvent }));
vi.mock("@/lib/generator/export/png-sequence", () => ({ downloadBlob }));
vi.mock("@/lib/generator/export/artifact", () => ({ validateExportArtifact }));
vi.mock("@/lib/generator/export/font-assets", () => ({
  ensurePreviewFontsLoaded: async () => undefined,
}));
vi.mock("@/lib/generator/export/png-checkpoint", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/generator/export/png-checkpoint")>();
  return {
    ...actual,
    isPngCheckpointStoreAvailable: async () => true,
    listPngCheckpoints: async () => [],
  };
});
vi.mock("@/lib/generator/export/png-client", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/generator/export/png-client")>();
  return {
    ...actual,
    tryAcquirePngJobLock: async () => ({ release: lockReleaseMock }),
  };
});
vi.mock("@/lib/generator/export/runtime", () => ({
  createLazyExportRuntime: () => {
    let worker: FakeWorker | null = null;
    return {
      getExportWorker() {
        worker ??= createFakeWorker();
        return worker;
      },
      loadWebmExporter: async () => ({
        exportWebmLocally: exportWebmLocallyMock,
      }),
      terminateExportWorker() {
        worker?.terminate();
        worker = null;
      },
    };
  },
}));
vi.mock("@/lib/generator/feature-detection", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/generator/feature-detection")>();
  const support = {
    hasWorkerSupport: true,
    supportsPngSequence: true,
    supportsWebm: true,
    supportsWebmAudio: true,
    supportsVp9Alpha: false,
    supportsHevcAlpha: false,
    supportsMp4: true,
    supportsStreamingMp4: true,
  };
  return {
    ...actual,
    getCachedLocalExportSupport: () => support,
    getInitialLocalExportSupport: () => support,
    getLocalExportSupport: () => support,
    probeAlphaExportSupport: async () => ({
      supportsVp9Alpha: false,
      supportsHevcAlpha: false,
    }),
    probeMp4ExportSupport: async () => true,
  };
});

import { GeneratorShell } from "@/components/generator/generator-shell";

function setDocumentVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("createVisibilityAwareWatchdog", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("resets to a full grace period upon returning from hidden instead of firing on the 15s poll tail", () => {
    let visibility: DocumentVisibilityState = "visible";
    const listeners = new Set<() => void>();
    const onTimeout = vi.fn();

    const watchdog = createVisibilityAwareWatchdog({
      onTimeout,
      getVisibilityState: () => visibility,
      addVisibilityListener: (fn) => listeners.add(fn),
      removeVisibilityListener: (fn) => listeners.delete(fn),
    });

    watchdog.resetSession();
    watchdog.arm(120_000, "rendering:10:0:100");

    // Tab becomes hidden at t=10s and stays hidden for 184.9s.
    vi.advanceTimersByTime(10_000);
    visibility = "hidden";
    listeners.forEach((fn) => fn());

    // Advance past 120s + five 15s hidden polls -> t = 194.9s (100ms before poll at 195s).
    vi.advanceTimersByTime(184_900);
    expect(onTimeout).not.toHaveBeenCalled();

    // User switches back to visible 100ms before the 15s poll would fire.
    visibility = "visible";
    listeners.forEach((fn) => fn());

    // Advancing 100ms (or even 60s) must NOT trigger a premature stall.
    vi.advanceTimersByTime(60_000);
    expect(onTimeout).not.toHaveBeenCalled();

    // Only after a full 120s of visible silence does it time out, recording wasHidden=true.
    vi.advanceTimersByTime(60_000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(onTimeout).toHaveBeenCalledWith({ wasHidden: true });
    expect(listeners.size).toBe(0);
  });

  it("removes its visibility listener when cleared", () => {
    const listeners = new Set<() => void>();
    const watchdog = createVisibilityAwareWatchdog({
      onTimeout: vi.fn(),
      getVisibilityState: () => "visible",
      addVisibilityListener: (fn) => listeners.add(fn),
      removeVisibilityListener: (fn) => listeners.delete(fn),
    });
    watchdog.arm(60_000);
    expect(listeners.size).toBe(1);
    watchdog.clear();
    expect(listeners.size).toBe(0);
  });

  it("cannot be renewed indefinitely by repeated hide/show cycles without progress", () => {
    let visibility: DocumentVisibilityState = "visible";
    const listeners = new Set<() => void>();
    const onTimeout = vi.fn();

    const watchdog = createVisibilityAwareWatchdog({
      onTimeout,
      getVisibilityState: () => visibility,
      addVisibilityListener: (fn) => listeners.add(fn),
      removeVisibilityListener: (fn) => listeners.delete(fn),
    });

    watchdog.resetSession();
    watchdog.arm(120_000, "rendering:10:0:100");

    // Repeatedly stay visible 110s, hide 100ms, return visible (up to 60 cycles).
    // Cumulative visible silence must hit the bounded cap and fire.
    let cycles = 0;
    for (let i = 0; i < 60 && onTimeout.mock.calls.length === 0; i += 1) {
      cycles += 1;
      vi.advanceTimersByTime(110_000);
      if (onTimeout.mock.calls.length > 0) break;
      visibility = "hidden";
      listeners.forEach((fn) => fn());
      vi.advanceTimersByTime(100);
      visibility = "visible";
      listeners.forEach((fn) => fn());
    }

    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(onTimeout).toHaveBeenCalledWith({ wasHidden: true });
    expect(cycles).toBeLessThanOrEqual(2);
    expect(listeners.size).toBe(0);
  });
});

describe("GeneratorShell PNG cancel semantics, late-complete race, and watchdog telemetry", () => {
  let root: Root;
  let container: HTMLDivElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    setDocumentVisibility("visible");
    trackEvent.mockReset();
    downloadBlob.mockReset();
    validateExportArtifact.mockClear();
    exportWebmLocallyMock.mockReset();
    lockReleaseMock.mockReset();
    workerState.current = null;
    workerState.terminatedCount = 0;

    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <GeneratorShell hero={en.generatorHero} ui={en.generatorUi} />,
      );
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    setDocumentVisibility("visible");
    vi.useRealTimers();
  });

  async function startDefaultPngRun() {
    const startButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="start"]',
    )!;
    await act(async () => {
      startButton.click();
      await Promise.resolve();
      await Promise.resolve();
    });
    const preflightReq = workerState.current!.posted.find(
      (m) => m.kind === "png-preflight",
    ) as Extract<ExportWorkerRequest, { kind: "png-preflight" }>;
    expect(preflightReq).toBeDefined();

    await act(async () => {
      workerState.current!.emit({
        kind: "png-preflight-result",
        jobId: preflightReq.jobId,
        attemptId: preflightReq.attemptId,
        payload: {
          totalFrames: 900,
          frameNameWidth: 4,
          sampleCount: 12,
          estimatedArchiveBytes: 12_000_000,
          estimatedElapsedMs: 2_000,
          estimatedParts: 1,
          opfsWritable: true,
        },
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    const startReq = workerState.current!.posted.find(
      (m) => m.kind === "png-start",
    ) as Extract<ExportWorkerRequest, { kind: "png-start" }>;
    expect(startReq).toBeDefined();

    await act(async () => {
      workerState.current!.emit({
        kind: "png-progress",
        jobId: startReq.payload.jobId,
        attemptId: startReq.payload.attemptId,
        payload: {
          stage: "rendering",
          processedFrames: 90,
          committedFrames: 0,
          currentPart: 1,
          bytesWritten: 1_200_000,
        },
      });
    });

    return {
      jobId: startReq.payload.jobId,
      attemptId: startReq.payload.attemptId,
    };
  }

  it("reports export_cancelled cleanly when worker responds with png-cancelled", async () => {
    const { jobId, attemptId } = await startDefaultPngRun();
    const cancelButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;

    await act(async () => {
      cancelButton.click();
    });
    expect(
      workerState.current!.posted.some((m) => m.kind === "cancel-png"),
    ).toBe(true);

    await act(async () => {
      workerState.current!.emit({
        kind: "png-cancelled",
        jobId,
        attemptId,
        payload: { committedParts: [], resumeAvailable: false },
      });
      await Promise.resolve();
    });

    const cancelledEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(cancelledEvents).toHaveLength(1);
    expect(failedEvents).toHaveLength(0);
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.png.cancelledMessage,
    );
    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.png.errorMessages.pngWriteFailed,
    );
  });

  it("treats PNG cancel grace timeout as export_cancelled (never exportWorkerStalled or pngWriteFailed)", async () => {
    await startDefaultPngRun();
    const cancelButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;

    await act(async () => {
      cancelButton.click();
    });

    // Worker fails to respond within PNG_CANCEL_GRACE_MS (5_000ms).
    await act(async () => {
      vi.advanceTimersByTime(5_100);
      await Promise.resolve();
    });

    const cancelledEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(cancelledEvents).toHaveLength(1);
    expect(cancelledEvents[0][1]).toMatchObject({
      outputMode: "memory",
      cancelTimedOut: true,
    });
    expect(failedEvents).toHaveLength(0);
    expect(workerState.terminatedCount).toBe(1);
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.png.cancelledMessage,
    );
    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.png.errorMessages.pngWriteFailed,
    );
  });

  it("does not trigger auto-download or export_completed when a late png-complete arrives after Cancel", async () => {
    const { jobId, attemptId } = await startDefaultPngRun();
    const cancelButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;

    await act(async () => {
      cancelButton.click();
    });

    // Worker finishes before reading cancel-png and posts png-complete.
    await act(async () => {
      workerState.current!.emit({
        kind: "png-complete",
        jobId,
        attemptId,
        payload: {
          outputMode: "memory",
          parts: [
            {
              partNumber: 1,
              fileName: "timer-part-001.zip",
              firstFrameIndex: 0,
              nextFrameIndex: 900,
              bytes: 1024,
              entryCount: 901,
              directoryDigest: "a".repeat(64),
              directoryOffset: 900,
              directorySize: 124,
              frameNameWidth: 4,
            },
          ],
          totalFrames: 900,
          totalBytes: 1024,
          blob: new Blob([new Uint8Array([1, 2, 3])], {
            type: "application/zip",
          }),
        },
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(downloadBlob).not.toHaveBeenCalled();
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_completed"),
    ).toHaveLength(0);
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_generated"),
    ).toHaveLength(0);
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);
    const cancelledEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    expect(cancelledEvents).toHaveLength(1);
    expect(cancelledEvents[0][1]).toMatchObject({
      lateComplete: true,
      outputMode: "memory",
    });
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.png.cancelledMessage,
    );
  });

  it("grants a fresh watchdog window after hidden -> visible and reports enriched PNG stall diagnostics", async () => {
    await startDefaultPngRun();

    // Hide the tab for 150s (past the 120s watchdog + two 15s background polls).
    await act(async () => {
      setDocumentVisibility("hidden");
      vi.advanceTimersByTime(149_900);
    });
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);

    // Return to foreground 100ms before the next 15s poll would fire.
    await act(async () => {
      setDocumentVisibility("visible");
      vi.advanceTimersByTime(60_000);
    });
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);

    // After a full 120s of visible silence, watchdog fires with rich diagnostics.
    await act(async () => {
      vi.advanceTimersByTime(60_100);
    });
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(failedEvents).toHaveLength(1);
    expect(failedEvents[0][1]).toMatchObject({
      errorCode: "exportWorkerStalled",
      stallSource: "png_run_watchdog",
      outputMode: "memory",
      committedFrames: 0,
      partCount: 0,
      visibilityState: "visible",
      wasHiddenDuringExport: true,
    });
  });

  it("protects non-PNG worker watchdog (MP4) across hidden -> visible and reports worker_watchdog stallSource", async () => {
    const mp4Radio = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"][name="format"]')].find(
      (input) => input.closest("label")?.textContent?.includes("MP4"),
    )!;
    expect(mp4Radio).toBeDefined();

    await act(async () => {
      mp4Radio.click();
    });

    const startButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="start"]',
    )!;
    await act(async () => {
      startButton.click();
      await Promise.resolve();
    });
    expect(
      workerState.current!.posted.some((m) => m.kind === "export-mp4"),
    ).toBe(true);

    // Hide past 60s watchdog + two 15s polls (89.9s), then return to visible.
    await act(async () => {
      setDocumentVisibility("hidden");
      vi.advanceTimersByTime(89_900);
    });
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);

    await act(async () => {
      setDocumentVisibility("visible");
      vi.advanceTimersByTime(30_000);
    });
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);

    // Full 60s visible silence triggers worker_watchdog.
    await act(async () => {
      vi.advanceTimersByTime(30_100);
    });
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(failedEvents).toHaveLength(1);
    expect(failedEvents[0][1]).toMatchObject({
      errorCode: "exportWorkerStalled",
      stallSource: "worker_watchdog",
      visibilityState: "visible",
      wasHiddenDuringExport: true,
    });
  });

  it("reports export_cancelled (not export_failed) when png-error arrives while cancelling", async () => {
    const { jobId, attemptId } = await startDefaultPngRun();
    const cancelButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;

    await act(async () => {
      cancelButton.click();
    });

    await act(async () => {
      workerState.current!.emit({
        kind: "png-error",
        jobId,
        attemptId,
        payload: {
          errorCode: "pngWriteFailed",
          recoverable: false,
          committedParts: [],
          message: "disk write failed while stopping",
        },
      });
      await Promise.resolve();
    });

    const cancelledEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(cancelledEvents).toHaveLength(1);
    expect(cancelledEvents[0][1]).toMatchObject({
      outputMode: "memory",
      cancelErrorCode: "pngWriteFailed",
    });
    expect(failedEvents).toHaveLength(0);
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.png.cancelledMessage,
    );
    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.png.errorMessages.pngWriteFailed,
    );
  });

  it("reports export_cancelled (not export_failed) when worker.onerror or onmessageerror fires while cancelling", async () => {
    await startDefaultPngRun();
    const cancelButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;

    await act(async () => {
      cancelButton.click();
    });

    await act(async () => {
      workerState.current!.onerror?.({
        preventDefault: () => undefined,
      } as unknown as ErrorEvent);
      await Promise.resolve();
    });

    const cancelledEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    const failedEvents = trackEvent.mock.calls.filter(
      ([name]) => name === "export_failed",
    );
    expect(cancelledEvents).toHaveLength(1);
    expect(cancelledEvents[0][1]).toMatchObject({
      outputMode: "memory",
      cancelErrorCode: "exportWorkerCrashed",
    });
    expect(failedEvents).toHaveLength(0);
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.png.cancelledMessage,
    );
    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.png.errorMessages.pngFailedUnexpectedly,
    );

    // Repeat for onmessageerror.
    trackEvent.mockReset();
    await startDefaultPngRun();
    const cancelButton2 = container.querySelector<HTMLButtonElement>(
      '[data-export-action="cancel"]',
    )!;
    await act(async () => {
      cancelButton2.click();
    });
    await act(async () => {
      workerState.current!.onmessageerror?.({} as MessageEvent);
      await Promise.resolve();
    });
    const cancelled2 = trackEvent.mock.calls.filter(
      ([name]) => name === "export_cancelled",
    );
    expect(cancelled2).toHaveLength(1);
    expect(cancelled2[0][1]).toMatchObject({
      cancelErrorCode: "exportWorkerMessageUnreadable",
    });
    expect(
      trackEvent.mock.calls.filter(([name]) => name === "export_failed"),
    ).toHaveLength(0);
  });

  it("releases the PNG Web Lock when GeneratorShell unmounts mid-export", async () => {
    const startButton = container.querySelector<HTMLButtonElement>(
      '[data-export-action="start"]',
    )!;
    await act(async () => {
      startButton.click();
      await Promise.resolve();
      await Promise.resolve();
    });
    const preflightReq = workerState.current!.posted.find(
      (m) => m.kind === "png-preflight",
    ) as Extract<ExportWorkerRequest, { kind: "png-preflight" }>;

    // Return >128 MiB estimated size so auto-route picks OPFS (which acquires a Web Lock).
    await act(async () => {
      workerState.current!.emit({
        kind: "png-preflight-result",
        jobId: preflightReq.jobId,
        attemptId: preflightReq.attemptId,
        payload: {
          totalFrames: 900,
          frameNameWidth: 4,
          sampleCount: 12,
          estimatedArchiveBytes: 200 * 1024 * 1024,
          estimatedElapsedMs: 5_000,
          estimatedParts: 1,
          opfsWritable: true,
        },
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      workerState.current!.posted.some((m) => m.kind === "png-start"),
    ).toBe(true);
    expect(lockReleaseMock).not.toHaveBeenCalled();

    // Unmount simulating client-side route navigation.
    await act(async () => {
      root.unmount();
    });
    expect(lockReleaseMock).toHaveBeenCalledTimes(1);
  });

  it("does not leak prior MP4 wasHiddenDuringExport into a subsequent plain WebM failure", async () => {
    // 1. Run an MP4 export that goes hidden and stalls (sets workerWatchdog wasHidden = true).
    const mp4Radio = [
      ...container.querySelectorAll<HTMLInputElement>(
        'input[type="radio"][name="format"]',
      ),
    ].find((input) => input.closest("label")?.textContent?.includes("MP4"))!;
    await act(async () => {
      mp4Radio.click();
    });
    await act(async () => {
      container
        .querySelector<HTMLButtonElement>('[data-export-action="start"]')!
        .click();
      await Promise.resolve();
    });
    await act(async () => {
      setDocumentVisibility("hidden");
      vi.advanceTimersByTime(10_000);
      setDocumentVisibility("visible");
      vi.advanceTimersByTime(60_100);
    });
    const mp4Failed = trackEvent.mock.calls.find(
      ([name]) => name === "export_failed",
    );
    expect(mp4Failed?.[1]).toMatchObject({
      format: "mp4",
      wasHiddenDuringExport: true,
    });

    // 2. Now run a plain WebM export while visible that fails with webmRecorderFailed.
    trackEvent.mockReset();
    exportWebmLocallyMock.mockRejectedValueOnce(
      Object.assign(new Error("MediaRecorder failed"), {
        code: "webmRecorderFailed",
      }),
    );
    const webmRadio = [
      ...container.querySelectorAll<HTMLInputElement>(
        'input[type="radio"][name="format"]',
      ),
    ].find((input) => input.closest("label")?.textContent?.includes("WebM"))!;
    await act(async () => {
      webmRadio.click();
    });
    await act(async () => {
      container
        .querySelector<HTMLButtonElement>('[data-export-action="start"]')!
        .click();
      await Promise.resolve();
      await Promise.resolve();
    });

    const webmFailed = trackEvent.mock.calls.find(
      ([name]) => name === "export_failed",
    );
    expect(webmFailed?.[1]).toMatchObject({
      format: "webm",
      errorCode: "webmRecorderFailed",
      visibilityState: "visible",
    });
    expect(webmFailed?.[1]).not.toHaveProperty("wasHiddenDuringExport");
  });
});
