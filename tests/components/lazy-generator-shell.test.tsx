// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import enRootPageContent from "@/content/root/en";
import {
  getCachedLocalExportSupport,
  resetLocalExportSupportCache,
  warmLocalExportSupport,
} from "@/lib/generator/feature-detection";

type DynamicOptions = {
  ssr?: boolean;
  loading?: () => React.ReactElement | null;
};

const dynamicHarness = vi.hoisted(() => ({
  capturedOptions: null as DynamicOptions | null,
  loaded: false,
  receivedProps: null as Record<string, unknown> | null,
}));

vi.mock("next/dynamic", () => ({
  default: (_loader: unknown, options?: DynamicOptions) => {
    dynamicHarness.capturedOptions = options ?? null;
    return function MockDynamicGeneratorShell(props: Record<string, unknown>) {
      dynamicHarness.receivedProps = props;
      if (!dynamicHarness.loaded) {
        return options?.loading ? options.loading() : null;
      }
      return React.createElement(
        "div",
        { "data-testid": "mock-loaded-generator-workspace" },
        "interactive-generator-shell",
      );
    };
  },
}));

import { GeneratorShell } from "@/components/generator/generator-shell";
import { GeneratorShellFrame } from "@/components/site/generator-shell-frame";
import {
  GeneratorWorkspaceFallback,
  LazyGeneratorShell,
} from "@/components/site/lazy-generator-shell";

let root: Root;
let container: HTMLDivElement;

