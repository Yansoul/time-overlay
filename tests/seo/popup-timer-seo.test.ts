import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
}));

vi.mock("next/dynamic", () => ({
  default: (
    _loader: unknown,
    options?: {
      loading?: () => React.ReactElement;
    },
  ) => {
    const LoadingComponent = options?.loading;
    return function MockDynamicComponent() {
      return LoadingComponent ? LoadingComponent() : null;
    };
  },
}));

import { generateMetadata as generateEnPopupMetadata } from "@/app/(default)/popup-timer/page";
import LocalizedPopupRoute, {
  generateMetadata as generateLocalizedPopupMetadata,
  generateStaticParams as generatePopupStaticParams,
} from "@/app/(localized)/[locale]/popup-timer/page";
import { metadata as popupWindowMetadata } from "@/app/(popup-window)/popup-timer/window/page";
import { PopupTimerPage } from "@/components/popup-timer/popup-timer-page";
import { PresenterTimerPage } from "@/components/site/presenter-timer-page";
import { RootPage } from "@/components/site/root-page";
import { StreamLiveTimerTool } from "@/components/site/stream-live-timer-tool";
import { StreamToolPage } from "@/components/site/stream-tool-page";
import { StageTimerTool } from "@/components/stage/stage-timer-tool";
import { StageToolPage } from "@/components/stage/stage-tool-page";
import {
  getPopupTimerPageCopy,
  popupHomepageCardByLocale,
  popupTimerPagesByLocale,
  popupTimerUiLabelsByLocale,
} from "@/content/popup-timer";
import { presenterTimerContent } from "@/content/presenter-timer";
import { getRootPageContent } from "@/content/root";
import enRootPageContent from "@/content/root/en";
import jaRootPageContent from "@/content/root/ja";
import zhHansRootPageContent from "@/content/root/zh-hans";
import { stageToolPages } from "@/content/stage-tools/en";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";
import {
  buildLocalizedPath,
  defaultLocale,
  enabledLocales,
} from "@/lib/i18n";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import {
  buildRobotsDefinition,
  buildSitemapEntries,
  POPUP_TIMER_PATH,
  POPUP_TIMER_WINDOW_PATH,
} from "@/lib/site";

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]|——/;

const DISCOURAGING_PHRASES = [
  /chrome[\s-]*only/i,
  /only\s+works?\s+(?:in|on)\s+chrome/i,
  /only\s+supported\s+(?:in|on)\s+chrome/i,
  /safari\s+(?:is\s+)?not\s+supported/i,
  /firefox\s+(?:is\s+)?not\s+supported/i,
  /仅支持\s*chrome/i,
  /只支持\s*chrome/i,
  /关(?:闭)?标签页会消失/,
  /不支持\s*safari/i,
  /不支持\s*firefox/i,
];

