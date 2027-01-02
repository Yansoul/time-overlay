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
    window.sessionStorage.clear();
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
    vi.restoreAllMocks();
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

  async function renderAt(path: string): Promise<URL> {
    window.history.replaceState({}, "", path);
    await act(async () => {
      root.render(
        <StreamLiveTimerTool
          key={path}
          locale="en"
          pagePath="/stream-timer"
          defaultTemplateId="twitch-neon"
          labels={getStreamToolUiLabels("en")}
        />,
      );
    });
    return new URL(linkInput().value);
  }

  function stubNavigation(type: NavigationTimingType, loadedPath: string) {
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([
      {
        type,
        name: new URL(loadedPath, window.location.origin).href,
      } as unknown as PerformanceEntry,
    ]);
  }

  /** Loads a document the browser way: the old tree goes without unmounting. */
  async function loadAt(
    path: string,
    type: NavigationTimingType,
    loadedPath = path,
  ): Promise<URL> {
    const stored = { ...window.sessionStorage };
    await act(async () => root.unmount());
    Object.entries(stored).forEach(([key, value]) =>
      window.sessionStorage.setItem(key, value),
    );
    root = createRoot(container);
    stubNavigation(type, loadedPath);
    return renderAt(path);
  }

  const reloadAt = (path: string) => loadAt(path, "reload");

  const look = (link: URL) =>
    ["template", "size", "bg", "duration"].map((key) => link.searchParams.get(key));

  async function pickStyle(name: string) {
    await act(async () => {
      [...container.querySelectorAll("button")]
        .find((button) => button.textContent === name)!
        .click();
    });
  }

  it("opens in portrait with ?size=portrait-1080 and reports only the path", async () => {
    const link = await renderAt("/stream-timer?size=portrait-1080");
    expect(look(link)).toEqual(["twitch-neon", "portrait-1080", "transparent", "300"]);

    await act(async () => {
      copyButton().click();
    });
    const copied = vi
      .mocked(window.pvuv!)
      .mock.calls.find(([, event]) => event === "live_link_copied");
    expect(copied?.[2]).toMatchObject({
      templateId: "twitch-neon",
      resolution: "portrait-1080",
      sourcePath: "/stream-timer",
    });
  });

  it("ignores every other ?size= value and ?template=", async () => {
    const baseline = (await renderAt("/stream-timer")).href;
    for (const query of [
      "size=",
      "size=nope",
      "size=landscape-720",
      "size=PORTRAIT-1080",
      "template=vertical-stream",
    ]) {
      expect((await renderAt(`/stream-timer?${query}`)).href).toBe(baseline);
    }
  });

  async function pickSize(size: string) {
    const select = container.querySelector("select")!;
    await act(async () => {
      select.value = size;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  const currentLook = () => look(new URL(linkInput().value)).slice(0, 2);

  it("keeps portrait for every style until the user changes the size, also after a reload", async () => {
    const path = "/stream-timer?size=portrait-1080";
    await renderAt(path);
    for (const [name, id] of [
      ["OBS Starting Soon", "obs-starting-soon"],
      ["OBS Break Timer", "obs-break-timer"],
      ["Clean Corner", "clean-corner"],
      ["Vertical Stream", "vertical-stream"],
      ["Twitch Neon", "twitch-neon"],
      ["Center Mono", "center-mono"],
    ]) {
      await pickStyle(name);
      expect(currentLook()).toEqual([id, "portrait-1080"]);
    }
    await reloadAt(path);
    expect(currentLook()).toEqual(["center-mono", "portrait-1080"]);
    await pickStyle("Clean Corner");
    expect(currentLook()).toEqual(["clean-corner", "portrait-1080"]);

    await pickSize("landscape-1080");
    expect(currentLook()).toEqual(["clean-corner", "landscape-1080"]);
    await reloadAt(path);
    expect(currentLook()).toEqual(["clean-corner", "landscape-1080"]);
  });

  it("uses each style's own size without the parameter, as before", async () => {
    await renderAt("/stream-timer");
    await pickStyle("Center Mono");
    expect(currentLook()).toEqual(["center-mono", "landscape-720"]);
    await pickStyle("Vertical Stream");
    expect(currentLook()).toEqual(["vertical-stream", "portrait-1080"]);
  });

  it("opens in portrait again on a reload without changes and on a new visit", async () => {
    const path = "/stream-timer?size=portrait-1080";
    await renderAt(path);
    expect((await reloadAt(path)).searchParams.get("size")).toBe("portrait-1080");

    await pickStyle("Center Mono");
    await act(async () => root.unmount());
    root = createRoot(container);
    expect(look(await renderAt(path)).slice(0, 2)).toEqual([
      "twitch-neon",
      "portrait-1080",
    ]);
  });

  it("stores nothing without the parameter", async () => {
    await renderAt("/stream-timer");
    await pickStyle("Center Mono");
    expect(window.sessionStorage).toHaveLength(0);
  });

  describe("with ?size=portrait-1080, whatever came before", () => {
    const path = "/stream-timer?size=portrait-1080";

    it("forgets a size left by a full page change, also on the next reload", async () => {
      await renderAt(path);
      await pickSize("landscape-720");
      await loadAt(path, "navigate");
      expect(currentLook()).toEqual(["twitch-neon", "portrait-1080"]);
      await reloadAt(path);
      expect(currentLook()).toEqual(["twitch-neon", "portrait-1080"]);
    });

    it("forgets it too when another page was reloaded and a link led here", async () => {
      await renderAt(path);
      await pickSize("landscape-720");
      await loadAt(path, "reload", "/guides/add-countdown-to-tiktok-live");
      expect(currentLook()).toEqual(["twitch-neon", "portrait-1080"]);
    });

    it.each([
      ["size, then style", ["size", "style"]],
      ["style, then size", ["style", "size"]],
    ])("keeps both choices over reloads (%s)", async (_name, order) => {
      await renderAt(path);
      for (const change of order) {
        await (change === "size"
          ? pickSize("landscape-1080")
          : pickStyle("Center Mono"));
      }
      for (let reload = 0; reload < 2; reload += 1) {
        await reloadAt(path);
        expect(currentLook()).toEqual(["center-mono", "landscape-1080"]);
      }
    });

    it("keeps a size change that came without a style change", async () => {
      await renderAt(path);
      await pickSize("landscape-720");
      await reloadAt(path);
      expect(currentLook()).toEqual(["twitch-neon", "landscape-720"]);
    });

    it("keeps the last size after a change back to portrait", async () => {
      await renderAt(path);
      await pickSize("landscape-720");
      await reloadAt(path);
      await pickSize("portrait-1080");
      await pickStyle("Clean Corner");
      await reloadAt(path);
      expect(currentLook()).toEqual(["clean-corner", "portrait-1080"]);
    });

    it("ignores a stored choice it does not know", async () => {
      await renderAt(path);
      await pickStyle("Center Mono");
      const [key] = Object.keys(window.sessionStorage);
      for (const value of [
        "{",
        "null",
        '{"templateId":"center-mono","resolutionPresetId":"landscape-2160"}',
        '{"templateId":"luxury-event","resolutionPresetId":"portrait-1080"}',
      ]) {
        window.sessionStorage.setItem(key, value);
        await reloadAt(path);
        expect(currentLook()).toEqual(["twitch-neon", "portrait-1080"]);
      }
    });

    it("does not carry a choice over to the page without the parameter", async () => {
      await renderAt(path);
      await pickStyle("Center Mono");
      await loadAt("/stream-timer", "navigate");
      expect(currentLook()).toEqual(["twitch-neon", "landscape-1080"]);
    });

    it("keeps the background the user picked when the style changes", async () => {
      await renderAt(path);
      await pickStyle(getStreamToolUiLabels("en").solidLabel);
      await pickStyle("Center Mono");
      expect(new URL(linkInput().value).searchParams.get("bg")).not.toBe(
        "transparent",
      );
      expect(currentLook()).toEqual(["center-mono", "portrait-1080"]);
    });
  });
});
