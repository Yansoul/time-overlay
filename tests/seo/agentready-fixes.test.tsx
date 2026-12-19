import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-geist-sans" }),
  Geist_Mono: () => ({ variable: "font-geist-mono" }),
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

import { generateMetadata as generateDefaultLayoutMetadata } from "@/app/(default)/layout";
import { generateMetadata as generateCompareMetadata } from "@/app/(default)/compare/transparent-overlay-formats/page";
import { generateMetadata as generateGuideMetadata } from "@/app/(default)/guides/[slug]/page";
import { generateMetadata as generateLocalizedLayoutMetadata } from "@/app/(localized)/[locale]/layout";
import { generateMetadata as generateLocalizedCompareMetadata } from "@/app/(localized)/[locale]/compare/transparent-overlay-formats/page";
import { generateMetadata as generateLocalizedGuideMetadata } from "@/app/(localized)/[locale]/guides/[slug]/page";
import { generateStaticParams as generateEnMdParams } from "@/app/md/[...path]/route";
import { generateStaticParams as generateLocalizedMdParams } from "@/app/(localized)/[locale]/md/[...path]/route";
import { RootPage } from "@/components/site/root-page";
import { getProCtaCopy } from "@/content/pro-cta";
import { getRootPageContent } from "@/content/root";
import { buildLocalizedPath, type EnabledLocale } from "@/lib/i18n";
import {
  COMPARE_SLUGS,
  GUIDE_SLUGS,
  listMarkdownMirrorEntries,
  resolveMarkdownMirrorPath,
  resolveMarkdownMirrorUrlForPathname,
} from "@/lib/markdown/mirrors";
import { createPageMetadata } from "@/lib/site";

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]|——/;

describe("TM-9 AgentReady fixes", () => {
  it("keeps the Markdown mirror map in exact 1-to-1 sync with every /md/* static route", () => {
    const enRouteMirrors = generateEnMdParams().map(
      ({ path }) => `/md/${path.join("/")}`,
    );
    const localizedRouteMirrors = generateLocalizedMdParams().map(
      ({ locale, path }) => `/${locale}/md/${path.join("/")}`,
    );
    const expectedMirrors = [...enRouteMirrors, ...localizedRouteMirrors].sort();

    const entries = listMarkdownMirrorEntries();
    const mappedMirrors = entries.map((entry) => entry.mirrorPath).sort();

    expect(mappedMirrors).toEqual(expectedMirrors);
    expect(entries).toHaveLength(16);

    for (const entry of entries) {
      expect(resolveMarkdownMirrorUrlForPathname(entry.pagePath)).toBe(
        entry.mirrorUrl,
      );
    }
  });

  it("emits text/markdown alternate metadata on all 16 mirrored pages while preserving hreflang and canonical", async () => {
    const enHomeMeta = await generateDefaultLayoutMetadata();
    expect(enHomeMeta.alternates?.types?.["text/markdown"]).toBe(
      "https://timeoverlay.co/md/home",
    );
    expect(enHomeMeta.alternates?.canonical).toBe("/");
    expect(
      Object.keys(enHomeMeta.alternates?.languages ?? {}),
    ).toHaveLength(18);

    const zhHomeMeta = await generateLocalizedLayoutMetadata({
      params: Promise.resolve({ locale: "zh-hans" }),
    });
    expect(zhHomeMeta.alternates?.types?.["text/markdown"]).toBe(
      "https://timeoverlay.co/zh-hans/md/home",
    );
    expect(zhHomeMeta.alternates?.canonical).toBe("/zh-hans");

    // Non-zh-hans locales have no static /<locale>/md/home route and must not emit 404 alternates.
    const deHomeMeta = await generateLocalizedLayoutMetadata({
      params: Promise.resolve({ locale: "de" }),
    });
    expect(deHomeMeta.alternates?.types?.["text/markdown"]).toBeUndefined();

    const enCompareMeta = await generateCompareMetadata();
    expect(enCompareMeta.alternates?.types?.["text/markdown"]).toBe(
      `https://timeoverlay.co/md/compare/${COMPARE_SLUGS[0]}`,
    );

    const zhCompareMeta = await generateLocalizedCompareMetadata({
      params: Promise.resolve({ locale: "zh-hans" }),
    });
    expect(zhCompareMeta.alternates?.types?.["text/markdown"]).toBe(
      `https://timeoverlay.co/zh-hans/md/compare/${COMPARE_SLUGS[0]}`,
    );

    for (const slug of GUIDE_SLUGS) {
      const enGuideMeta = await generateGuideMetadata({
        params: Promise.resolve({ slug }),
      });
      expect(enGuideMeta.alternates?.types?.["text/markdown"]).toBe(
        `https://timeoverlay.co/md/guides/${slug}`,
      );

      const zhGuideMeta = await generateLocalizedGuideMetadata({
        params: Promise.resolve({ locale: "zh-hans", slug }),
      });
      expect(zhGuideMeta.alternates?.types?.["text/markdown"]).toBe(
        `https://timeoverlay.co/zh-hans/md/guides/${slug}`,
      );
    }

    // Pages without a Markdown mirror do not emit text/markdown alternates.
    for (const path of ["/popup-timer", "/obs-countdown-timer", "/stage-timer", "/pro", "/guides", "/about"]) {
      const meta = createPageMetadata({
        path,
        title: "Title",
        description: "Desc",
      });
      expect(meta.alternates?.types).toBeUndefined();
      expect(resolveMarkdownMirrorPath(path, "en")).toBeNull();
    }
  });

  it("renders a real SSR <a href='/pro'> in homepage navigation and a subtle /llms.txt link in footer across locales", async () => {
    const sampleLocales: readonly EnabledLocale[] = [
      "en",
      "zh-hans",
      "de",
      "ja",
      "ar",
    ];

    for (const locale of sampleLocales) {
      const content = await getRootPageContent(locale);
      const html = renderToStaticMarkup(
        React.createElement(RootPage, { locale, content }),
      );

      const expectedProHref = buildLocalizedPath("/pro", locale);
      const expectedProLabel = getProCtaCopy(locale).headerUpgradeLabel;

      expect(html).toMatch(
        new RegExp(`<a[^>]*href="${expectedProHref}"[^>]*>${expectedProLabel}</a>`),
      );

      const footerMatch = html.match(/<footer[\s\S]*<\/footer>/);
      expect(footerMatch, `${locale} footer should render`).not.toBeNull();
      const footerHtml = footerMatch?.[0] ?? "";
      expect(footerHtml).toMatch(/<a[^>]*href="\/llms\.txt"[^>]*>llms\.txt<\/a>/);
      expect(FORBIDDEN_DASH_PATTERN.test(footerHtml)).toBe(false);
    }
  });
});
