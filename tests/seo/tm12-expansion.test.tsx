import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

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

import { metadata as subathonMetadata } from "@/app/(default)/subathon-timer/page";
import { metadata as stopwatchMetadata } from "@/app/(default)/stopwatch-overlay/page";
import { PopupTimerPage } from "@/components/popup-timer/popup-timer-page";
import { RootPage } from "@/components/site/root-page";
import { StreamToolPage } from "@/components/site/stream-tool-page";
import { StopwatchOverlayPage } from "@/components/stopwatch/stopwatch-overlay-page";
import { SubathonTimerPage } from "@/components/subathon/subathon-timer-page";
import { getPopupTimerPageCopy } from "@/content/popup-timer";
import enRootPageContent from "@/content/root/en";
import { stopwatchOverlayEnCopy } from "@/content/stopwatch-overlay/en";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { homepageStreamEntryCopy } from "@/content/stream-tools/ui-labels";
import {
  subathonTimerEnCopy,
  subathonTimerUiCopy,
} from "@/content/subathon-timer/en";
import { enabledLocales } from "@/lib/i18n";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import { POPUP_QUICK_PRESETS } from "@/lib/popup-timer/presets";
import {
  buildRobotsDefinition,
  buildSitemapEntries,
  STOPWATCH_OVERLAY_PATH,
  SUBATHON_TIMER_PATH,
  tiktokLiveGuideLocales,
} from "@/lib/site";

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]|——/;
const EXCLUDED_KEYWORDS_PATTERN =
  /\b(?:countdown maker|countdown generator|countdown creator|clock overlay|green screen timer)\b/i;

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

