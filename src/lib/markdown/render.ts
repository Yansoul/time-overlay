import type { ComparePageContent } from "@/content/compare/types";
import type { GuideChromeContent, GuideContent } from "@/content/guides";
import type { RootPageContent } from "@/content/root/types";
import {
  getTiktokLiveGuideCopy,
  getTiktokLiveGuideImagePath,
  TIKTOK_LIVE_ACCESS_HELP_URL,
  TIKTOK_LIVE_GUIDE_SOURCES,
} from "@/content/tiktok-live-guide";
import { publicationConfig } from "@/lib/publication";
import {
  EDITOR_IDS,
  FORMAT_MATRIX,
  browserIdsThatExport,
  type FormatRow,
} from "@/lib/formats/matrix";

import {
  siteConfig,
  TIKTOK_LIVE_GUIDE_REVIEWED_AT,
  type TiktokLiveGuideLocale,
} from "@/lib/site";
import { buildTiktokLiveGuideToolPath } from "@/lib/site-navigation";

/**
 * Clean Markdown mirrors of the high-value pages. Built from the same content
 * sources as the HTML so an AI crawler can parse the answer without the nav,
 * scripts, and styling noise of the rendered page.
 */

function browsersThatExport(
  row: FormatRow,
  labels: ComparePageContent["browserLabels"],
): string {
  const supported = browserIdsThatExport(row).map((id) => labels[id]);
  return supported.length > 0 ? supported.join(", ") : "—";
}

export function renderGuideMarkdown(
  guide: GuideContent,
  chrome: GuideChromeContent,
): string {
  const steps = guide.steps
    .map((step, index) => `### ${index + 1}. ${step.title}\n\n${step.body}`)
    .join("\n\n");
  const sections = (guide.sections ?? []).map((section) =>
    [`## ${section.heading}`, ...section.paragraphs].join("\n\n"),
  );
  const faqItems = guide.faqItems ?? [];
  const faq =
    faqItems.length > 0
      ? [
          `## ${guide.faqTitle ?? "Common questions"}`,
          faqItems
            .map((item) => `### ${item.question}\n\n${item.answer}`)
            .join("\n\n"),
        ]
      : [];
  const verification = guide.verificationItems
    .map((item) => `- ${item}`)
    .join("\n");
  const troubleshooting = guide.troubleshootingItems
    .map(
      (item) =>
        `### ${item.symptom}\n\n**Resolution:** ${item.resolution}`,
    )
    .join("\n\n");
  const sources = guide.sources
    .map((source) => `- [${source.label}](${source.href}) — ${source.publisher}`)
    .join("\n");

  const evidence = [
    `## ${guide.verificationHeading}`,
    guide.reviewNote,
    verification,
  ];
  const instructions = [
    `## ${chrome.markdownStepsHeading}`,
    steps,
    ...sections,
  ];

  return [
    `# ${guide.h1 ?? guide.title}`,
    `**Author:** ${publicationConfig.authorName}  \n**Published:** ${guide.publishedAt}  \n**Reviewed:** ${guide.reviewedAt}`,
    guide.intro,
    `**${chrome.markdownRecommendedExportLabel}:** ${guide.recommendedFormat}`,
    ...(guide.topCta
      ? [...instructions, ...evidence]
      : [...evidence, ...instructions]),
    `## ${guide.troubleshootingHeading}`,
    troubleshooting,
    ...faq,
    `## ${chrome.markdownTipsHeading}`,
    guide.closer,
    `## ${guide.sourcesHeading}`,
    guide.sourcesIntro,
    sources,
  ].join("\n\n");
}

