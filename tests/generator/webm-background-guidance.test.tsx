// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { rootContentLoaders } from "@/content/root";
import de from "@/content/root/de";
import en from "@/content/root/en";
import type { RootPageContent } from "@/content/root/types";
import zhHans from "@/content/root/zh-hans";
import { enabledLocales } from "@/lib/i18n";
import { WebmExportError } from "@/lib/generator/export/webm";

const {
  trackEvent,
  downloadBlob,
  validateExportArtifact,
  exportWebmLocallyMock,
  lockReleaseMock,
} = vi.hoisted(() => ({
  trackEvent: vi.fn(),
  downloadBlob: vi.fn(),
  validateExportArtifact: vi.fn(async () => undefined),
  exportWebmLocallyMock: vi.fn(),
  lockReleaseMock: vi.fn(),
}));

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
  createLazyExportRuntime: () => ({
    getExportWorker() {
      return {
        onmessage: null,
        onerror: null,
        onmessageerror: null,
        postMessage: vi.fn(),
        terminate: vi.fn(),
      };
    },
    loadWebmExporter: async () => ({
      exportWebmLocally: exportWebmLocallyMock,
    }),
    terminateExportWorker: vi.fn(),
  }),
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

import { ExportProgressView } from "@/components/generator/export-progress-view";
import { GeneratorShell } from "@/components/generator/generator-shell";

