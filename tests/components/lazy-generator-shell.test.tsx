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
});