describe("LazyGeneratorShell CLS regression locks (TM-7)", () => {
  beforeEach(() => {
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    dynamicHarness.loaded = false;
    dynamicHarness.receivedProps = null;
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    resetLocalExportSupportCache();
    vi.restoreAllMocks();
  });

  it("configures next/dynamic with ssr: false and a non-null structural loading fallback", () => {
    expect(dynamicHarness.capturedOptions?.ssr).toBe(false);
    expect(typeof dynamicHarness.capturedOptions?.loading).toBe("function");

    const loadingElement = dynamicHarness.capturedOptions?.loading?.();
    expect(loadingElement).not.toBeNull();

    const loadingHtml = renderToStaticMarkup(loadingElement!);
    const directFallbackHtml = renderToStaticMarkup(
      React.createElement(GeneratorWorkspaceFallback),
    );

    expect(loadingHtml).toBe(directFallbackHtml);
    expect(loadingHtml).toContain("generator-loading-shell");
    expect(loadingHtml).toContain('aria-busy="true"');
    expect(loadingHtml).toContain('data-testid="generator-workspace-fallback"');
    expect(loadingHtml).toContain("xl:grid-cols-[18.5rem_minmax(0,1fr)_19rem]");
    expect(loadingHtml).toContain("min-h-[64rem]");
  });

  it("keeps <main id='tool'> and <h1> mounted without collapsing while the async chunk loads", async () => {
    await act(async () => {
      root.render(
        React.createElement(LazyGeneratorShell, {
          hero: enRootPageContent.generatorHero,
          ui: enRootPageContent.generatorUi,
        }),
      );
    });

    const mainDuringLoad = container.querySelector("main#tool");
    const h1DuringLoad = container.querySelector("h1");
    const fallbackDuringLoad = container.querySelector(
      '[data-testid="generator-workspace-fallback"]',
    );

    expect(mainDuringLoad).not.toBeNull();
    expect(h1DuringLoad?.textContent).toBe(
      enRootPageContent.generatorHero.heading,
    );
    expect(fallbackDuringLoad).not.toBeNull();
    expect(dynamicHarness.receivedProps?.embedded).toBe(true);

    // Simulate dynamic chunk finishing download.
    dynamicHarness.loaded = true;
    await act(async () => {
      root.render(
        React.createElement(LazyGeneratorShell, {
          hero: enRootPageContent.generatorHero,
          ui: enRootPageContent.generatorUi,
        }),
      );
    });

    // Exact same <main id="tool"> and <h1> nodes remain mounted (no unmount/remount shift).
    expect(container.querySelector("main#tool")).toBe(mainDuringLoad);
    expect(container.querySelector("h1")).toBe(h1DuringLoad);
    expect(container.querySelectorAll("main#tool")).toHaveLength(1);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(
      container.querySelector('[data-testid="mock-loaded-generator-workspace"]'),
    ).not.toBeNull();
  });

  it("warms and caches local export capabilities before GeneratorShell mounts", async () => {
    resetLocalExportSupportCache();
    expect(getCachedLocalExportSupport()).toBeNull();

    const warmed = await warmLocalExportSupport(150);

    expect(typeof warmed.hasWorkerSupport).toBe("boolean");
    expect(typeof warmed.supportsWebm).toBe("boolean");
    expect(typeof warmed.supportsVp9Alpha).toBe("boolean");
    expect(typeof warmed.supportsHevcAlpha).toBe("boolean");
    expect(typeof warmed.supportsMp4).toBe("boolean");
    expect(getCachedLocalExportSupport()).toEqual(warmed);
  });

  it("renders real GeneratorShell with embedded=true inside GeneratorShellFrame without duplicating main#tool or h1", async () => {
    await act(async () => {
      root.render(
        <GeneratorShellFrame hero={enRootPageContent.generatorHero}>
          <GeneratorShell
            hero={enRootPageContent.generatorHero}
            ui={enRootPageContent.generatorUi}
            embedded
          />
        </GeneratorShellFrame>,
      );
    });

    expect(container.querySelectorAll("main#tool")).toHaveLength(1);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1")?.textContent).toBe(
      enRootPageContent.generatorHero.heading,
    );
    expect(container.querySelector("canvas")).not.toBeNull();
  });

  it("resolves warmLocalExportSupport(10) on hung probes and never rejects under restricted sandbox errors", async () => {
    resetLocalExportSupportCache();

    // 1) Hung VideoEncoder probe must settle within timeoutMs without blocking mount.
    const originalVideoEncoder = (
      globalThis as { VideoEncoder?: unknown }
    ).VideoEncoder;
    const originalStorageDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "storage",
    );
    const originalMediaRecorder = (
      globalThis as { MediaRecorder?: unknown }
    ).MediaRecorder;

    try {
      Object.defineProperty(globalThis, "VideoEncoder", {
        configurable: true,
        writable: true,
        value: {
          isConfigSupported: () => new Promise(() => undefined),
        },
      });

      const startedAt = Date.now();
      const timedOut = await warmLocalExportSupport(10);
      const elapsedMs = Date.now() - startedAt;

      expect(elapsedMs).toBeLessThan(500);
      expect(typeof timedOut.hasWorkerSupport).toBe("boolean");
      expect(typeof timedOut.supportsWebm).toBe("boolean");

      // 2) Restricted sandbox throwing on navigator.storage & MediaRecorder must not reject.
      resetLocalExportSupportCache();
      Object.defineProperty(navigator, "storage", {
        configurable: true,
        get() {
          throw new DOMException("Storage access denied", "SecurityError");
        },
      });
      Object.defineProperty(globalThis, "MediaRecorder", {
        configurable: true,
        writable: true,
        value: {
          isTypeSupported: () => {
            throw new Error("Restricted WebView MediaRecorder");
          },
        },
      });
      Object.defineProperty(globalThis, "VideoEncoder", {
        configurable: true,
        writable: true,
        value: {
          isConfigSupported: () => Promise.reject(new Error("Codec probe blocked")),
        },
      });

      const safeResult = await warmLocalExportSupport(10);
      expect(safeResult.supportsWebm).toBe(false);
      expect(safeResult.supportsStreamingMp4).toBe(false);
      expect(safeResult.supportsVp9Alpha).toBe(false);
      expect(safeResult.supportsHevcAlpha).toBe(false);
    } finally {
      if (originalVideoEncoder === undefined) {
        delete (globalThis as { VideoEncoder?: unknown }).VideoEncoder;
      } else {
        Object.defineProperty(globalThis, "VideoEncoder", {
          configurable: true,
          writable: true,
          value: originalVideoEncoder,
        });
      }
      if (originalStorageDescriptor) {
        Object.defineProperty(navigator, "storage", originalStorageDescriptor);
      } else {
        delete (navigator as { storage?: unknown }).storage;
      }
      if (originalMediaRecorder === undefined) {
        delete (globalThis as { MediaRecorder?: unknown }).MediaRecorder;
      } else {
        Object.defineProperty(globalThis, "MediaRecorder", {
          configurable: true,
          writable: true,
          value: originalMediaRecorder,
        });
      }
    }
  });
});
