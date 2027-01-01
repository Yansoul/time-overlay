// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/guides/add-countdown-to-tiktok-live"}
import { existsSync } from "node:fs";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { generateMetadata } from "@/app/(default)/guides/add-countdown-to-tiktok-live/page";
import { generateMetadata as generateLocalizedMetadata } from "@/app/(localized)/[locale]/guides/add-countdown-to-tiktok-live/page";
import { GET as getLocalizedMarkdown } from "@/app/(localized)/[locale]/md/[...path]/route";
import { GET as getMarkdown } from "@/app/md/[...path]/route";
import { GuideCtaLink } from "@/components/site/guide-cta-link";
import { GuidesIndexPage } from "@/components/site/guides-index-page";
import { StreamToolPage } from "@/components/site/stream-tool-page";
import { TiktokLiveGuidePage } from "@/components/site/tiktok-live-guide-page";
import { getRootPageContent } from "@/content/root";
import {
  getStreamToolPageCopy,
  getStreamToolUiLabels,
} from "@/content/stream-tools";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import { buildLocalizedPath, enabledLocales } from "@/lib/i18n";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import {
  isMarkdownMirrorLocale,
  MARKDOWN_MIRROR_LOCALES,
  TIKTOK_LIVE_GUIDE_SLUG,
} from "@/lib/markdown/mirrors";
import {
  buildSitemapEntries,
  TIKTOK_LIVE_GUIDE_PATH,
  tiktokLiveGuideLocales,
  type TiktokLiveGuideLocale,
} from "@/lib/site";
import officialAppLabels from "../fixtures/tiktok-live-guide-app-labels.json";

/** "Free, no watermark" and "turn on" in each language. */
const KEY_WORDS: Record<TiktokLiveGuideLocale, { free: RegExp; turnOn: RegExp }> = {
  en: { free: /^Free, no watermark/, turnOn: /turn(?: it)? on/i },
  es: { free: /^Gratis y sin marca de agua/, turnOn: /activa\b|actívala/i },
  pt: { free: /^Grátis e sem marca d'água/, turnOn: /\bative\b/i },
  ru: { free: /^Бесплатно, без водяного знака/, turnOn: /включите/i },
  fr: { free: /^Gratuit, sans filigrane/, turnOn: /activez/i },
  de: { free: /^Kostenlos, ohne Wasserzeichen/, turnOn: /schalte.* ein/i },
  ko: { free: /^무료, 워터마크 없음/, turnOn: /켜/ },
  ja: { free: /^無料、透かしなし/, turnOn: /オンに/ },
  fi: { free: /^Ilmainen, ei vesileimaa/, turnOn: /käyttöön/ },
  "zh-hans": { free: /^免费，没有水印/, turnOn: /打开「|打开它|勾选/ },
  "zh-hant": { free: /^免費，沒有浮水印/, turnOn: /開啟「|開啟它|勾選/ },
  ar: { free: /^مجاني وبدون علامة مائية/, turnOn: /فعّل/ },
  th: { free: /^ฟรี ไม่มีลายน้ำ/, turnOn: /เปิด/ },
  cs: { free: /^Zdarma, bez vodoznaku/, turnOn: /zapněte/i },
  hi: { free: /^मुफ़्त, कोई वॉटरमार्क नहीं/, turnOn: /चालू कर/ },
  nl: { free: /^Gratis, zonder watermerk/, turnOn: /\baan\b/ },
  sv: { free: /^Gratis, utan vattenstämpel/, turnOn: /slå på/i },
};

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]/;

