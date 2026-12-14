// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  PngRecoveryCard,
  PngStoredExportsPanel,
} from "@/components/generator/png-export-view";
import { PreviewPanel } from "@/components/generator/preview-panel";
import en from "@/content/root/en";
import { createGeneratorSettings } from "@/lib/generator/defaults";

const copy = en.generatorUi.exportPanel.png;
const noop = () => undefined;

function render(partsDownloadable: boolean) {
  return renderToStaticMarkup(
    React.createElement(PngRecoveryCard, {
      busy: false,
      cleanupAvailable: partsDownloadable,
      committedFrames: 10,
      copy,
      error: null,
      jobId: "job-test",
      needsDirectorySelection: false,
      needsFont: false,
      needsPermission: false,
      onCleanup: noop,
      onDownloadPart: noop,
      onRemoveRecord: noop,
      onRestore: noop,
      onSelectFolder: noop,
      onSelectFont: noop,
      outputMode: partsDownloadable ? "opfs" : "directory",
      parts: [
        {
          partNumber: 1,
          fileName: "timer-part-001.zip",
          firstFrameIndex: 0,
          nextFrameIndex: 10,
          bytes: 100,
          entryCount: 10,
          directoryDigest: "a".repeat(64),
          directoryOffset: 0,
          directorySize: 22,
          frameNameWidth: 4,
        },
      ],
      partsDownloadable,
      totalFrames: 20,
    }),
  );
}

describe("PngRecoveryCard downloads", () => {
  it("shows per-part downloads only when the parts are OPFS-backed", () => {
    expect(render(true)).toContain(copy.partDownloadButton);
    expect(render(false)).not.toContain(copy.partDownloadButton);
  });
});

describe("PngStoredExportsPanel compact drawer", () => {
  it("renders a collapsed drawer with job count and only one shared merge instructions disclosure", () => {
    const makeJob = (index: number) => ({
      jobId: `job-${index}abcdef1234567890`,
      totalFrames: 900,
      totalBytes: 1_048_576,
      parts: [
        {
          partNumber: 1,
          fileName: "timer-part-001.zip",
          firstFrameIndex: 0,
          nextFrameIndex: 900,
          bytes: 1_048_576,
          entryCount: 900,
          directoryDigest: "a".repeat(64),
          directoryOffset: 0,
          directorySize: 22,
          frameNameWidth: 4,
        },
      ],
    });

    const html = renderToStaticMarkup(
      React.createElement(PngStoredExportsPanel, {
        copy,
        jobs: [makeJob(1), makeJob(2), makeJob(3), makeJob(4)],
        onCleanupJob: noop,
        onDownloadPart: noop,
      }),
    );

    expect(html).toContain('data-testid="png-stored-exports"');
    expect(html).not.toContain('<details class="group border border-border/75 bg-background/55" open=""');
    expect(html).toContain(copy.modeBrowserStorage);
    expect(html).toContain(">4<");
    expect(html.split(copy.mergeInstructionsTitle).length - 1).toBe(1);
    expect(html.split(copy.partDownloadButton).length - 1).toBe(4);
  });
});

describe("PreviewPanel toolbar", () => {
  it("uses a flexible single Play/Pause toggle toolbar instead of a 4-column clipping grid", () => {
    const html = renderToStaticMarkup(
      React.createElement(PreviewPanel, {
        settings: createGeneratorSettings(),
        ui: en.generatorUi.previewPanel,
        onToggleSafeArea: noop,
      }),
    );

    expect(html).not.toContain("xl:grid-cols-4");
    expect(html).toContain(en.generatorUi.previewPanel.playButton);
    expect(html).not.toContain(`>${en.generatorUi.previewPanel.pauseButton}<`);
    expect(html).toContain(en.generatorUi.previewPanel.resetButton);
    expect(html).toContain(en.generatorUi.previewPanel.safeAreaOnButton);
  });
});
