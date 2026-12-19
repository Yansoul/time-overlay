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

import { metadata as eventMetadata } from "@/app/(default)/event-timer/page";
import { metadata as presentationMetadata } from "@/app/(default)/presentation-timer/page";
import { metadata as speakerMetadata } from "@/app/(default)/speaker-timer/page";
import { metadata as stageMetadata } from "@/app/(default)/stage-timer/page";
import { RootPage } from "@/components/site/root-page";
import { StageToolPage } from "@/components/stage/stage-tool-page";
import enRootPageContent from "@/content/root/en";
import {
  STAGE_TOOL_SLUGS,
  stageToolPages,
  stageToolUiCopy,
} from "@/content/stage-tools/en";
import { buildLlmsTxt } from "@/lib/markdown/llms";
import {
  buildRobotsDefinition,
  buildSitemapEntries,
  STAGE_TOOL_PATHS,
} from "@/lib/site";

const FORBIDDEN_DASH_PATTERN = /[\u2013\u2014]|——/;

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

describe("TM-6 SEO: 4 English stage/event/presentation/speaker timer pages", () => {
  const metadataBySlug = {
    "stage-timer": stageMetadata,
    "event-timer": eventMetadata,
    "presentation-timer": presentationMetadata,
    "speaker-timer": speakerMetadata,
  } as const;

  it("emits distinct titles, <=160-char descriptions, self canonicals, and no hreflang alternates", () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const faqQuestions = new Set<string>();

    for (const slug of STAGE_TOOL_SLUGS) {
      const page = stageToolPages[slug];
      const meta = metadataBySlug[slug];

      expect(meta.title).toEqual({ absolute: page.title });
      expect(meta.description).toBe(page.description);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(meta.alternates?.canonical).toBe(page.path);
      expect(meta.alternates?.languages).toBeUndefined();

      titles.add(page.title);
      descriptions.add(page.description);
      for (const faq of page.faqItems) {
        expect(faqQuestions.has(faq.question)).toBe(false);
        faqQuestions.add(faq.question);
      }
    }

    expect(titles.size).toBe(4);
    expect(descriptions.size).toBe(4);
    expect(faqQuestions.size).toBe(16);
  });

  it("renders SSR HTML with H1, JSON-LD, locked preview container, and sibling cross-links", () => {
    for (const slug of STAGE_TOOL_SLUGS) {
      const page = stageToolPages[slug];
      const html = renderToStaticMarkup(
        React.createElement(StageToolPage, {
          page,
          chrome: enRootPageContent,
        }),
      );

      expect(html).toContain(`>${page.h1}</h1>`);
      expect(html).toContain('"@type":"SoftwareApplication"');
      expect(html).toContain('"@type":"HowTo"');
      expect(html).toContain('"@type":"FAQPage"');
      expect(html).toContain('"@type":"BreadcrumbList"');
      // Zero iframes (X-Frame-Options: DENY)
      expect(html).not.toContain("<iframe");
      // Cross-links all 3 sibling stage pages + OBS tool
      for (const otherSlug of STAGE_TOOL_SLUGS) {
        if (otherSlug !== slug) {
          expect(html).toContain(`href="${stageToolPages[otherSlug].path}"`);
        }
      }
      expect(html).toContain('href="/obs-countdown-timer"');
      // English-only language picker sends non-EN locales to /{locale} (not /{locale}/stage-timer)
      expect(html).not.toContain(`/zh-hans${page.path}`);
    }
  });

  it("lists all 4 stage tool routes in sitemap & llms.txt, excludes /sync/*, and disallows /sync/ in robots.txt", () => {
    const entries = buildSitemapEntries();
    for (const stagePath of STAGE_TOOL_PATHS) {
      const found = entries.find(
        (entry) => entry.url === `https://timeoverlay.co${stagePath}`,
      );
      expect(found).toBeDefined();
      expect(found?.alternates).toBeUndefined();
    }
    expect(entries.some((entry) => entry.url.includes("/sync/"))).toBe(false);

    const robots = buildRobotsDefinition();
    expect(robots.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: expect.arrayContaining(["/sync/", "/popup-timer/window"]),
    });

    const llms = buildLlmsTxt("en");
    for (const stagePath of STAGE_TOOL_PATHS) {
      expect(llms).toContain(`https://timeoverlay.co${stagePath}`);
    }
  });

  it("links all 4 stage timer pages from the English homepage", () => {
    const html = renderToStaticMarkup(
      React.createElement(RootPage, {
        locale: "en",
        content: enRootPageContent,
      }),
    );
    for (const stagePath of STAGE_TOOL_PATHS) {
      expect(html).toContain(`href="${stagePath}"`);
    }
  });

  it("zero-dash scan: contains zero em-dash, en-dash, or Chinese double-dash across all TM-6 copy and UI components", () => {
    const violations: string[] = [];

    for (const [entryPath, text] of [
      ...collectStrings(stageToolPages, "stageToolPages"),
      ...collectStrings(stageToolUiCopy, "stageToolUiCopy"),
    ]) {
      if (FORBIDDEN_DASH_PATTERN.test(text)) {
        violations.push(`${entryPath}: ${text}`);
      }
    }

    const componentDirs = [
      path.resolve(process.cwd(), "src/components/stage"),
      path.resolve(process.cwd(), "src/components/sync"),
    ];
    for (const dir of componentDirs) {
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith(".tsx")) {
          continue;
        }
        const content = fs.readFileSync(path.join(dir, file), "utf8");
        if (FORBIDDEN_DASH_PATTERN.test(content)) {
          violations.push(`${file} contains forbidden dash`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