async function renderGuide(locale: TiktokLiveGuideLocale): Promise<Document> {
  const html = renderToStaticMarkup(
    <TiktokLiveGuidePage
      locale={locale}
      chrome={await getRootPageContent(locale)}
    />,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

function jsonLd(doc: Document, type: string) {
  const nodes = [...doc.querySelectorAll('script[type="application/ld+json"]')]
    .flatMap((script) => JSON.parse(script.textContent ?? "null"));
  return nodes.find((node) => node["@type"] === type);
}

describe("TikTok LIVE guide", () => {
  afterEach(() => {
    delete window.pvuv;
    delete window.gtag;
    vi.unstubAllEnvs();
  });

  it("uses the agreed title, H1, canonical and hreflang", () => {
    const metadata = generateMetadata();
    expect(metadata.title).toEqual({
      absolute: "How to Add a Countdown Timer to TikTok LIVE (LIVE Studio)",
    });
    expect(getTiktokLiveGuideCopy("en").h1).toBe(
      "How to Add a Countdown Timer to TikTok LIVE",
    );
    expect(metadata.alternates?.canonical).toBe(TIKTOK_LIVE_GUIDE_PATH);
    expect(Object.keys(metadata.alternates?.languages ?? {}).sort()).toEqual(
      [...tiktokLiveGuideLocales, "x-default"].sort(),
    );
  });

  it.each(tiktokLiveGuideLocales)(
    "shows every FAQ answer as plain text that matches the structured data (%s)",
    async (locale) => {
      const doc = await renderGuide(locale);
      const copy = getTiktokLiveGuideCopy(locale);
      const faq = jsonLd(doc, "FAQPage");
      const paragraphs = [...doc.querySelectorAll("main p")].map(
        (node) => node.textContent,
      );

      expect(doc.querySelectorAll("main details")).toHaveLength(0);
      expect(faq.mainEntity).toHaveLength(copy.faqItems.length);
      for (const entry of faq.mainEntity) {
        expect(paragraphs).toContain(entry.acceptedAnswer.text);
      }
      expect(doc.querySelectorAll("h1")).toHaveLength(1);
      expect(doc.querySelector("main")?.textContent).not.toMatch(
        FORBIDDEN_DASH_PATTERN,
      );
      expect(copy.description.length).toBeLessThanOrEqual(160);

      const button = doc.querySelector('[data-placement="guide_tiktok_live_top"]');
      expect(button?.getAttribute("href")).toBe(
        `${buildLocalizedPath("/stream-timer", locale)}?size=portrait-1080`,
      );
      const image = doc.querySelector("main img")?.getAttribute("src");
      expect(existsSync(`public${image}`)).toBe(true);
    },
  );

  it("is published in all 17 languages that point to each other", async () => {
    expect(tiktokLiveGuideLocales).toEqual(enabledLocales);
    const expected = {
      ...Object.fromEntries(
        enabledLocales.map((locale) => [
          locale,
          buildLocalizedPath(TIKTOK_LIVE_GUIDE_PATH, locale),
        ]),
      ),
      "x-default": TIKTOK_LIVE_GUIDE_PATH,
    };
    const titles = new Set<unknown>();
    for (const locale of enabledLocales) {
      const metadata =
        locale === "en"
          ? generateMetadata()
          : await generateLocalizedMetadata({
              params: Promise.resolve({ locale }),
            });
      expect(metadata.alternates?.canonical).toBe(
        buildLocalizedPath(TIKTOK_LIVE_GUIDE_PATH, locale),
      );
      expect(metadata.alternates?.languages).toEqual(expected);
      titles.add((metadata.title as { absolute: string }).absolute);
    }
    expect(titles.size).toBe(enabledLocales.length);
  });

  it.each(tiktokLiveGuideLocales)(
    "names every control the way the reader sees it (%s)",
    async (locale) => {
      const chrome = await getRootPageContent(locale);
      const text = (await renderGuide(locale)).querySelector("main")!.textContent!;
      const toolPage = new DOMParser().parseFromString(
        renderToStaticMarkup(
          <StreamToolPage
            locale={locale}
            page={getStreamToolPageCopy(locale, "stream")}
            chrome={chrome}
          />,
        ),
        "text/html",
      ).querySelector("main")!.textContent!;
      const tool = getStreamToolUiLabels(locale);
      for (const label of [
        tool.copyButton,
        tool.resolutionLabel,
        tool.backgroundLabel,
        tool.transparentLabel,
        tool.solidLabel,
        tool.endBehaviorLabel,
        tool.endHold,
        tool.endHide,
        tool.endMessage,
        tool.endLoop,
        tool.modeUntil,
      ]) {
        expect(text).toContain(label);
        expect(toolPage).toContain(label);
      }
      const { studio, obs } = tiktokLiveGuideAppLabels[locale];
      for (const label of [...Object.values(studio), ...Object.values(obs)]) {
        expect(text).toContain(label);
      }
    },
  );

  it("uses the names taken from LIVE Studio 1.41.2 and OBS", () => {
    expect(tiktokLiveGuideAppLabels).toEqual(officialAppLabels);
  });

  it("tells the French panel and its option apart, since LIVE Studio names both alike", () => {
    const { screenAdaptation, fitToScreen, fillScreen } =
      tiktokLiveGuideAppLabels.fr.studio;
    expect(fitToScreen).toBe(screenAdaptation);
    const answer = getTiktokLiveGuideCopy("fr").faqItems[2].answer.replace(
      /\u00a0/g,
      " ",
    );
    expect(answer).toContain(`la fenêtre « ${screenAdaptation} »`);
    expect(answer).toContain(
      `l'option « ${fitToScreen} », qui porte le même nom que la fenêtre, et non « ${fillScreen} »`,
    );
  });

  it.each(tiktokLiveGuideLocales)(
    "gives width before height and says to turn the options on (%s)",
    (locale) => {
      const copy = getTiktokLiveGuideCopy(locale);
      const { free, turnOn } = KEY_WORDS[locale];
      const sized = [copy.intro, copy.studioSteps[3].body, copy.faqItems[2].answer];
      for (const text of sized) {
        const order = text
          .replace(/\d+ x \d+/g, "")
          .match(/(?<![\p{Script=Latin}\d])(?:W|H|1080|1920)(?![\p{Script=Latin}\d])/gu)
          ?.join(" ");
        expect(["W 1080 H 1920", "1080 W 1920 H"]).toContain(order);
      }
      for (const text of [
        ...sized,
        copy.studioSteps[5].body,
        copy.obsSteps[1].body,
      ]) {
        expect(text).toMatch(turnOn);
      }
      expect(copy.ctaNote).toMatch(free);
      expect(copy.ctaNote).not.toContain("Pro");
    },
  );

  it.each(tiktokLiveGuideLocales)("has no empty text (%s)", async (locale) => {
    const strings: string[] = [];
    JSON.stringify(getTiktokLiveGuideCopy(locale), (_key, value) => {
      if (typeof value === "string") {
        strings.push(value);
      }
      return value;
    });
    expect(strings.length).toBeGreaterThan(50);
    expect(strings.filter((text) => !text.trim())).toEqual([]);
  });

  it("explains the OBS option whose Thai name says something else", () => {
    expect(getTiktokLiveGuideCopy("th").obsSteps[1].body).toContain(
      tiktokLiveGuideAppLabels.en.obs.refreshOnActive,
    );
  });

  it("keeps French punctuation on the line of its word", () => {
    expect(JSON.stringify(getTiktokLiveGuideCopy("fr"))).not.toMatch(
      /« | [»?!:;]/,
    );
  });

  it("keeps sizes in order inside right-to-left text", async () => {
    const text = JSON.stringify(getTiktokLiveGuideCopy("ar"));
    const sizes = text.match(/.?\d+ ?x ?\d+.?/g) ?? [];
    expect(sizes.length).toBeGreaterThan(5);
    for (const size of sizes) {
      expect(size).toMatch(/^\u2066\d+ x \d+\u2069$/);
    }
  });

  it.each(MARKDOWN_MIRROR_LOCALES)(
    "has a Markdown mirror with the same text as the page (%s)",
    async (locale) => {
      const path = ["guides", TIKTOK_LIVE_GUIDE_SLUG];
      const response =
        locale === "en"
          ? await getMarkdown(new Request("https://timeoverlay.co"), {
              params: Promise.resolve({ path }),
            })
          : await getLocalizedMarkdown(new Request("https://timeoverlay.co"), {
              params: Promise.resolve({ locale, path }),
            });
      expect(response.status).toBe(200);
      const markdown = await response.text();

      // Everything a reader sees, in order, except the line above the heading
      // and the related links at the end.
      const doc = await renderGuide(locale);
      const sections = [...doc.querySelectorAll("article > section")].slice(0, -1);
      const shown = sections
        .flatMap((section) => [
          ...section.querySelectorAll("h1, h2, h3, p, figcaption, a[data-placement]"),
        ])
        .slice(1)
        .map((node) => node.textContent!.trim());
      const plain = markdown.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
      let position = 0;
      for (const text of shown) {
        const found = plain.indexOf(text, position);
        expect(found, text).toBeGreaterThanOrEqual(position);
        position = found + text.length;
      }
      expect(shown.length).toBeGreaterThan(50);

      const pageLinks = sections.flatMap((section) =>
        [...section.querySelectorAll("a")].map((link) =>
          new URL(link.getAttribute("href")!, "https://timeoverlay.co").href,
        ),
      );
      for (const href of pageLinks) {
        expect(markdown).toContain(`](${href})`);
      }

      const mirrorUrl = `https://timeoverlay.co${locale === "en" ? "" : `/${locale}`}/md${TIKTOK_LIVE_GUIDE_PATH}`;
      const metadata =
        locale === "en"
          ? generateMetadata()
          : await generateLocalizedMetadata({
              params: Promise.resolve({ locale }),
            });
      expect(metadata.alternates?.types?.["text/markdown"]).toBe(mirrorUrl);
      expect(buildLlmsTxt(locale)).toContain(`Markdown: ${mirrorUrl}`);
    },
  );

  it("points to no Markdown mirror in languages that have none", async () => {
    for (const locale of tiktokLiveGuideLocales) {
      if (isMarkdownMirrorLocale(locale)) {
        continue;
      }
      const metadata = await generateLocalizedMetadata({
        params: Promise.resolve({ locale }),
      });
      expect(metadata.alternates?.types).toBeUndefined();
    }
  });

  it("is linked from the stream timer, the guide index, llms.txt and the sitemap", async () => {
    for (const locale of tiktokLiveGuideLocales) {
      expect(
        renderToStaticMarkup(
          <StreamToolPage
            locale={locale}
            page={getStreamToolPageCopy(locale, "stream")}
            chrome={await getRootPageContent(locale)}
          />,
        ),
      ).toContain(
        `href="${buildLocalizedPath(TIKTOK_LIVE_GUIDE_PATH, locale)}"`,
      );
    }
    const chrome = await getRootPageContent("en");
    const render = (kind: "obs" | "stream") =>
      renderToStaticMarkup(
        <StreamToolPage
          locale="en"
          page={getStreamToolPageCopy("en", kind)}
          chrome={chrome}
        />,
      );
    const link = `href="${TIKTOK_LIVE_GUIDE_PATH}"`;
    expect(render("stream").split(link)).toHaveLength(2);
    expect(render("obs")).not.toContain(link);
    expect(
      renderToStaticMarkup(<GuidesIndexPage locale="en" chrome={chrome} />),
    ).toContain(link);
    expect(buildLlmsTxt("en")).toContain(
      `(https://timeoverlay.co${TIKTOK_LIVE_GUIDE_PATH})`,
    );
    expect(
      buildSitemapEntries().filter((entry) =>
        entry.url.endsWith(TIKTOK_LIVE_GUIDE_PATH),
      ),
    ).toHaveLength(tiktokLiveGuideLocales.length);
  });

  it("reports the button with its placement and no query string", async () => {
    vi.stubEnv("NODE_ENV", "production");
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    window.gtag = vi.fn<(...args: unknown[]) => void>();
    window.history.replaceState({}, "", `${TIKTOK_LIVE_GUIDE_PATH}?license=x`);
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    await act(async () =>
      root.render(
        <GuideCtaLink href="/stream-timer" placement="guide_tiktok_live_top">
          Go
        </GuideCtaLink>,
      ),
    );
    await act(async () => {
      const anchor = container.querySelector("a")!;
      anchor.addEventListener("click", (event) => event.preventDefault());
      anchor.click();
    });
    const payload = {
      placement: "guide_tiktok_live_top",
      sourcePath: TIKTOK_LIVE_GUIDE_PATH,
    };
    expect(window.pvuv).toHaveBeenCalledWith("event", "guide_cta_clicked", payload);
    expect(window.gtag).toHaveBeenCalledWith("event", "guide_cta_clicked", payload);
    await act(async () => root.unmount());
    container.remove();
  });
});