describe("TM-12 SEO, copy redlines, discovery files, and cross-links", () => {
  it("configures English-only metadata for /subathon-timer and /stopwatch-overlay with <=160 char descriptions and no hreflang alternates", () => {
    expect(subathonMetadata.title).toEqual({
      absolute: subathonTimerEnCopy.title,
    });
    expect(subathonMetadata.description).toBe(subathonTimerEnCopy.description);
    expect(subathonTimerEnCopy.description.length).toBeLessThanOrEqual(160);
    expect(subathonMetadata.alternates?.canonical).toBe(SUBATHON_TIMER_PATH);
    expect(subathonMetadata.alternates?.languages).toBeUndefined();

    expect(stopwatchMetadata.title).toEqual({
      absolute: stopwatchOverlayEnCopy.title,
    });
    expect(stopwatchMetadata.description).toBe(
      stopwatchOverlayEnCopy.description,
    );
    expect(stopwatchOverlayEnCopy.description.length).toBeLessThanOrEqual(160);
    expect(stopwatchMetadata.alternates?.canonical).toBe(
      STOPWATCH_OVERLAY_PATH,
    );
    expect(stopwatchMetadata.alternates?.languages).toBeUndefined();
  });

  it("renders SSR HTML for /subathon-timer with single H1, JSON-LD, no dead locale links, and bidirectional cross-links", () => {
    const html = renderToStaticMarkup(
      React.createElement(SubathonTimerPage, { chrome: enRootPageContent }),
    );

    const h1Matches = html.match(/<h1\b/g) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(html).toContain(">Subathon Timer</h1>");
    expect(html).toContain('"@type":"SoftwareApplication"');
    expect(html).toContain('"@type":"HowTo"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).not.toContain("<iframe");

    // Never renders dead language switcher links for non-English locales
    for (const locale of enabledLocales) {
      if (locale === "en") continue;
      expect(html).not.toContain(`href="/${locale}/subathon-timer"`);
    }

    // Outgoing cross-links
    expect(html).toContain('href="/stream-timer"');
    expect(html).toContain('href="/obs-countdown-timer"');
    expect(html).toContain('href="/stage-timer"');
    expect(html).toContain('href="/stopwatch-overlay"');
  });

  it("renders SSR HTML for /stopwatch-overlay with single H1, JSON-LD, no dead locale links, and bidirectional cross-links", () => {
    const html = renderToStaticMarkup(
      React.createElement(StopwatchOverlayPage, { chrome: enRootPageContent }),
    );

    const h1Matches = html.match(/<h1\b/g) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(html).toContain(">Stopwatch Overlay</h1>");
    expect(html).toContain('"@type":"SoftwareApplication"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).not.toContain("<iframe");

    // Never renders dead language switcher links for non-English locales
    for (const locale of enabledLocales) {
      if (locale === "en") continue;
      expect(html).not.toContain(`href="/${locale}/stopwatch-overlay"`);
    }

    // Outgoing cross-links
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/popup-timer"');
    expect(html).toContain('href="/obs-countdown-timer"');
  });

  it("links new pages from English homepage, /obs-countdown-timer, and /stream-timer without altering non-English pages", () => {
    const enHomeHtml = renderToStaticMarkup(
      React.createElement(RootPage, {
        locale: "en",
        content: enRootPageContent,
      }),
    );
    expect(enHomeHtml).toContain('href="/subathon-timer"');
    expect(enHomeHtml).toContain('href="/stopwatch-overlay"');
    expect(enHomeHtml).toContain("countdown timer for stream");

    const obsHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "en",
        page: getStreamToolPageCopy("en", "obs"),
        chrome: enRootPageContent,
      }),
    );
    expect(obsHtml).toContain('href="/subathon-timer"');
    expect(obsHtml).toContain('href="/stopwatch-overlay"');
    expect(obsHtml).toContain("countdown timer for stream");

    const streamHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "en",
        page: getStreamToolPageCopy("en", "stream"),
        chrome: enRootPageContent,
      }),
    );
    expect(streamHtml).toContain('href="/subathon-timer"');

    // English /stream-timer Title & Description carry "Countdown Timer for Stream"
    const enStream = getStreamToolPageCopy("en", "stream");
    expect(enStream.title).toContain("Countdown Timer for Stream");
    expect(enStream.description.toLowerCase()).toContain(
      "countdown timer for stream",
    );
    expect(enStream.description.length).toBeLessThanOrEqual(160);
    expect(homepageStreamEntryCopy.en.streamSummary.toLowerCase()).toContain(
      "countdown timer for stream",
    );
  });

  it("adds 60m (3600s) preset across all popup-timer locales and naturally strengthens 'on screen timer' in English copy", () => {
    expect(POPUP_QUICK_PRESETS.some((p) => p.label === "60m" && p.seconds === 3600)).toBe(
      true,
    );

    const enPopup = getPopupTimerPageCopy("en");
    expect(enPopup.title).toContain("Pop Up Timer");
    expect(enPopup.title).toContain("Always On Top");
    expect(enPopup.title).toContain("Floating");

    const bodyAndFaqText = collectStrings({
      sections: enPopup.sections,
      faqItems: enPopup.faqItems,
    })
      .map(([, text]) => text)
      .join(" ");
    const matches = bodyAndFaqText.match(/on screen timer/gi) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
    expect(matches.length).toBeLessThanOrEqual(4);

    // Any locale copy that lists the preset range up to 45 also names 60.
    for (const locale of enabledLocales) {
      const page = getPopupTimerPageCopy(locale);
      const text = collectStrings({ sections: page.sections, faqItems: page.faqItems })
        .map(([, value]) => value)
        .join(" ");
      if (/45/.test(text)) {
        expect({ locale, has60: /60/.test(text) }).toEqual({ locale, has60: true });
      }
    }

    // SSR renders 60m pill for English and non-English locales
    for (const locale of ["en", "ja", "ar"] as const) {
      const html = renderToStaticMarkup(
        React.createElement(PopupTimerPage, {
          locale,
          page: getPopupTimerPageCopy(locale),
          chrome: enRootPageContent,
        }),
      );
      expect(html).toContain('data-testid="preset-pill-60m"');
    }
  });

  it("expands sitemap.xml, updates /llms.txt, and preserves robots.txt Disallow rules", () => {
    const entries = buildSitemapEntries();
    expect(entries).toHaveLength(120 + tiktokLiveGuideLocales.length);

    const subathonEntry = entries.find(
      (e) => e.url === "https://timeoverlay.co/subathon-timer",
    );
    const stopwatchEntry = entries.find(
      (e) => e.url === "https://timeoverlay.co/stopwatch-overlay",
    );
    expect(subathonEntry).toBeDefined();
    expect(subathonEntry?.alternates).toBeUndefined();
    expect(stopwatchEntry).toBeDefined();
    expect(stopwatchEntry?.alternates).toBeUndefined();

    for (const locale of ["en", "zh-hans"] as const) {
      const llms = buildLlmsTxt(locale);
      expect(llms).toContain("https://timeoverlay.co/subathon-timer");
      expect(llms).toContain("https://timeoverlay.co/stopwatch-overlay");
    }

    const robots = buildRobotsDefinition();
    expect(robots.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: expect.arrayContaining(["/sync/", "/popup-timer/window"]),
    });
  });

  it("copy redline scan: zero em/en/double dashes and zero excluded keywords across all new TM-12 copy and components", () => {
    const violations: string[] = [];

    for (const [entryPath, text] of [
      ...collectStrings(subathonTimerEnCopy, "subathonTimerEnCopy"),
      ...collectStrings(subathonTimerUiCopy, "subathonTimerUiCopy"),
      ...collectStrings(stopwatchOverlayEnCopy, "stopwatchOverlayEnCopy"),
      ...collectStrings(getPopupTimerPageCopy("en"), "popupTimerEnCopy"),
      ...collectStrings(getStreamToolPageCopy("en", "stream"), "streamEnCopy"),
    ]) {
      if (FORBIDDEN_DASH_PATTERN.test(text)) {
        violations.push(`DASH ${entryPath}: ${text}`);
      }
      if (EXCLUDED_KEYWORDS_PATTERN.test(text)) {
        violations.push(`EXCLUDED ${entryPath}: ${text}`);
      }
    }

    const dirs = [
      path.resolve(process.cwd(), "src/components/subathon"),
      path.resolve(process.cwd(), "src/components/stopwatch"),
      path.resolve(process.cwd(), "src/components/sync"),
    ];
    for (const dir of dirs) {
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith(".tsx") && !file.endsWith(".ts")) continue;
        const src = fs.readFileSync(path.join(dir, file), "utf8");
        if (FORBIDDEN_DASH_PATTERN.test(src)) {
          violations.push(`DASH in ${path.basename(dir)}/${file}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