function collectStrings(
  value: unknown,
  prefix = "root",
): Array<[string, string]> {
  if (typeof value === "string") {
    return [[prefix, value]];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) =>
      collectStrings(entry, `${prefix}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectStrings(entry, `${prefix}.${key}`),
    );
  }
  return [];
}

describe("TM-8 SEO & copy redline guards across all 17 locales", () => {
  it("never contains literal 'overlay' in Title (excluding trailing '| Time Overlay') or H1 across all 17 locales", () => {
    expect(enabledLocales).toHaveLength(17);

    for (const locale of enabledLocales) {
      const page = getPopupTimerPageCopy(locale);
      const titleWithoutBrand = page.title.replace(/\|\s*Time Overlay\s*$/i, "");

      expect(
        titleWithoutBrand.toLowerCase(),
        `${locale} title must not contain 'overlay' outside '| Time Overlay'`,
      ).not.toContain("overlay");
      expect(
        page.h1.toLowerCase(),
        `${locale} H1 must not contain 'overlay'`,
      ).not.toContain("overlay");
      expect(
        page.description.length,
        `${locale} meta description must stay <= 160 chars`,
      ).toBeLessThanOrEqual(160);
    }

    // English Title covers Pop Up Timer, Floating, and Always On Top
    const en = getPopupTimerPageCopy("en");
    expect(en.title).toContain("Pop Up Timer");
    expect(en.title).toContain("Floating");
    expect(en.title).toContain("Always On Top");
  });

  it("zero-dash guard: forbids em-dash, en-dash, and Chinese double-dash across all 17 locales and popup UI components", () => {
    const violations: string[] = [];

    for (const [entryPath, text] of [
      ...collectStrings(popupTimerPagesByLocale, "popupTimerPagesByLocale"),
      ...collectStrings(popupTimerUiLabelsByLocale, "popupTimerUiLabelsByLocale"),
      ...collectStrings(popupHomepageCardByLocale, "popupHomepageCardByLocale"),
    ]) {
      if (FORBIDDEN_DASH_PATTERN.test(text)) {
        violations.push(`${entryPath}: ${text}`);
      }
    }

    const componentDir = path.resolve(
      process.cwd(),
      "src/components/popup-timer",
    );
    for (const file of fs.readdirSync(componentDir)) {
      if (!file.endsWith(".tsx") && !file.endsWith(".ts")) {
        continue;
      }
      const source = fs.readFileSync(path.join(componentDir, file), "utf8");
      if (FORBIDDEN_DASH_PATTERN.test(source)) {
        violations.push(`src/components/popup-timer/${file} contains forbidden dash`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("forbids self-deprecating or browser-discouraging copy across all 17 locales", () => {
    const violations: string[] = [];
    for (const [entryPath, text] of [
      ...collectStrings(popupTimerPagesByLocale, "popupTimerPagesByLocale"),
      ...collectStrings(popupTimerUiLabelsByLocale, "popupTimerUiLabelsByLocale"),
      ...collectStrings(popupHomepageCardByLocale, "popupHomepageCardByLocale"),
    ]) {
      for (const pattern of DISCOURAGING_PHRASES) {
        if (pattern.test(text)) {
          violations.push(`${entryPath} matched ${pattern}: ${text}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("emits 17-locale sitemap entries, complete hreflang alternates, and strict noindex/Disallow for /popup-timer/window", async () => {
    const staticParams = generatePopupStaticParams();
    expect(staticParams).toHaveLength(16);
    expect(staticParams.some((p) => p.locale === "en")).toBe(false);

    // Reject /en/popup-timer and unknown locales
    await expect(
      LocalizedPopupRoute({ params: Promise.resolve({ locale: "en" }) }),
    ).rejects.toThrow("notFound");
    await expect(
      LocalizedPopupRoute({ params: Promise.resolve({ locale: "xx" }) }),
    ).rejects.toThrow("notFound");

    // Check metadata for all 17 locales
    for (const locale of enabledLocales) {
      const meta =
        locale === defaultLocale
          ? await generateEnPopupMetadata()
          : await generateLocalizedPopupMetadata({
              params: Promise.resolve({ locale }),
            });
      const expected = getPopupTimerPageCopy(locale);

      expect(meta.title).toEqual({ absolute: expected.title });
      expect(meta.alternates?.canonical).toBe(
        buildLocalizedPath(POPUP_TIMER_PATH, locale),
      );
      const languages = meta.alternates?.languages as Record<string, string>;
      expect(Object.keys(languages)).toHaveLength(18); // 17 locales + x-default
      expect(languages["x-default"]).toBe(POPUP_TIMER_PATH);
    }

    // Sitemap lists all 17 /popup-timer entries and NEVER /popup-timer/window
    const entries = buildSitemapEntries();
    const popupEntries = entries.filter((entry) =>
      /\/popup-timer$/.test(entry.url),
    );
    expect(popupEntries).toHaveLength(17);
    expect(
      entries.some((entry) => entry.url.includes(POPUP_TIMER_WINDOW_PATH)),
    ).toBe(false);

    // /popup-timer/window has noindex, nofollow and is Disallowed in robots.txt
    expect(popupWindowMetadata.robots).toEqual({
      index: false,
      follow: false,
    });
    const robots = buildRobotsDefinition();
    expect(robots.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: expect.arrayContaining([POPUP_TIMER_WINDOW_PATH]),
    });

    // llms.txt includes /popup-timer
    expect(buildLlmsTxt("en")).toContain("https://timeoverlay.co/popup-timer");
    expect(buildLlmsTxt("zh-hans")).toContain(
      "https://timeoverlay.co/zh-hans/popup-timer",
    );
  });

  it("renders /popup-timer SSR with JSON-LD, zero iframes, bidirectional links, homepage cards, and quick Pop Out buttons", async () => {
    const enHtml = renderToStaticMarkup(
      React.createElement(PopupTimerPage, {
        locale: "en",
        page: getPopupTimerPageCopy("en"),
        chrome: enRootPageContent,
      }),
    );

    expect(enHtml).toContain(">Pop Up Timer</h1>");
    expect(enHtml).toContain('"@type":"SoftwareApplication"');
    expect(enHtml).toContain('"@type":"FAQPage"');
    expect(enHtml).toContain('"@type":"BreadcrumbList"');
    expect(enHtml).not.toContain("<iframe");
    expect(enHtml).toContain('href="/stage-timer"');
    expect(enHtml).toContain('href="/presentation-timer"');
    expect(enHtml).toContain('href="/presenter-timer"');
    expect(enHtml).toContain('href="/obs-countdown-timer"');
    expect(enHtml).toContain('href="/"');
    // P1-5: Skin swatches carry accessible aria-label & title
    expect(enHtml).toContain('aria-label="Stage High-Contrast"');
    expect(enHtml).toContain('aria-label="Focus Green"');

    // P1-3: /popup-timer/window layout does not embed static PVUV f.js script
    const windowLayoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/(popup-window)/layout.tsx"),
      "utf8",
    );
    expect(windowLayoutSrc).not.toContain("PVUV_SCRIPT_SRC");
    expect(windowLayoutSrc).not.toContain("pvuv.ai/f.js");

    // Non-English localized /popup-timer renders localized H1, hreflang picker, and localized aria-label
    const zhHtml = renderToStaticMarkup(
      React.createElement(PopupTimerPage, {
        locale: "zh-hans",
        page: getPopupTimerPageCopy("zh-hans"),
        chrome: zhHansRootPageContent,
      }),
    );
    expect(zhHtml).toContain(">悬浮置顶计时器</h1>");
    expect(zhHtml).toContain('href="/ja/popup-timer"');
    expect(zhHtml).toContain('aria-label="计时模式"');

    const jaHtml = renderToStaticMarkup(
      React.createElement(PopupTimerPage, {
        locale: "ja",
        page: getPopupTimerPageCopy("ja"),
        chrome: jaRootPageContent,
      }),
    );
    expect(jaHtml).toContain(">最前面表示ポップアップタイマー</h1>");

    // Homepage renders /popup-timer card across locales
    for (const locale of ["en", "zh-hans", "ja", "ar", "ru"] as const) {
      const content = await getRootPageContent(locale);
      const rootHtml = renderToStaticMarkup(
        React.createElement(RootPage, { locale, content }),
      );
      expect(rootHtml).toContain(
        `href="${buildLocalizedPath("/popup-timer", locale)}"`,
      );
    }

    // Bidirectional links from /stage-timer, /obs-countdown-timer, and /presenter-timer
    const stageHtml = renderToStaticMarkup(
      React.createElement(StageToolPage, {
        page: stageToolPages["stage-timer"],
        chrome: enRootPageContent,
      }),
    );
    expect(stageHtml).toContain('href="/popup-timer"');

    const obsHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "en",
        page: getStreamToolPageCopy("en", "obs"),
        chrome: enRootPageContent,
      }),
    );
    expect(obsHtml).toContain('href="/popup-timer"');

    const presenterHtml = renderToStaticMarkup(
      React.createElement(PresenterTimerPage, {
        chrome: enRootPageContent,
        content: presenterTimerContent,
      }),
    );
    expect(presenterHtml).toContain('href="/popup-timer"');

    // Quick Pop Out button renders on StreamLiveTimerTool and StageTimerTool
    const streamToolHtml = renderToStaticMarkup(
      React.createElement(StreamLiveTimerTool, {
        locale: "en",
        pagePath: "/obs-countdown-timer",
        defaultTemplateId: "obs-starting-soon",
        labels: streamToolUiLabels.en,
      }),
    );
    expect(streamToolHtml).toContain('data-testid="quick-pop-out-obs-countdown-timer"');

    const stageToolHtml = renderToStaticMarkup(
      React.createElement(StageTimerTool, {
        slug: "presentation-timer",
        preset: stageToolPages["presentation-timer"].preset,
      }),
    );
    expect(stageToolHtml).toContain('data-testid="quick-pop-out-presentation-timer"');
  });
});
