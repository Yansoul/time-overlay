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

import { generateMetadata as generateEnObsMetadata } from "@/app/(default)/obs-countdown-timer/page";
import { generateMetadata as generateEnStreamMetadata } from "@/app/(default)/stream-timer/page";
import LocalizedObsRoute, {
  generateMetadata as generateLocalizedObsMetadata,
  generateStaticParams as generateObsStaticParams,
} from "@/app/(localized)/[locale]/obs-countdown-timer/page";
import LocalizedStreamRoute, {
  generateMetadata as generateLocalizedStreamMetadata,
  generateStaticParams as generateStreamStaticParams,
} from "@/app/(localized)/[locale]/stream-timer/page";
import { GuidePage } from "@/components/site/guide-page";
import { RootPage } from "@/components/site/root-page";
import { SiteHeader } from "@/components/site/site-header";
import { StreamLiveTimerTool } from "@/components/site/stream-live-timer-tool";
import { StreamToolPage } from "@/components/site/stream-tool-page";
import { getGuidePageContent } from "@/content/guides";
import { getProCtaCopy } from "@/content/pro-cta";
import enRootPageContent from "@/content/root/en";
import deRootPageContent from "@/content/root/de";
import ruRootPageContent from "@/content/root/ru";
import zhHansRootPageContent from "@/content/root/zh-hans";
import { getRootPageContent } from "@/content/root";
import {
  getStreamToolPageCopy,
  streamToolPagesByLocale,
} from "@/content/stream-tools";
import { obsStepDiagramCopyByLocale } from "@/content/stream-tools/diagram-labels";
import {
  homepageStreamEntryCopy,
  streamToolUiLabels,
} from "@/content/stream-tools/ui-labels";
import {
  buildLocalizedPath,
  defaultLocale,
  enabledLocales,
  type EnabledLocale,
} from "@/lib/i18n";
import {
  buildSitemapEntries,
  isStreamToolPublishedLocale,
  streamToolPublishedLocales,
  tiktokLiveGuideLocales,
} from "@/lib/site";
import { buildStreamToolPath } from "@/lib/site-navigation";

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]|——/;

const EXPECTED_OBS_TABLE: Record<
  EnabledLocale,
  { title: string; h1: string; tier: "en" | "A" | "B" | "C" }
> = {
  en: {
    title:
      "OBS Countdown Timer | Transparent OBS Timer | Time Overlay",
    h1: "OBS Countdown Timer",
    tier: "en",
  },
  ru: {
    title: "Таймер для OBS | прозрачный оверлей и ссылка для Browser Source",
    h1: "Таймер для OBS",
    tier: "A",
  },
  es: {
    title: "Temporizador para OBS | cuenta atrás transparente con enlace",
    h1: "Temporizador para OBS",
    tier: "A",
  },
  pt: {
    title: "Contador para OBS | cronômetro transparente com link",
    h1: "Contador para OBS",
    tier: "A",
  },
  fr: {
    title: "Minuteur OBS | compte à rebours transparent avec lien",
    h1: "Minuteur OBS",
    tier: "B",
  },
  de: {
    title: "OBS Timer & OBS Countdown | Transparente Browserquelle",
    h1: "OBS Timer & OBS Countdown",
    tier: "A",
  },
  ja: {
    title: "OBS タイマー｜透過背景のカウントダウンをブラウザソースで",
    h1: "OBS タイマー",
    tier: "A",
  },
  ko: {
    title: "OBS 타이머 | 투명 카운트다운, 브라우저 소스로 바로",
    h1: "OBS 타이머",
    tier: "A",
  },
  fi: {
    title: "OBS-ajastin | läpinäkyvä lähtölaskenta striimiin",
    h1: "OBS-ajastin",
    tier: "C",
  },
  "zh-hans": {
    title: "OBS 倒计时｜透明背景倒计时，浏览器源直接用",
    h1: "OBS 倒计时",
    tier: "B",
  },
  "zh-hant": {
    title: "OBS 倒數計時｜透明背景倒數，瀏覽器源直接用",
    h1: "OBS 倒數計時",
    tier: "A",
  },
  ar: {
    title: "مؤقت OBS | عد تنازلي شفاف مع رابط مصدر المتصفح",
    h1: "مؤقت OBS",
    tier: "C",
  },
  th: {
    title: "ตัวจับเวลา OBS | นับถอยหลังพื้นหลังโปร่งใส",
    h1: "ตัวจับเวลา OBS",
    tier: "C",
  },
  cs: {
    title: "Časovač pro OBS | průhledné odpočítávání s odkazem",
    h1: "Časovač pro OBS",
    tier: "C",
  },
  hi: {
    title: "OBS टाइमर | पारदर्शी काउंटडाउन और ब्राउज़र सोर्स लिंक",
    h1: "OBS टाइमर",
    tier: "C",
  },
  nl: {
    title: "OBS-timer | transparante aftelling voor je stream",
    h1: "OBS-timer",
    tier: "B",
  },
  sv: {
    title: "OBS-timer | transparent nedräkning för din stream",
    h1: "OBS-timer",
    tier: "B",
  },
};

