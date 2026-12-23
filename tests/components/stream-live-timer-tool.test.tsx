// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/obs-countdown-timer"}
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StreamLiveTimerTool } from "@/components/site/stream-live-timer-tool";
import { getStreamToolUiLabels } from "@/content/stream-tools";

let root: Root;
let container: HTMLDivElement;
const writeText = vi.fn();

describe("StreamLiveTimerTool", () => {
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    vi.stubEnv("NODE_ENV", "production");
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    window.gtag = vi.fn<(...args: unknown[]) => void>();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    delete window.pvuv;
    delete window.gtag;
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  function copyButton(): HTMLButtonElement {
    const btn = container.querySelector<HTMLButtonElement>(
      "[data-live-copy-button]",
    );
    if (!btn) {
      throw new Error("Copy button not found");
    }
    return btn;
  }

  function linkInput(): HTMLInputElement {
    const input = container.querySelector<HTMLInputElement>("#stream-live-url");
    if (!input) {
      throw new Error("Live URL input not found");
    }
    return input;
  }

  it("updates preset duration and fires live_link_copied with linkId and /obs-countdown-timer path attribution", async () => {
    window.history.replaceState({}, "", "/obs-countdown-timer");
    await act(async () => {
      root.render(
        <StreamLiveTimerTool
          locale="en"
          pagePath="/obs-countdown-timer"
          defaultTemplateId="obs-starting-soon"
          labels={getStreamToolUiLabels("en")}
        />,
      );
    });

    // Click 10m preset
    const tenMinButton = [...container.querySelectorAll("button")].find(
      (btn) => btn.textContent?.trim() === "10m",
    );
    expect(tenMinButton).toBeDefined();
    await act(async () => {
      tenMinButton!.click();
    });

    expect(linkInput().value).toContain("/live?v=1&mode=countdown&duration=600&");
    expect(linkInput().value).toContain("bg=transparent");

    await act(async () => {
      copyButton().click();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedUrl = new URL(writeText.mock.calls[0][0] as string);
    const linkId = copiedUrl.searchParams.get("lid");
    expect(linkId).toMatch(/^[0-9a-f]{32}$/);

    // pvuv receives linkId + sourcePath + all existing live_link_copied fields
    const pvuvCalls = vi
      .mocked(window.pvuv!)
      .mock.calls.filter(
        ([kind, event]) => kind === "event" && event === "live_link_copied",
      );
    expect(pvuvCalls).toHaveLength(1);
    expect(pvuvCalls[0][2]).toEqual({
      mode: "countdown",
      durationSeconds: 600,
      templateId: "obs-starting-soon",
      endBehavior: "hold",
      resolution: "landscape-1080",
      isPro: false,
      proTemplate: false,
      sourcePath: "/obs-countdown-timer",
      linkId,
    });

    // gtag receives sourcePath and standard properties, never linkId
    expect(window.gtag).toHaveBeenCalledWith("event", "live_link_copied", {
      mode: "countdown",
      durationSeconds: 600,
      templateId: "obs-starting-soon",
      endBehavior: "hold",
      resolution: "landscape-1080",
      isPro: false,
      proTemplate: false,
      sourcePath: "/obs-countdown-timer",
    });
    expect(JSON.stringify(vi.mocked(window.gtag!).mock.calls)).not.toContain(
      linkId!,
    );
  });

  it("attributes live_link_copied accurately on /ru/stream-timer", async () => {
    window.history.replaceState({}, "", "/ru/stream-timer");
    await act(async () => {
      root.render(
        <StreamLiveTimerTool
          locale="ru"
          pagePath="/ru/stream-timer"
          defaultTemplateId="twitch-neon"
          labels={getStreamToolUiLabels("ru")}
        />,
      );
    });

    await act(async () => {
      copyButton().click();
    });

    const pvuvCalls = vi
      .mocked(window.pvuv!)
      .mock.calls.filter(
        ([kind, event]) => kind === "event" && event === "live_link_copied",
      );
    expect(pvuvCalls).toHaveLength(1);
    expect(pvuvCalls[0][2]).toMatchObject({
      mode: "countdown",
      durationSeconds: 300,
      templateId: "twitch-neon",
      sourcePath: "/ru/stream-timer",
      linkId: expect.stringMatching(/^[0-9a-f]{32}$/),
    });
  });

  it("attributes live_link_copied accurately on /de/obs-countdown-timer and /de/stream-timer", async () => {
    for (const { pagePath, defaultTemplateId } of [
      {
        pagePath: "/de/obs-countdown-timer",
        defaultTemplateId: "obs-starting-soon" as const,
      },
      {
        pagePath: "/de/stream-timer",
        defaultTemplateId: "twitch-neon" as const,
      },
    ]) {
      vi.mocked(window.pvuv!).mockClear();
      window.history.replaceState({}, "", pagePath);
      await act(async () => {
        root.render(
          <StreamLiveTimerTool
            key={pagePath}
            locale="de"
            pagePath={pagePath}
            defaultTemplateId={defaultTemplateId}
            labels={getStreamToolUiLabels("de")}
          />,
        );
      });

      await act(async () => {
        copyButton().click();
      });

      const pvuvCalls = vi
        .mocked(window.pvuv!)
        .mock.calls.filter(
          ([kind, event]) => kind === "event" && event === "live_link_copied",
        );
      expect(pvuvCalls).toHaveLength(1);
      expect(pvuvCalls[0][2]).toMatchObject({
        mode: "countdown",
        durationSeconds: 300,
        templateId: defaultTemplateId,
        sourcePath: pagePath,
        linkId: expect.stringMatching(/^[0-9a-f]{32}$/),
      });
    }
  });

  it("isolates canvas dimensions in LTR <bdi> for Arabic RTL and keeps template selector 2-column", async () => {
    window.history.replaceState({}, "", "/ar/obs-countdown-timer");
    await act(async () => {
      root.render(
        <StreamLiveTimerTool
          locale="ar"
          pagePath="/ar/obs-countdown-timer"
          defaultTemplateId="obs-starting-soon"
          labels={getStreamToolUiLabels("ar")}
        />,
      );
    });

    const dimensionsHint = container.querySelector(
      '[data-testid="stream-dimensions-hint"]',
    );
    expect(dimensionsHint).not.toBeNull();
    const bdi = dimensionsHint!.querySelector('bdi[dir="ltr"]');
    expect(bdi).not.toBeNull();
    expect(bdi!.textContent).toBe("1920 x 1080");

    const templateGrid = container.querySelector(
      '[data-testid="stream-template-grid"]',
    );
    expect(templateGrid).not.toBeNull();
    expect(templateGrid!.className).toContain("grid-cols-2");
    expect(templateGrid!.className).not.toContain("sm:grid-cols-3");
    expect(templateGrid!.textContent).toContain("OBS Starting Soon");
  });

  it("attributes live_link_copied sourcePath accurately across all 18 newly opened TM-10 paths", async () => {
    const tm10Locales = [
      "fr",
      "nl",
      "zh-hans",
      "sv",
      "th",
      "ar",
      "fi",
      "cs",
      "hi",
    ] as const;

    for (const locale of tm10Locales) {
      for (const { slug, defaultTemplateId } of [
        {
          slug: "obs-countdown-timer",
          defaultTemplateId: "obs-starting-soon" as const,
        },
        {
          slug: "stream-timer",
          defaultTemplateId: "twitch-neon" as const,
        },
      ]) {
        const pagePath = `/${locale}/${slug}`;
        vi.mocked(window.pvuv!).mockClear();
        window.history.replaceState({}, "", pagePath);
        await act(async () => {
          root.render(
            <StreamLiveTimerTool
              key={pagePath}
              locale={locale}
              pagePath={pagePath}
              defaultTemplateId={defaultTemplateId}
              labels={getStreamToolUiLabels(locale)}
            />,
          );
        });

        await act(async () => {
          copyButton().click();
        });

        const pvuvCalls = vi
          .mocked(window.pvuv!)
          .mock.calls.filter(
            ([kind, event]) => kind === "event" && event === "live_link_copied",
          );
        expect(pvuvCalls).toHaveLength(1);
        expect(pvuvCalls[0][2]).toMatchObject({
          mode: "countdown",
          durationSeconds: 300,
          templateId: defaultTemplateId,
          sourcePath: pagePath,
          linkId: expect.stringMatching(/^[0-9a-f]{32}$/),
        });
      }
    }
  });
});