const FORBIDDEN_DASH_REGEX = /[—–]|——/;

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe("WebM background guidance UI", () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    exportWebmLocallyMock.mockReset();
    trackEvent.mockReset();
    downloadBlob.mockReset();
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
  });

  async function mountShell(content: RootPageContent = en) {
    root = createRoot(container);
    await act(async () => {
      root?.render(
        React.createElement(GeneratorShell, {
          hero: content.generatorHero,
          ui: content.generatorUi,
        }),
      );
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  function findFormatRadio(labelText: string): HTMLInputElement {
    const labels = Array.from(container.querySelectorAll("label"));
    const match = labels.find((label) =>
      label.textContent?.includes(labelText),
    );
    const input = match?.querySelector<HTMLInputElement>('input[type="radio"]');
    if (!input) {
      throw new Error(`Format radio not found for: ${labelText}`);
    }
    return input;
  }

  function getExportStartButton(): HTMLButtonElement {
    const button = container.querySelector<HTMLButtonElement>(
      'button[data-export-action="start"]',
    );
    if (!button) {
      throw new Error("Export start button not found");
    }
    return button;
  }

  it("shows the pre-export WebM real-time warning immediately at default 30s", async () => {
    await mountShell(en);

    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.advisoryMessages.webmRealtimeWarning,
    );

    const webmRadio = findFormatRadio(en.generatorUi.exportPanel.webmLabel);
    act(() => {
      webmRadio.click();
    });

    expect(webmRadio.checked).toBe(true);
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.advisoryMessages.webmRealtimeWarning,
    );
  });

  it("shows a fixed foreground warning during WebM export instead of rotating generic tips", async () => {
    let rejectExport!: (reason?: unknown) => void;
    exportWebmLocallyMock.mockImplementation(
      (_settings, { onProgress }: { onProgress: (p: unknown) => void }) =>
        new Promise((_resolve, reject) => {
          rejectExport = reject;
          onProgress({
            stage: "encoding",
            completedFrames: 120,
            totalFrames: 900,
            message: "",
          });
        }),
    );

    await mountShell(en);

    act(() => {
      findFormatRadio(en.generatorUi.exportPanel.webmLabel).click();
    });

    await act(async () => {
      getExportStartButton().click();
      await Promise.resolve();
      await Promise.resolve();
    });

    const warningEl = container.querySelector(
      '[data-webm-recording-warning="true"]',
    );
    expect(warningEl).not.toBeNull();
    expect(warningEl?.textContent).toContain(
      en.generatorUi.exportPanel.runtimeMessages.webmRecordingWarning,
    );
    expect(container.textContent).not.toContain(
      "Keep this tab in focus for the fastest export.",
    );

    await act(async () => {
      rejectExport(new WebmExportError("exportCancelled", "Export cancelled."));
      await Promise.resolve();
    });
  });

  it("keeps rotating tips unchanged for non-WebM exports such as PNG Sequence", () => {
    root = createRoot(container);
    act(() => {
      root?.render(
        React.createElement(ExportProgressView, {
          exportProgress: {
            stage: "rendering-frames",
            completedFrames: 100,
            totalFrames: 900,
            message: "",
          },
          isExporting: true,
          etaMs: 5000,
          previewBitmap: null,
          statusTitle: en.generatorUi.exportPanel.exportStatusTitle,
          idleMessage: en.generatorUi.exportPanel.exportStatusIdle,
          progressCopy: en.generatorUi.exportPanel.progress,
          fixedWarningMessage: null,
        }),
      );
    });

    expect(
      container.querySelector('[data-webm-recording-warning="true"]'),
    ).toBeNull();
    expect(container.textContent).toContain(
      en.generatorUi.exportPanel.progress!.tips[0],
    );
  });

  it("shows localized webmBackgrounded error and one-click PNG Sequence switch that preserves settings", async () => {
    exportWebmLocallyMock.mockRejectedValue(
      new WebmExportError(
        "webmBackgrounded",
        "WebM recording stopped because this tab was hidden. Keep this tab visible and retry, or switch to PNG Sequence for faster background export.",
      ),
    );

    await mountShell(de);

    // Customize duration and resolution before selecting WebM so we verify they survive the switch.
    const durationInput = container.querySelector<HTMLInputElement>(
      'input[inputmode="numeric"]',
    );
    expect(durationInput).not.toBeNull();
    act(() => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      nativeSetter?.call(durationInput, "45");
      durationInput!.dispatchEvent(new Event("input", { bubbles: true }));
      durationInput!.dispatchEvent(new Event("blur", { bubbles: true }));
    });

    const selects = Array.from(container.querySelectorAll("select"));
    const resolutionSelect = selects.find((select) =>
      Array.from(select.options).some(
        (option) => option.value === "landscape-1080",
      ),
    );
    expect(resolutionSelect).toBeDefined();
    act(() => {
      resolutionSelect!.value = "landscape-1080";
      resolutionSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    });

    act(() => {
      findFormatRadio(de.generatorUi.exportPanel.webmLabel).click();
    });

    await act(async () => {
      getExportStartButton().click();
      await Promise.resolve();
      await Promise.resolve();
    });

    // Shows localized German error instead of hardcoded English.
    expect(container.textContent).toContain(
      de.generatorUi.exportPanel.runtimeMessages.webmBackgroundedError,
    );
    expect(container.textContent).not.toContain(
      en.generatorUi.exportPanel.runtimeMessages.webmBackgroundedError,
    );

    const switchButton = container.querySelector<HTMLButtonElement>(
      'button[data-webm-switch-to-png="true"]',
    );
    expect(switchButton).not.toBeNull();
    expect(switchButton?.textContent).toContain(
      de.generatorUi.exportPanel.runtimeMessages.switchToPngSequenceButton,
    );

    // Click switch button: format becomes png-sequence, error clears, settings preserved, no auto-export.
    const callsBeforeSwitch = exportWebmLocallyMock.mock.calls.length;
    act(() => {
      switchButton!.click();
    });

    expect(
      findFormatRadio(de.generatorUi.exportPanel.pngSequenceLabel).checked,
    ).toBe(true);
    expect(
      container.querySelector('button[data-webm-switch-to-png="true"]'),
    ).toBeNull();
    expect(container.textContent).not.toContain(
      de.generatorUi.exportPanel.runtimeMessages.webmBackgroundedError,
    );
    expect(container.textContent).toContain(
      de.generatorUi.exportPanel.exportStatusIdle,
    );
    expect(durationInput?.value).toBe("45");
    expect(resolutionSelect?.value).toBe("landscape-1080");
    expect(exportWebmLocallyMock.mock.calls.length).toBe(callsBeforeSwitch);
  });

  it("localizes webmBackgrounded error in zh-hans and hides switch button on non-background errors", async () => {
    exportWebmLocallyMock.mockRejectedValueOnce(
      new WebmExportError(
        "webmBackgrounded",
        "English fallback should not leak to zh-hans.",
      ),
    );

    await mountShell(zhHans);

    act(() => {
      findFormatRadio(zhHans.generatorUi.exportPanel.webmLabel).click();
    });

    await act(async () => {
      getExportStartButton().click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain(
      zhHans.generatorUi.exportPanel.runtimeMessages.webmBackgroundedError,
    );
    expect(
      container.querySelector('button[data-webm-switch-to-png="true"]'),
    ).not.toBeNull();

    // Non-webmBackgrounded failure should NOT render the switch button.
    exportWebmLocallyMock.mockRejectedValueOnce(
      new WebmExportError(
        "webmRecorderFailed",
        "MediaRecorder failed while exporting WebM.",
      ),
    );

    await act(async () => {
      getExportStartButton().click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain(
      "MediaRecorder failed while exporting WebM.",
    );
    expect(
      container.querySelector('button[data-webm-switch-to-png="true"]'),
    ).toBeNull();
  });
});

describe("17-locale WebM guidance copy completeness and zero-dash enforcement", () => {
  it("provides localized, non-empty, dash-free copy across all 17 enabled locales", async () => {
    expect(enabledLocales).toHaveLength(17);

    const enExportPanel = en.generatorUi.exportPanel;
    const enValues = {
      webmRealtimeWarning: enExportPanel.advisoryMessages.webmRealtimeWarning,
      webmRecordingWarning: enExportPanel.runtimeMessages.webmRecordingWarning,
      webmBackgroundedError:
        enExportPanel.runtimeMessages.webmBackgroundedError,
      switchToPngSequenceButton:
        enExportPanel.runtimeMessages.switchToPngSequenceButton,
    };

    for (const locale of enabledLocales) {
      const content = await rootContentLoaders[locale]();
      const exportPanel = content.generatorUi.exportPanel;
      const entries = {
        webmRealtimeWarning: exportPanel.advisoryMessages.webmRealtimeWarning,
        webmRecordingWarning: exportPanel.runtimeMessages.webmRecordingWarning,
        webmBackgroundedError:
          exportPanel.runtimeMessages.webmBackgroundedError,
        switchToPngSequenceButton:
          exportPanel.runtimeMessages.switchToPngSequenceButton,
      };

      for (const [key, value] of Object.entries(entries)) {
        expect(value, `${locale}.${key} must be a non-empty string`).toBeTruthy();
        expect(
          value.trim().length,
          `${locale}.${key} must not be whitespace-only`,
        ).toBeGreaterThan(0);
        expect(
          FORBIDDEN_DASH_REGEX.test(value),
          `${locale}.${key} must not contain dashes (—, –, ——): ${value}`,
        ).toBe(false);

        if (locale !== "en") {
          expect(
            value,
            `${locale}.${key} must be localized and not fall back to English`,
          ).not.toBe(enValues[key as keyof typeof enValues]);
        }
      }
    }
  });
});