const EXPECTED_STREAM_TABLE: Record<
  EnabledLocale,
  { title: string; h1: string; tier: "en" | "A" | "B" | "C" }
> = {
  en: {
    title:
      "Stream Timer | Countdown Timer for Stream (OBS, Twitch & TikTok LIVE) | Time Overlay",
    h1: "Stream Timer",
    tier: "en",
  },
  ru: {
    title: "Таймер для стрима | прозрачный оверлей для OBS и TikTok Live",
    h1: "Таймер для стрима",
    tier: "A",
  },
  es: {
    title: "Temporizador para live | cuenta atrás transparente para stream",
    h1: "Temporizador para live",
    tier: "A",
  },
  pt: {
    title: "Contador para stream | cronômetro transparente para OBS",
    h1: "Contador para stream",
    tier: "A",
  },
  fr: {
    title: "Minuteur pour stream | compte à rebours transparent OBS",
    h1: "Minuteur pour stream",
    tier: "B",
  },
  de: {
    title: "Stream Timer | Transparenter Countdown für OBS & Twitch",
    h1: "Stream Timer",
    tier: "A",
  },
  ja: {
    title: "配信タイマー｜透過カウントダウンをOBS・TikTok LIVEに",
    h1: "配信タイマー",
    tier: "A",
  },
  ko: {
    title: "방송 타이머 | 투명 카운트다운 오버레이",
    h1: "방송 타이머",
    tier: "A",
  },
  fi: {
    title: "Striimajastin | läpinäkyvä lähtölaskenta lähetykseen",
    h1: "Striimajastin",
    tier: "C",
  },
  "zh-hans": {
    title: "直播倒计时｜透明背景计时器，OBS 与 TikTok LIVE 直接用",
    h1: "直播倒计时",
    tier: "B",
  },
  "zh-hant": {
    title: "直播倒數計時器｜透明背景，OBS 與 TikTok LIVE 直接用",
    h1: "直播倒數計時器",
    tier: "A",
  },
  ar: {
    title: "مؤقت للبث المباشر | عد تنازلي شفاف لـ OBS و TikTok LIVE",
    h1: "مؤقت للبث المباشر",
    tier: "C",
  },
  th: {
    title: "ตัวจับเวลาไลฟ์สด | นับถอยหลังโปร่งใสสำหรับ OBS และ TikTok LIVE",
    h1: "ตัวจับเวลาไลฟ์สด",
    tier: "C",
  },
  cs: {
    title: "Časovač na stream | průhledné odpočítávání pro OBS",
    h1: "Časovač na stream",
    tier: "C",
  },
  hi: {
    title: "स्ट्रीम टाइमर | OBS और TikTok LIVE के लिए पारदर्शी काउंटडाउन",
    h1: "स्ट्रीम टाइमर",
    tier: "C",
  },
  nl: {
    title: "Stream timer | transparante aftelling voor OBS",
    h1: "Stream timer",
    tier: "B",
  },
  sv: {
    title: "Stream-timer | transparent nedräkning för OBS",
    h1: "Stream-timer",
    tier: "B",
  },
};

