import { unzipSync } from "fflate";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createGeneratorSettings } from "@/lib/generator/defaults";
import {
  getExportFrameDisplayText,
} from "@/lib/generator/export/frame-drawer";
import type { ExportWorkerMessage } from "@/lib/generator/export/job";
import {
  PNG_RENDERER_VERSION,
  type PngStartPayload,
} from "@/lib/generator/export/png-contract";
import {
  createWorkerEventLoopYielder,
  runPngExport,
  type PngEngineContext,
} from "@/lib/generator/export/png-engine";
import { encodePalettePng } from "@/lib/generator/export/png-palette";
import type { TimerDirection, TimerDisplayFormat } from "@/lib/generator/types";

/**
 * In-memory OPFS directory with synchronous SyncAccessHandle, matching real
 * browser OPFS worker behaviour where `access.write()` never yields a macrotask.
 */
class SyncOpfsFile {
  bytes = new Uint8Array(0);
}

class SyncOpfsDirectory {
  readonly files = new Map<string, SyncOpfsFile>();
  readonly directories = new Map<string, SyncOpfsDirectory>();
  constructor(readonly name: string) {}

  async getFileHandle(name: string, options?: { create?: boolean }) {
    let file = this.files.get(name);
    if (!file) {
      if (!options?.create) {
        throw new DOMException("missing", "NotFoundError");
      }
      file = new SyncOpfsFile();
      this.files.set(name, file);
    }
    return {
      name,
      async getFile() {
        return new File([Uint8Array.from(file!.bytes)], name);
      },
      async createWritable() {
        let buffer = new Uint8Array(0);
        return {
          async write(data: Uint8Array | string) {
            const next =
              typeof data === "string"
                ? new TextEncoder().encode(data)
                : data;
            const merged = new Uint8Array(buffer.length + next.length);
            merged.set(buffer);
            merged.set(next, buffer.length);
            buffer = merged;
          },
          async close() {
            file!.bytes = Uint8Array.from(buffer);
          },
          async abort() {
            file!.bytes = new Uint8Array(0);
          },
        };
      },
      async createSyncAccessHandle() {
        let chunks: Uint8Array[] = [];
        let total = 0;
        return {
          write(data: Uint8Array) {
            const copy = Uint8Array.from(data);
            chunks.push(copy);
            total += copy.byteLength;
            return copy.byteLength;
          },
          flush() {
            const merged = new Uint8Array(total);
            let offset = 0;
            for (const chunk of chunks) {
              merged.set(chunk, offset);
              offset += chunk.byteLength;
            }
            file!.bytes = merged;
          },
          close() {
            chunks = [];
          },
        };
      },
    } as unknown as FileSystemFileHandle;
  }

  async getDirectoryHandle(name: string, options?: { create?: boolean }) {
    let dir = this.directories.get(name);
    if (!dir) {
      if (!options?.create) {
        throw new DOMException("missing", "NotFoundError");
      }
      dir = new SyncOpfsDirectory(name);
      this.directories.set(name, dir);
    }
    return dir as unknown as FileSystemDirectoryHandle;
  }

  async removeEntry(name: string) {
    if (!this.files.delete(name) && !this.directories.delete(name)) {
      throw new DOMException("missing", "NotFoundError");
    }
  }

  async *keys() {
    for (const name of this.files.keys()) yield name;
    for (const name of this.directories.keys()) yield name;
  }
}

function makeTinyPngForText(text: string): Uint8Array<ArrayBuffer> {
  const width = 8;
  const height = 4;
  const rgba = new Uint8ClampedArray(width * height * 4);
  let seed = 0;
  for (let i = 0; i < text.length; i += 1) {
    seed = (seed * 31 + text.charCodeAt(i)) & 0xff;
  }
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = seed;
    rgba[i + 1] = (seed ^ 0x55) & 0xff;
    rgba[i + 2] = 200;
    rgba[i + 3] = 255;
  }
  return encodePalettePng(rgba, width, height);
}

describe("createWorkerEventLoopYielder", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("yields to macrotasks via a reusable MessageChannel and cleans up on close", async () => {
    const yielder = createWorkerEventLoopYielder();
    try {
      const order: string[] = [];
      let timerRan = false;
      setTimeout(() => {
        timerRan = true;
        order.push("timer");
      }, 0);
      queueMicrotask(() => {
        order.push("microtask");
      });

      await yielder.yieldToEventLoop();
      order.push("after-yield-1");
      // A second yield on the same reused channel still works cleanly.
      await yielder.yieldToEventLoop();
      order.push("after-yield-2");

      // Microtask must have flushed before the macrotask yield resolved, and
      // yielding did not starve the event loop (timer runs promptly).
      expect(order[0]).toBe("microtask");
      expect(order).toContain("after-yield-1");
      expect(order).toContain("after-yield-2");
      if (!timerRan) {
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      expect(timerRan).toBe(true);
    } finally {
      yielder.close();
    }
  });

  it("falls back to setTimeout when MessageChannel is unavailable", async () => {
    vi.stubGlobal("MessageChannel", undefined);
    const yielder = createWorkerEventLoopYielder();
    let timerRan = false;
    setTimeout(() => {
      timerRan = true;
    }, 0);
    await yielder.yieldToEventLoop();
    expect(timerRan).toBe(true);
    yielder.close();
  });
});