/** Same order and text as the page, without the related links at its end. */
export function renderTiktokLiveGuideMarkdown(
  locale: TiktokLiveGuideLocale,
): string {
  const copy = getTiktokLiveGuideCopy(locale);
  const abs = (path: string) => new URL(path, siteConfig.url).toString();
  const numbered = (steps: readonly { title: string; body: string }[]) =>
    steps.map((step, index) => `### ${index + 1}. ${step.title}\n\n${step.body}`);

  return [
    `# ${copy.h1}`,
    `**Author:** ${publicationConfig.authorName}  \n**Published:** ${TIKTOK_LIVE_GUIDE_REVIEWED_AT}  \n**Reviewed:** ${TIKTOK_LIVE_GUIDE_REVIEWED_AT}`,
    copy.intro,
    `[${copy.ctaLabel}](${abs(buildTiktokLiveGuideToolPath(locale))})`,
    copy.ctaNote,
    `![${copy.imageAlt}](${abs(getTiktokLiveGuideImagePath(locale))})`,
    copy.imageCaption,
    `${copy.reviewedLabel} ${TIKTOK_LIVE_GUIDE_REVIEWED_AT}`,
    `## ${copy.studioHeading}`,
    `${copy.studioIntro} [${copy.studioAccessLinkLabel}](${TIKTOK_LIVE_ACCESS_HELP_URL})`,
    ...numbered(copy.studioSteps),
    `## ${copy.choiceHeading}`,
    ...copy.choiceItems.map((item) => `### ${item.title}\n\n${item.body}`),
    `## ${copy.obsHeading}`,
    copy.obsIntro,
    ...numbered(copy.obsSteps),
    `## ${copy.phoneHeading}`,
    ...copy.phoneParagraphs,
    `## ${copy.faqHeading}`,
    ...copy.faqItems.map((item) => `### ${item.question}\n\n${item.answer}`),
    `## ${copy.sourcesHeading}`,
    copy.sourcesIntro,
    TIKTOK_LIVE_GUIDE_SOURCES.map(
      (source) => `- [${source.label}](${source.href}) (${source.publisher})`,
    ).join("\n"),
  ].join("\n\n");
}

export function renderComparisonMarkdown(content: ComparePageContent): string {
  const headerCells = [
    content.columns.format,
    content.columns.transparency,
    ...EDITOR_IDS.map((id) => content.editorLabels[id]),
    content.columns.browsers,
  ];
  const headerRow = `| ${headerCells.join(" | ")} |`;
  const dividerRow = `| ${headerCells.map(() => "---").join(" | ")} |`;

  const bodyRows = FORMAT_MATRIX.map((row) => {
    const cells = [
      content.formats[row.id].name,
      content.transparencyLabels[row.transparency],
      ...EDITOR_IDS.map((id) => content.supportLabels[row.editors[id]]),
      browsersThatExport(row, content.browserLabels),
    ];
    return `| ${cells.join(" | ")} |`;
  });

  const verdicts = FORMAT_MATRIX.map((row) => {
    const prose = content.formats[row.id];
    return [
      `### ${prose.name}`,
      `${prose.verdict}`,
    `- **${content.bestForLabel}** ${prose.bestFor}`,
    `- **${content.watchOutLabel}** ${prose.weakness}`,
    ].join("\n");
  }).join("\n\n");

  const faq = content.faqItems
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join("\n\n");

  return [
    `# ${content.h1}`,
    content.leadAnswer,
    `## ${content.markdownComparisonHeading}`,
    [headerRow, dividerRow, ...bodyRows].join("\n"),
    `_${content.benchmarkPendingNote}_`,
    `## ${content.markdownFormatNotesHeading}`,
    verdicts,
    `## ${content.faqTitle}`,
    faq,
  ].join("\n\n");
}

export function renderHomeMarkdown(content: RootPageContent): string {
  const seo = content.seoSection;
  const workflow = seo.workflowSteps
    .map((step, index) => `### ${index + 1}. ${step.title}\n\n${step.body}`)
    .join("\n\n");
  const faq = seo.faqItems
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join("\n\n");

  return [
    `# ${content.metadata.title}`,
    content.metadata.description,
    `## ${seo.exportFormatsTitle}`,
    seo.exportFormatsPngText,
    seo.exportFormatsWebmText,
    `## ${seo.workflowHeading}`,
    workflow,
    `## ${seo.faqTitle}`,
    faq,
  ].join("\n\n");
}
