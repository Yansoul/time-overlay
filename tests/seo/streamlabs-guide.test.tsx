// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/guides/transparent-overlay-for-twitch"}
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { generateMetadata } from "@/app/(default)/guides/[slug]/page";
import { generateMetadata as generateLocalizedMetadata } from "@/app/(localized)/[locale]/guides/[slug]/page";
import { GuideCtaLink } from "@/components/site/guide-cta-link";
import { GuidePage } from "@/components/site/guide-page";
import {
  getGuidePageContent,
  guideContentLocales,
  type GuideContentLocale,
  type GuideSlug,
} from "@/content/guides";
import { getRootPageContent } from "@/content/root";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { buildLocalizedPath, enabledLocales } from "@/lib/i18n";
import { GENERATOR_DURATION_LIMIT_SECONDS } from "@/lib/generator/defaults";
import { renderGuideMarkdown } from "@/lib/markdown/render";
import { isProFormat } from "@/lib/pro/entitlements";
import { buildSitemapEntries, GUIDE_SLUGS } from "@/lib/site";

const SLUG = "transparent-overlay-for-twitch";

async function renderGuide(
  locale: GuideContentLocale,
  slug: GuideSlug,
): Promise<Document> {
  const { guide, chrome } = getGuidePageContent(locale, slug);
  const html = renderToStaticMarkup(
    <GuidePage
      guide={guide}
      guideChrome={chrome}
      content={await getRootPageContent(locale)}
      locale={locale}
      slug={slug}
    />,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

describe("Streamlabs countdown guide", () => {
  afterEach(() => {
    delete window.pvuv;
    delete window.gtag;
    vi.unstubAllEnvs();
  });

  it("keeps its address and uses the agreed title and H1", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: SLUG }),
    });
    expect(metadata.title).toEqual({
      absolute: "Streamlabs Countdown Timer: Free Overlay for Twitch",
    });
    expect(metadata.alternates?.canonical).toBe(`/guides/${SLUG}`);
    const chinese = await generateLocalizedMetadata({
      params: Promise.resolve({ locale: "zh-hans", slug: SLUG }),
    });
    expect(chinese.alternates?.canonical).toBe(`/zh-hans/guides/${SLUG}`);
    expect(chinese.title).toEqual({
      absolute: "Streamlabs 倒计时：Twitch 直播免费透明计时器",
    });

    const doc = await renderGuide("en", SLUG);
    expect(doc.querySelector("h1")?.textContent).toBe(
      "How to Add a Countdown Timer in Streamlabs",
    );
  });

  it.each(guideContentLocales)(
    "puts the button first, then the Browser Source steps, then Twitch and WebM (%s)",
    async (locale) => {
      const doc = await renderGuide(locale, SLUG);
      const { guide, chrome } = getGuidePageContent(locale, SLUG);
      const button = doc.querySelector('[data-placement="guide_streamlabs_top"]');
      expect(button?.getAttribute("href")).toBe(
        buildLocalizedPath("/stream-timer", locale),
      );

      const text = doc.querySelector("main")!.textContent!;
      const order = [
        guide.intro,
        guide.topCta!.label,
        guide.steps[0].title,
        ...guide.sections!.map((section) => section.heading),
        guide.verificationHeading,
        guide.troubleshootingHeading,
      ].map((part) => text.indexOf(part));
      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(text).toContain("Twitch Studio");

      // The article headline is the visible heading, not the title tag.
      expect(doc.querySelector("h1")?.textContent).toBe(guide.h1);
      const headlines = [
        ...doc.querySelectorAll('script[type="application/ld+json"]'),
      ]
        .flatMap((script) => JSON.parse(script.textContent ?? "null"))
        .filter((node) => node["@type"] === "TechArticle")
        .map((node) => node.headline);
      expect(headlines).toEqual([guide.h1]);

      // One link to the generator, in the WebM section. The old hero button
      // must not compete with the main button.
      const generatorLinks = [
        ...doc.querySelectorAll<HTMLAnchorElement>('main a[href$="#tool"]'),
      ];
      expect(generatorLinks).toHaveLength(1);
      expect(generatorLinks[0].getAttribute("href")).toBe(
        locale === "en" ? "/#tool" : `/${locale}#tool`,
      );
      expect(generatorLinks[0].closest("section")?.querySelector("h2")?.textContent)
        .toContain("WebM");
      expect(text).not.toContain("2026-08-28");

      const markdown = renderGuideMarkdown(guide, chrome);
      expect(markdown.startsWith(`# ${guide.h1}\n`)).toBe(true);
      for (const section of guide.sections!) {
        expect(markdown).toContain(`## ${section.heading}`);
      }
    },
  );

  it("says WebM with alpha is free up to the limit the generator enforces", () => {
    expect(isProFormat("webm")).toBe(false);
    const minutes = GENERATOR_DURATION_LIMIT_SECONDS / 60;
    const webm = (locale: GuideContentLocale) =>
      getGuidePageContent(locale, SLUG).guide.sections!.at(-1)!.paragraphs[0];
    expect(webm("en")).toContain(
      `It is free for timers up to ${minutes} minutes. Longer timers need Time Overlay Pro.`,
    );
    expect(webm("zh-hans")).toContain(
      `${minutes} 分钟以内免费，更长的倒计时需要 Time Overlay Pro。`,
    );
  });

  it("tells readers to turn both options off to keep the countdown running", () => {
    const step = (locale: GuideContentLocale) =>
      getGuidePageContent(locale, SLUG).guide.steps[3].body;
    expect(step("en")).toContain(
      'turn that option off and make sure "Refresh browser when scene becomes active" is off too',
    );
    expect(step("zh-hans")).toContain(
      "就关闭这个选项，并确认「场景激活时刷新浏览器」也是关闭的",
    );
  });

  it("leaves the layout of every other guide as it was", async () => {
    for (const slug of GUIDE_SLUGS.filter((item) => item !== SLUG)) {
      const doc = await renderGuide("en", slug);
      const { guide } = getGuidePageContent("en", slug);
      const text = doc.querySelector("main")!.textContent!;
      expect(doc.querySelector("[data-placement]")).toBeNull();
      expect(doc.querySelector("h1")?.textContent).toBe(guide.title);
      expect(text).toContain(guide.recommendedFormat);
      expect(text.indexOf(guide.workflowTitle)).toBeLessThan(
        text.indexOf(guide.steps[0].title),
      );
    }
  });

  it("is named after the Streamlabs countdown on every stream timer page", () => {
    for (const locale of enabledLocales) {
      const page = getStreamToolPageCopy(locale, "stream");
      expect(page.guideSlug).toBe(SLUG);
      expect(page.guideLabel).toContain("Streamlabs");
    }
  });

  it("updates the sitemap date of this guide only", () => {
    for (const entry of buildSitemapEntries()) {
      if (!GUIDE_SLUGS.some((slug) => entry.url.endsWith(`/guides/${slug}`))) {
        continue;
      }
      expect((entry.lastModified as Date).toISOString().slice(0, 10)).toBe(
        entry.url.endsWith(SLUG) ? "2027-01-02" : "2026-08-28",
      );
    }
  });

  it("reports the button with its placement and no query string", async () => {
    vi.stubEnv("NODE_ENV", "production");
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
    window.gtag = vi.fn<(...args: unknown[]) => void>();
    window.history.replaceState({}, "", `/guides/${SLUG}?license=x`);
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    await act(async () =>
      root.render(
        <GuideCtaLink href="/stream-timer" placement="guide_streamlabs_top">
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
      placement: "guide_streamlabs_top",
      sourcePath: `/guides/${SLUG}`,
    };
    expect(window.pvuv).toHaveBeenCalledWith("event", "guide_cta_clicked", payload);
    expect(window.gtag).toHaveBeenCalledWith("event", "guide_cta_clicked", payload);
    await act(async () => root.unmount());
    container.remove();
  });
});
