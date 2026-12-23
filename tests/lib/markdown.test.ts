import { describe, expect, it } from "vitest";

import enRootPageContent from "@/content/root/en";
import { getComparePageContent } from "@/content/compare";
import { getGuidePageContent } from "@/content/guides";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import {
  renderComparisonMarkdown,
  renderGuideMarkdown,
  renderHomeMarkdown,
} from "@/lib/markdown/render";

describe("markdown mirrors", () => {
  it("renders a guide as headed Markdown with numbered steps", () => {
    const { guide, chrome } = getGuidePageContent("en", "add-countdown-to-obs");
    const md = renderGuideMarkdown(guide, chrome);
    expect(md).toContain(`# ${guide.title}`);
    expect(md).toContain("## Steps");
    expect(md).toContain(`### 1. ${guide.steps[0].title}`);
    expect(md).toContain("## Tips");
    expect(md).toContain(`**Published:** ${guide.publishedAt}`);
    expect(md).toContain(`## ${guide.verificationHeading}`);
    expect(md).toContain(`## ${guide.troubleshootingHeading}`);
    expect(md).toContain(`## ${guide.sourcesHeading}`);
  });

  it("renders Chinese markdown mirrors from Chinese content", () => {
    const { guide, chrome } = getGuidePageContent("zh-hans", "add-countdown-to-obs");
    const md = renderGuideMarkdown(guide, chrome);
    const compare = renderComparisonMarkdown(getComparePageContent("zh-hans"));
    const txt = buildLlmsTxt("zh-hans");

    expect(md).toContain("## 步骤");
    expect(md).toContain("推荐导出");
    expect(compare).toContain("## 对比");
    expect(txt).toContain("https://timeoverlay.co/zh-hans/guides/add-countdown-to-obs");
    expect(txt).toContain("https://timeoverlay.co/zh-hans/md/home");
  });

  it("renders the comparison as a Markdown table covering every format", () => {
    const content = getComparePageContent();
    const md = renderComparisonMarkdown(content);
    expect(md).toContain(`# ${content.h1}`);
    // A Markdown table divider row is present.
    expect(md).toMatch(/\| --- \|/);
    for (const format of Object.values(content.formats)) {
      expect(md).toContain(format.name);
    }
    expect(md).toContain(content.faqItems[0].question);
  });

  it("renders the homepage answer Markdown with the FAQ", () => {
    const md = renderHomeMarkdown(enRootPageContent);
    expect(md).toContain(enRootPageContent.seoSection.faqItems[0].question);
    expect(md).toContain(enRootPageContent.seoSection.workflowHeading);
  });
});

describe("llms.txt", () => {
  const txt = buildLlmsTxt();

  it("lists the core pages and guides with absolute URLs and Markdown mirrors", () => {
    expect(txt).toContain("# Time Overlay");
    expect(txt).toContain("https://timeoverlay.co/compare/transparent-overlay-formats");
    expect(txt).toContain("https://timeoverlay.co/md/compare/transparent-overlay-formats");
    expect(txt).toContain("https://timeoverlay.co/guides/add-countdown-to-obs");
    expect(txt).toContain("https://timeoverlay.co/md/guides/add-countdown-to-obs");
    expect(txt).toContain("https://timeoverlay.co/md/home");
  });

  it("lists all 17 published localized stream tool URLs (34 pages) in both en and zh-hans llms.txt without duplicates", () => {
    const allLocales = [
      "en",
      "es",
      "pt",
      "ru",
      "fr",
      "de",
      "ko",
      "ja",
      "fi",
      "zh-hans",
      "zh-hant",
      "ar",
      "th",
      "cs",
      "hi",
      "nl",
      "sv",
    ] as const;

    for (const llmsOutput of [txt, buildLlmsTxt("zh-hans")]) {
      for (const locale of allLocales) {
        const obsUrl =
          locale === "en"
            ? "https://timeoverlay.co/obs-countdown-timer"
            : `https://timeoverlay.co/${locale}/obs-countdown-timer`;
        const streamUrl =
          locale === "en"
            ? "https://timeoverlay.co/stream-timer"
            : `https://timeoverlay.co/${locale}/stream-timer`;

        expect(llmsOutput).toContain(`(${obsUrl})`);
        expect(llmsOutput).toContain(`(${streamUrl})`);
        expect(llmsOutput.split(`(${obsUrl})`).length - 1).toBe(1);
        expect(llmsOutput.split(`(${streamUrl})`).length - 1).toBe(1);
      }
    }
  });
});