function collectStrings(value: unknown, pathPrefix = "root"): Array<[string, string]> {
  if (typeof value === "string") {
    return [[pathPrefix, value]];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) =>
      collectStrings(entry, `${pathPrefix}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectStrings(entry, `${pathPrefix}.${key}`),
    );
  }
  return [];
}

const TM10_NEW_LOCALES: readonly EnabledLocale[] = [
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

describe("TM-4/TM-5/TM-10 SEO expansion: /obs-countdown-timer and /stream-timer (all 17 locales published, 34 pages)", () => {
  it("matches exact Titles, H1s, tiers across all 34 locale configs and emits 17-locale canonicals + 18-entry bidirectional hreflang", async () => {
    expect(enabledLocales).toHaveLength(17);
    expect(streamToolPublishedLocales).toEqual(enabledLocales);
    expect(streamToolPublishedLocales).toHaveLength(17);

    const expectedStaticParams = streamToolPublishedLocales
      .filter((locale) => locale !== defaultLocale)
      .map((locale) => ({ locale }));
    expect(generateObsStaticParams()).toEqual(expectedStaticParams);
    expect(generateStreamStaticParams()).toEqual(expectedStaticParams);

    for (const locale of enabledLocales) {
      const obsCopy = getStreamToolPageCopy(locale, "obs");
      const streamCopy = getStreamToolPageCopy(locale, "stream");

      expect(obsCopy.title).toBe(EXPECTED_OBS_TABLE[locale].title);
      expect(obsCopy.h1).toBe(EXPECTED_OBS_TABLE[locale].h1);
      expect(obsCopy.tier).toBe(EXPECTED_OBS_TABLE[locale].tier);

      expect(streamCopy.title).toBe(EXPECTED_STREAM_TABLE[locale].title);
      expect(streamCopy.h1).toBe(EXPECTED_STREAM_TABLE[locale].h1);
      expect(streamCopy.tier).toBe(EXPECTED_STREAM_TABLE[locale].tier);

      if (!isStreamToolPublishedLocale(locale)) {
        continue;
      }

      const obsMeta =
        locale === defaultLocale
          ? await generateEnObsMetadata()
          : await generateLocalizedObsMetadata({
              params: Promise.resolve({ locale }),
            });
      const streamMeta =
        locale === defaultLocale
          ? await generateEnStreamMetadata()
          : await generateLocalizedStreamMetadata({
              params: Promise.resolve({ locale }),
            });

      expect(obsMeta.title).toEqual({ absolute: EXPECTED_OBS_TABLE[locale].title });
      expect(streamMeta.title).toEqual({
        absolute: EXPECTED_STREAM_TABLE[locale].title,
      });

      const expectedObsCanonical = buildLocalizedPath(
        "/obs-countdown-timer",
        locale,
      );
      const expectedStreamCanonical = buildLocalizedPath(
        "/stream-timer",
        locale,
      );
      expect(obsMeta.alternates?.canonical).toBe(expectedObsCanonical);
      expect(streamMeta.alternates?.canonical).toBe(expectedStreamCanonical);

      const obsLanguages = obsMeta.alternates?.languages as Record<string, string>;
      const streamLanguages = streamMeta.alternates?.languages as Record<
        string,
        string
      >;
      expect(Object.keys(obsLanguages)).toHaveLength(
        streamToolPublishedLocales.length + 1,
      );
      expect(Object.keys(streamLanguages)).toHaveLength(
        streamToolPublishedLocales.length + 1,
      );
      expect(obsLanguages["x-default"]).toBe("/obs-countdown-timer");
      expect(streamLanguages["x-default"]).toBe("/stream-timer");
      for (const altLocale of streamToolPublishedLocales) {
        expect(obsLanguages[altLocale]).toBe(
          buildLocalizedPath("/obs-countdown-timer", altLocale),
        );
        expect(streamLanguages[altLocale]).toBe(
          buildLocalizedPath("/stream-timer", altLocale),
        );
      }
    }
  });

  it("rejects /en/... and unknown locales with notFound while rendering all 9 newly opened TM-10 locales", async () => {
    await expect(
      LocalizedObsRoute({ params: Promise.resolve({ locale: "en" }) }),
    ).rejects.toThrow("notFound");
    await expect(
      LocalizedStreamRoute({ params: Promise.resolve({ locale: "xx" }) }),
    ).rejects.toThrow("notFound");

    for (const locale of TM10_NEW_LOCALES) {
      const obsEl = await LocalizedObsRoute({
        params: Promise.resolve({ locale }),
      });
      const streamEl = await LocalizedStreamRoute({
        params: Promise.resolve({ locale }),
      });
      const obsHtml = renderToStaticMarkup(obsEl);
      const streamHtml = renderToStaticMarkup(streamEl);

      expect(obsHtml).toContain(`>${EXPECTED_OBS_TABLE[locale].h1}</h1>`);
      expect(streamHtml).toContain(`>${EXPECTED_STREAM_TABLE[locale].h1}</h1>`);
      expect(obsHtml).toContain(`href="/${locale}/pro"`);
      expect(streamHtml).toContain(`href="/${locale}/pro"`);
      expect(obsHtml).toContain('href="/llms.txt"');
      expect(streamHtml).toContain('href="/llms.txt"');
      expect(obsHtml).toContain('data-testid="quick-pop-out-obs-countdown-timer"');
      expect(streamHtml).toContain('data-testid="quick-pop-out-stream-timer"');
      expect(FORBIDDEN_DASH_PATTERN.test(obsHtml)).toBe(false);
      expect(FORBIDDEN_DASH_PATTERN.test(streamHtml)).toBe(false);
    }
  });

  it("lists all 34 published stream tool URLs in sitemap with complete 18-entry bidirectional hreflang alternates", () => {
    const entries = buildSitemapEntries();
    expect(entries).toHaveLength(120 + tiktokLiveGuideLocales.length);

    const obsEntries = entries.filter((entry) =>
      /\/obs-countdown-timer$/.test(entry.url),
    );
    const streamEntries = entries.filter((entry) =>
      /\/stream-timer$/.test(entry.url),
    );

    expect(obsEntries).toHaveLength(17);
    expect(streamEntries).toHaveLength(17);

    for (const locale of streamToolPublishedLocales) {
      const expectedObsUrl = `https://timeoverlay.co${buildLocalizedPath("/obs-countdown-timer", locale)}`;
      const expectedStreamUrl = `https://timeoverlay.co${buildLocalizedPath("/stream-timer", locale)}`;
      const obsEntry = obsEntries.find((entry) => entry.url === expectedObsUrl);
      const streamEntry = streamEntries.find(
        (entry) => entry.url === expectedStreamUrl,
      );

      expect(obsEntry).toBeDefined();
      expect(streamEntry).toBeDefined();
      expect(Object.keys(obsEntry?.alternates?.languages ?? {})).toHaveLength(18);
      expect(Object.keys(streamEntry?.alternates?.languages ?? {})).toHaveLength(
        18,
      );
      expect(obsEntry?.alternates?.languages?.["x-default"]).toBe(
        "https://timeoverlay.co/obs-countdown-timer",
      );
      expect(streamEntry?.alternates?.languages?.["x-default"]).toBe(
        "https://timeoverlay.co/stream-timer",
      );
    }
  });

  it("regression lock: preserves English, German, and Russian homepage Title/H1 untouched", () => {
    expect(enRootPageContent.metadata.title).toBe(
      "Countdown Timer Overlay Generator — Transparent Timer | Time Overlay",
    );
    expect(enRootPageContent.generatorHero.heading).toBe(
      "Build a transparent timer overlay, preview the countdown, then export it for your video edit.",
    );
    expect(deRootPageContent.metadata.title).toBe(
      "Countdown-Overlay-Timer für Videos und Livestreams",
    );
    expect(deRootPageContent.generatorHero.heading).toBe(
      "Lege die Dauer fest, prüfe den Frame in der Vorschau und exportiere dann dein Timer-Asset.",
    );
    expect(ruRootPageContent.metadata.title).toBe(
      "Генератор таймера-оверлея с обратным отсчётом для видео и стримов",
    );
    expect(ruRootPageContent.generatorHero.heading).toBe(
      "Задайте длительность, проверьте кадр в предпросмотре и экспортируйте готовый таймер.",
    );
  });

  it("renders homepage internal links to both new tool pages across locales, with prominent /ru/stream-timer entry on /ru", async () => {
    const ruMarkup = renderToStaticMarkup(
      React.createElement(RootPage, {
        locale: "ru",
        content: ruRootPageContent,
      }),
    );
    expect(ruMarkup).toContain('href="/ru/stream-timer"');
    expect(ruMarkup).toContain('href="/ru/obs-countdown-timer"');
    expect(ruMarkup).toContain("Таймер для стрима");
    // /ru features /ru/stream-timer prominently ahead of /ru/obs-countdown-timer.
    expect(ruMarkup.indexOf('href="/ru/stream-timer"')).toBeLessThan(
      ruMarkup.indexOf('href="/ru/obs-countdown-timer"'),
    );

    for (const locale of [
      "en",
      "de",
      "es",
      "ja",
      ...TM10_NEW_LOCALES,
    ] as const) {
      const content = await getRootPageContent(locale);
      const markup = renderToStaticMarkup(
        React.createElement(RootPage, { locale, content }),
      );
      const expectedObsHref = buildLocalizedPath("/obs-countdown-timer", locale);
      const expectedStreamHref = buildLocalizedPath("/stream-timer", locale);
      expect(buildStreamToolPath("/obs-countdown-timer", locale)).toBe(
        expectedObsHref,
      );
      expect(buildStreamToolPath("/stream-timer", locale)).toBe(
        expectedStreamHref,
      );
      expect(markup).toContain(`href="${expectedObsHref}"`);
      expect(markup).toContain(`href="${expectedStreamHref}"`);
    }

    const deMarkup = renderToStaticMarkup(
      React.createElement(RootPage, {
        locale: "de",
        content: deRootPageContent,
      }),
    );
    expect(deMarkup).toContain('href="/de/obs-countdown-timer"');
    expect(deMarkup).toContain('href="/de/stream-timer"');
  });

  it("repositions /guides/add-countdown-to-obs as a 3-step tutorial with top tool link and links /guides/transparent-overlay-for-twitch to /stream-timer", () => {
    const enObsGuide = getGuidePageContent("en", "add-countdown-to-obs");
    expect(enObsGuide.guide.title).toBe(
      "How to Add a Countdown Timer in OBS (Browser Source, 3 Steps)",
    );
    expect(enObsGuide.guide.toolCallout?.href).toBe("/obs-countdown-timer");

    const enObsHtml = renderToStaticMarkup(
      React.createElement(GuidePage, {
        guide: enObsGuide.guide,
        guideChrome: enObsGuide.chrome,
        content: enRootPageContent,
        locale: "en",
        slug: "add-countdown-to-obs",
      }),
    );
    expect(enObsHtml).toContain('href="/obs-countdown-timer"');

    const zhObsGuide = getGuidePageContent("zh-hans", "add-countdown-to-obs");
    expect(zhObsGuide.guide.toolCallout?.href).toBe("/obs-countdown-timer");
    const zhObsHtml = renderToStaticMarkup(
      React.createElement(GuidePage, {
        guide: zhObsGuide.guide,
        guideChrome: zhObsGuide.chrome,
        content: zhHansRootPageContent,
        locale: "zh-hans",
        slug: "add-countdown-to-obs",
      }),
    );
    expect(zhObsHtml).toContain(
      `href="${buildStreamToolPath("/obs-countdown-timer", "zh-hans")}"`,
    );

    const enTwitchGuide = getGuidePageContent(
      "en",
      "transparent-overlay-for-twitch",
    );
    expect(enTwitchGuide.guide.toolCallout?.href).toBe("/stream-timer");
    const enTwitchHtml = renderToStaticMarkup(
      React.createElement(GuidePage, {
        guide: enTwitchGuide.guide,
        guideChrome: enTwitchGuide.chrome,
        content: enRootPageContent,
        locale: "en",
        slug: "transparent-overlay-for-twitch",
      }),
    );
    expect(enTwitchHtml).toContain('href="/stream-timer"');

    const zhTwitchGuide = getGuidePageContent(
      "zh-hans",
      "transparent-overlay-for-twitch",
    );
    expect(zhTwitchGuide.guide.toolCallout?.href).toBe("/stream-timer");
  });

  it("renders SSR HTML with H1, JSON-LD, 3-step visual diagrams, and internal links for new tool pages", () => {
    const obsHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "en",
        page: getStreamToolPageCopy("en", "obs"),
        chrome: enRootPageContent,
      }),
    );
    expect(obsHtml).toContain(">OBS Countdown Timer</h1>");
    expect(obsHtml).toContain("OBS timer");
    expect(obsHtml).toContain("timer for OBS");
    expect(obsHtml).toContain('"@type":"SoftwareApplication"');
    expect(obsHtml).toContain('"@type":"HowTo"');
    expect(obsHtml).toContain('"@type":"FAQPage"');
    expect(obsHtml).toContain('"@type":"BreadcrumbList"');
    expect(obsHtml).toContain("STEP 01 | TIME OVERLAY LIVE LINK");
    expect(obsHtml).toContain("STEP 02 | OBS STUDIO BROWSER SOURCE");
    expect(obsHtml).toContain("STEP 03 | TRANSPARENT LIVE OVERLAY IN OBS");
    expect(obsHtml).toContain('href="/stream-timer"');
    expect(obsHtml).toContain('href="/guides/add-countdown-to-obs"');

    // German OBS & Stream pages render localized German SVG text, FAQ JSON-LD, and mutual links.
    const deObsHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "de",
        page: getStreamToolPageCopy("de", "obs"),
        chrome: deRootPageContent,
      }),
    );
    expect(deObsHtml).toContain(">OBS Timer &amp; OBS Countdown</h1>");
    expect(deObsHtml).toContain("SCHRITT 01 | LIVE-LINK KOPIEREN");
    expect(deObsHtml).toContain('"@type":"FAQPage"');
    expect(deObsHtml).toContain('href="/de/stream-timer"');
    expect(deObsHtml).not.toContain("STEP 01 | TIME OVERLAY LIVE LINK");

    const deStreamHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "de",
        page: getStreamToolPageCopy("de", "stream"),
        chrome: deRootPageContent,
      }),
    );
    expect(deStreamHtml).toContain(">Stream Timer</h1>");
    expect(deStreamHtml).toContain('"@type":"FAQPage"');
    expect(deStreamHtml).toContain('href="/de/obs-countdown-timer"');

    // Localized OBS pages render localized inline SVG text with zero English SVG leakage.
    const jaObsHtml = renderToStaticMarkup(
      React.createElement(StreamToolPage, {
        locale: "ja",
        page: getStreamToolPageCopy("ja", "obs"),
        chrome: enRootPageContent,
      }),
    );
    expect(jaObsHtml).toContain("手順 01 | ライブ用 URL をコピー");
    expect(jaObsHtml).not.toContain("STEP 01 | TIME OVERLAY LIVE LINK");

    // Tier C keeps copy minimal (no long body paragraphs).
    const fiStream = getStreamToolPageCopy("fi", "stream");
    expect(fiStream.bodyParagraphs).toBeUndefined();
    expect(fiStream.sections).toBeUndefined();
  });

  it("renders visible 3-step setup cards and matching HowTo JSON-LD across all 34 pages (no hidden schema)", () => {
    for (const locale of enabledLocales) {
      for (const kind of ["obs", "stream"] as const) {
        const page = getStreamToolPageCopy(locale, kind);
        const html = renderToStaticMarkup(
          React.createElement(StreamToolPage, {
            locale,
            page,
            chrome: enRootPageContent,
          }),
        );
        const hasVisibleSteps =
          html.includes(`>${page.setupHeading}</h2>`) &&
          html.includes(`>${page.setupSteps[0].title}</h3>`);
        const hasHowTo = html.includes('"@type":"HowTo"');
        expect(hasVisibleSteps, `${locale}/${kind} missing visible setup steps`).toBe(
          true,
        );
        expect(hasHowTo, `${locale}/${kind} HowTo JSON-LD visibility mismatch`).toBe(
          hasVisibleSteps,
        );
      }
    }
  });

  it("uses natural Devanagari Hindi across Title, H1, copy, and UI labels on /hi", () => {
    const devanagariPattern = /[\u0900-\u097F]/;
    const hiObs = getStreamToolPageCopy("hi", "obs");
    const hiStream = getStreamToolPageCopy("hi", "stream");

    expect(hiObs.title).toBe(
      "OBS टाइमर | पारदर्शी काउंटडाउन और ब्राउज़र सोर्स लिंक",
    );
    expect(hiObs.h1).toBe("OBS टाइमर");
    expect(hiStream.title).toBe(
      "स्ट्रीम टाइमर | OBS और TikTok LIVE के लिए पारदर्शी काउंटडाउन",
    );
    expect(hiStream.h1).toBe("स्ट्रीम टाइमर");

    expect(hiObs.heroLead).toMatch(devanagariPattern);
    expect(hiObs.heroLead).toContain("OBS टाइमर");
    expect(hiObs.description).toMatch(devanagariPattern);
    expect(hiStream.heroLead).toMatch(devanagariPattern);
    expect(hiStream.heroLead).toContain("स्ट्रीम टाइमर");
    expect(hiStream.description).toMatch(devanagariPattern);

    expect(streamToolUiLabels.hi.copyButton).toMatch(devanagariPattern);
    expect(streamToolUiLabels.hi.dimensionsHint).toMatch(devanagariPattern);
    expect(homepageStreamEntryCopy.hi.heading).toMatch(devanagariPattern);
    expect(homepageStreamEntryCopy.hi.openLabel).toMatch(devanagariPattern);
  });

  it("keeps Step 1 SVG URL aligned with canonical /live?v=1& format", () => {
    const step1Svg = fs.readFileSync(
      path.resolve(process.cwd(), "public/images/obs-step-1-copy-link.svg"),
      "utf8",
    );
    expect(step1Svg).toContain(
      "https://timeoverlay.co/live?v=1&amp;mode=countdown&amp;duration=300...",
    );
  });

  it("zero-dash scan: contains no em-dash, en-dash, or Chinese double-dash across all new/modified copy and SVG assets", () => {
    const targets: Array<[string, unknown]> = [
      ["streamToolPagesByLocale", streamToolPagesByLocale],
      ["obsStepDiagramCopyByLocale", obsStepDiagramCopyByLocale],
      ["streamToolUiLabels", streamToolUiLabels],
      ["homepageStreamEntryCopy", homepageStreamEntryCopy],
      ["guide.en.obs", getGuidePageContent("en", "add-countdown-to-obs").guide],
      [
        "guide.zh-hans.obs",
        getGuidePageContent("zh-hans", "add-countdown-to-obs").guide,
      ],
      [
        "guide.en.twitch",
        getGuidePageContent("en", "transparent-overlay-for-twitch").guide,
      ],
      [
        "guide.zh-hans.twitch",
        getGuidePageContent("zh-hans", "transparent-overlay-for-twitch").guide,
      ],
    ];

    const violations: string[] = [];
    for (const [label, value] of targets) {
      for (const [entryPath, text] of collectStrings(value, label)) {
        if (FORBIDDEN_DASH_PATTERN.test(text)) {
          violations.push(`${entryPath}: ${text}`);
        }
      }
    }

    const svgFiles = [
      "public/images/obs-step-1-copy-link.svg",
      "public/images/obs-step-2-browser-source.svg",
      "public/images/obs-step-3-transparent-live.svg",
    ];
    for (const svgRelPath of svgFiles) {
      const svgContent = fs.readFileSync(
        path.resolve(process.cwd(), svgRelPath),
        "utf8",
      );
      if (FORBIDDEN_DASH_PATTERN.test(svgContent)) {
        violations.push(`${svgRelPath} contains forbidden dash`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("CLS regression lock: StreamLiveTimerTool SSR canvas emits explicit intrinsic width/height for landscape and vertical templates", () => {
    const landscapeHtml = renderToStaticMarkup(
      React.createElement(StreamLiveTimerTool, {
        locale: "en",
        pagePath: "/obs-countdown-timer",
        defaultTemplateId: "obs-starting-soon",
        labels: streamToolUiLabels.en,
      }),
    );
    expect(landscapeHtml).toMatch(/<canvas[^>]*width="1920"[^>]*height="1080"/);

    const verticalHtml = renderToStaticMarkup(
      React.createElement(StreamLiveTimerTool, {
        locale: "en",
        pagePath: "/stream-timer",
        defaultTemplateId: "vertical-stream",
        labels: streamToolUiLabels.en,
      }),
    );
    expect(verticalHtml).toMatch(/<canvas[^>]*width="1080"[^>]*height="1920"/);
  });

  it("CLS regression lock: SiteHeader reserves a content-sized h-8 slot and renders a real SSR Pro <a> link", () => {
    for (const locale of ["en", "de", "ru"] as const) {
      const expectedLabel = getProCtaCopy(locale).headerUpgradeLabel;
      const expectedProHref = buildLocalizedPath("/pro", locale);
      const headerHtml = renderToStaticMarkup(
        React.createElement(SiteHeader, {
          locale,
          navItems: [
            { href: "/#tool", label: "Tool" },
            { href: "/guides", label: "Guides" },
          ],
          shellLabel: "Public Shell",
          siteName: "Time Overlay",
        }),
      );

      expect(headerHtml).toContain("inline-grid h-8 shrink-0 items-center");
      expect(headerHtml).toMatch(
        new RegExp(
          `<span aria-hidden="true"[^>]*class="[^"]*\\binvisible\\b[^"]*\\bh-8\\b[^"]*"[^>]*>${expectedLabel}</span>`,
        ),
      );
      expect(headerHtml).toMatch(
        new RegExp(`<a[^>]*href="${expectedProHref}"[^>]*>${expectedLabel}</a>`),
      );
    }
  });
});