describe("PNG export macrotask yield, cancellation, preview-ack, and frame caching", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("yields to macrotasks in memory mode so an async cancel stops within a few frames", async () => {
    const settings = createGeneratorSettings({
      timer: { durationSeconds: 20 },
      export: { format: "png-sequence", fps: 30 },
    });
    const messages: ExportWorkerMessage[] = [];
    let cancelled = false;
    let encodedFrames = 0;

    // Schedule cancellation as a real macrotask (just like Worker.onmessage).
    setTimeout(() => {
      cancelled = true;
    }, 0);

    const context: PngEngineContext = {
      jobId: "job-memory-cancel",
      attemptId: "attempt-1",
      post: (message) => messages.push(message),
      isCancelled: () => cancelled,
      isPreviewAllowed: () => false,
      onPreviewPosted: () => undefined,
    };

    const payload: PngStartPayload = {
      jobId: "job-memory-cancel",
      attemptId: "attempt-1",
      settings,
      rendererVersion: PNG_RENDERER_VERSION,
      outputMode: "memory",
      enablePreview: false,
    };

    await runPngExport(context, payload, false, {
      encodeFrame: async (frameIndex) => {
        encodedFrames += 1;
        // Burn a tiny bit of synchronous time so cancellation arrives mid-run.
        const start = performance.now();
        while (performance.now() - start < 2) {
          // busy wait
        }
        return new Uint8Array([frameIndex & 0xff, 1, 2, 3]);
      },
    });

    expect(messages.at(-1)?.kind).toBe("png-cancelled");
    expect(messages.some((m) => m.kind === "png-complete")).toBe(false);
    expect(encodedFrames).toBeLessThan(100);
  });

  it("yields to macrotasks in OPFS sync-handle mode so an async cancel stops cleanly", async () => {
    const opfsRoot = new SyncOpfsDirectory("opfs-root");
    vi.stubGlobal("navigator", {
      storage: {
        getDirectory: async () => opfsRoot as unknown as FileSystemDirectoryHandle,
      },
    });

    const settings = createGeneratorSettings({
      timer: { durationSeconds: 20 },
      export: { format: "png-sequence", fps: 30 },
    });
    const messages: ExportWorkerMessage[] = [];
    let cancelled = false;
    let encodedFrames = 0;

    setTimeout(() => {
      cancelled = true;
    }, 0);

    const context: PngEngineContext = {
      jobId: "job-opfs-cancel",
      attemptId: "attempt-1",
      post: (message) => messages.push(message),
      isCancelled: () => cancelled,
      isPreviewAllowed: () => false,
      onPreviewPosted: () => undefined,
    };

    const payload: PngStartPayload = {
      jobId: "job-opfs-cancel",
      attemptId: "attempt-1",
      settings,
      rendererVersion: PNG_RENDERER_VERSION,
      outputMode: "opfs",
      enablePreview: false,
    };

    await runPngExport(context, payload, false, {
      encodeFrame: async (frameIndex) => {
        encodedFrames += 1;
        const start = performance.now();
        while (performance.now() - start < 2) {
          // busy wait
        }
        return new Uint8Array([frameIndex & 0xff, 4, 5, 6]);
      },
      persistCheckpoint: async () => undefined,
    });

    expect(messages.at(-1)?.kind).toBe("png-cancelled");
    expect(messages.some((m) => m.kind === "png-complete")).toBe(false);
    expect(encodedFrames).toBeLessThan(100);
  });

  it("delivers macrotask png-preview-ack in memory mode so Live Preview updates beyond frame 0", async () => {
    const settings = createGeneratorSettings({
      timer: { durationSeconds: 5 },
      export: { format: "png-sequence", fps: 30 },
    });
    const previewFrames: number[] = [];
    let previewPending = false;

    const context: PngEngineContext = {
      jobId: "job-preview-ack",
      attemptId: "attempt-1",
      post: () => undefined,
      isCancelled: () => false,
      isPreviewAllowed: () => !previewPending,
      onPreviewPosted: () => {
        previewPending = true;
      },
    };

    const payload: PngStartPayload = {
      jobId: "job-preview-ack",
      attemptId: "attempt-1",
      settings,
      rendererVersion: PNG_RENDERER_VERSION,
      outputMode: "memory",
      enablePreview: true,
    };

    await runPngExport(context, payload, false, {
      encodeFrame: async (frameIndex) => {
        const start = performance.now();
        while (performance.now() - start < 4) {
          // Simulate ~4ms per frame so 150 frames span > 600ms (> 2 preview intervals)
        }
        return new Uint8Array([frameIndex & 0xff, 9, 8, 7]);
      },
      emitPreview: async (frameIndex) => {
        if (!context.isPreviewAllowed()) {
          return;
        }
        previewFrames.push(frameIndex);
        context.onPreviewPosted();
        // Host sends png-preview-ack back as an async macrotask.
        setTimeout(() => {
          previewPending = false;
        }, 0);
      },
    });

    // Frame 0 + at least one subsequent preview after png-preview-ack was consumed.
    expect(previewFrames.length).toBeGreaterThanOrEqual(2);
    expect(previewFrames.at(-1)!).toBeGreaterThan(1);
  });

  it.each<{ direction: TimerDirection; displayFormat: TimerDisplayFormat }>([
    { direction: "countdown", displayFormat: "mm:ss" },
    { direction: "countup", displayFormat: "mm:ss" },
    { direction: "countdown", displayFormat: "hh:mm:ss" },
    { direction: "countup", displayFormat: "ss" },
  ])(
    "caches identical intra-second PNG bytes ($direction / $displayFormat) and emits a 100% byte-identical ZIP",
    async ({ direction, displayFormat }) => {
      const settings = createGeneratorSettings({
        timer: { durationSeconds: 3, direction, displayFormat },
        export: { format: "png-sequence", fps: 30 },
      });
      const payload: PngStartPayload = {
        jobId: `job-cache-${direction}-${displayFormat.replaceAll(":", "")}`,
        attemptId: "attempt-1",
        settings,
        rendererVersion: PNG_RENDERER_VERSION,
        outputMode: "memory",
        enablePreview: false,
      };

      let cachedEncodeCalls = 0;
      const cachedMessages: ExportWorkerMessage[] = [];
      await runPngExport(
        {
          jobId: payload.jobId,
          attemptId: payload.attemptId,
          post: (message) => cachedMessages.push(message),
          isCancelled: () => false,
          isPreviewAllowed: () => false,
          onPreviewPosted: () => undefined,
        },
        payload,
        false,
        {
          encodeCanvasFrame: (frameIndex) => {
            cachedEncodeCalls += 1;
            const text = getExportFrameDisplayText(settings, frameIndex, 30);
            return makeTinyPngForText(text);
          },
        },
      );

      let uncachedEncodeCalls = 0;
      const uncachedMessages: ExportWorkerMessage[] = [];
      await runPngExport(
        {
          jobId: payload.jobId,
          attemptId: payload.attemptId,
          post: (message) => uncachedMessages.push(message),
          isCancelled: () => false,
          isPreviewAllowed: () => false,
          onPreviewPosted: () => undefined,
        },
        payload,
        false,
        {
          encodeFrame: async (frameIndex) => {
            uncachedEncodeCalls += 1;
            const text = getExportFrameDisplayText(settings, frameIndex, 30);
            return makeTinyPngForText(text);
          },
        },
      );

      // 3 seconds at 30fps -> 3 unique encodes vs 90 uncached encodes.
      expect(cachedEncodeCalls).toBe(3);
      expect(uncachedEncodeCalls).toBe(90);

      const cachedComplete = cachedMessages.find(
        (m) => m.kind === "png-complete",
      );
      const uncachedComplete = uncachedMessages.find(
        (m) => m.kind === "png-complete",
      );
      expect(cachedComplete?.kind).toBe("png-complete");
      expect(uncachedComplete?.kind).toBe("png-complete");

      const cachedBytes = new Uint8Array(
        await (
          cachedComplete as Extract<
            ExportWorkerMessage,
            { kind: "png-complete" }
          >
        ).payload.blob!.arrayBuffer(),
      );
      const uncachedBytes = new Uint8Array(
        await (
          uncachedComplete as Extract<
            ExportWorkerMessage,
            { kind: "png-complete" }
          >
        ).payload.blob!.arrayBuffer(),
      );

      // Exact byte-for-byte equality across all 90 PNG files inside the archive.
      const cachedFiles = unzipSync(cachedBytes);
      const uncachedFiles = unzipSync(uncachedBytes);
      expect(Object.keys(cachedFiles)).toEqual(Object.keys(uncachedFiles));
      expect(
        Object.keys(cachedFiles).filter((name) => name.endsWith(".png")),
      ).toHaveLength(90);
      for (const name of Object.keys(cachedFiles)) {
        expect(cachedFiles[name], name).toEqual(uncachedFiles[name]);
      }

      // Throttled progress: 90 fast cached frames must not flood 90+ writing ticks.
      const progressEvents = cachedMessages.filter(
        (m) => m.kind === "png-progress",
      );
      expect(progressEvents.length).toBeLessThan(20);
    },
  );
});
