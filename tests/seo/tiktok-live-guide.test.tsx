// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/guides/add-countdown-to-tiktok-live"}
import { existsSync } from "node:fs";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { generateMetadata } from "@/app/(default)/guides/add-countdown-to-tiktok-live/page";
import { GuideCtaLink } from "@/components/site/guide-cta-link";
import { GuidesIndexPage } from "@/components/site/guides-index-page";
import { StreamToolPage } from "@/components/site/stream-tool-page";
import { TiktokLiveGuidePage } from "@/components/site/tiktok-live-guide-page";
import { getRootPageContent } from "@/content/root";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import { buildLocalizedPath } from "@/lib/i18n";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import {
  buildSitemapEntries,
  TIKTOK_LIVE_GUIDE_PATH,
  tiktokLiveGuideLocales,
  type TiktokLiveGuideLocale,
} from "@/lib/site";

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

  it("is linked from the stream timer, the guide index, llms.txt and the sitemap", async () => {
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
