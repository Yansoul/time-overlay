import { getComparePageContent } from "@/content/compare";
import { getGuideLocaleContent } from "@/content/guides";
import { PRESENTER_TIMER_PATH, presenterTimerContent } from "@/content/presenter-timer";
import {
  buildPresenterTopicPath,
  getPresenterTopic,
  PRESENTER_TOPIC_SLUGS,
} from "@/content/presenter-topics";
import enRootPageContent from "@/content/root/en";
import zhHansRootPageContent from "@/content/root/zh-hans";
import enProPageContent from "@/content/pro-page/en";
import zhHansProPageContent from "@/content/pro-page/zh-hans";
import { getPopupTimerPageCopy } from "@/content/popup-timer";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { STAGE_TOOL_SLUGS, stageToolPages } from "@/content/stage-tools/en";
import { stopwatchOverlayEnCopy } from "@/content/stopwatch-overlay/en";
import { subathonTimerEnCopy } from "@/content/subathon-timer/en";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import {
  buildLocalizedPath,
  defaultLocale,
  type EnabledLocale,
} from "@/lib/i18n";
import {
  COMPARE_SLUGS,
  GUIDE_SLUGS,
  isTiktokLiveGuideLocale,
  siteConfig,
  streamToolPublishedLocales,
  TIKTOK_LIVE_GUIDE_PATH,
} from "@/lib/site";
import { buildStreamToolPath } from "@/lib/site-navigation";

const llmsRootContent = {
  en: enRootPageContent,
  "zh-hans": zhHansRootPageContent,
} as const;

const llmsProPageContent = {
  en: enProPageContent,
  "zh-hans": zhHansProPageContent,
} as const;

type LlmsLocale = keyof typeof llmsRootContent;

function isLlmsLocale(locale: EnabledLocale): locale is LlmsLocale {
  return locale in llmsRootContent;
}

/**
 * Builds the `/llms.txt` index — a plain-text map of the most useful pages for
 * AI crawlers, each with a one-line description and a link to its clean Markdown
 * mirror. Driven by the same route registry and content as the site.
 */
export function buildLlmsTxt(locale: EnabledLocale = defaultLocale): string {
  if (!isLlmsLocale(locale)) {
    throw new Error(`Unsupported llms locale: ${locale}`);
  }

  const base = siteConfig.url;
  const abs = (path: string) => `${base}${path}`;
  const localized = (path: string) => buildLocalizedPath(path, locale);
  const localizedMarkdown = (path: string) =>
    locale === defaultLocale ? `/md${path}` : `/${locale}/md${path}`;
  const root = llmsRootContent[locale];
  const proPageContent = llmsProPageContent[locale];

  const compare = getComparePageContent(locale);
  const compareSlug = COMPARE_SLUGS[0];
  const guideContent = getGuideLocaleContent(locale);
  const popupTool = getPopupTimerPageCopy(locale);
  const obsTool = getStreamToolPageCopy(locale, "obs");
  const streamTool = getStreamToolPageCopy(locale, "stream");
  const localizedStreamToolLines = streamToolPublishedLocales
    .filter((publishedLocale) => publishedLocale !== locale)
    .flatMap((publishedLocale) => {
      const locObs = getStreamToolPageCopy(publishedLocale, "obs");
      const locStream = getStreamToolPageCopy(publishedLocale, "stream");
      return [
        `- [${locObs.h1} (${publishedLocale})](${abs(buildLocalizedPath("/obs-countdown-timer", publishedLocale))}): ${locObs.description}`,
        `- [${locStream.h1} (${publishedLocale})](${abs(buildLocalizedPath("/stream-timer", publishedLocale))}): ${locStream.description}`,
      ];
    });

  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${root.metadata.description}`,
    "",
    locale === "zh-hans" ? "## 核心页面" : "## Core pages",
    `- [${siteConfig.name} generator](${abs(localized("/"))}): ${root.metadata.description} Markdown: ${abs(localizedMarkdown("/home"))}`,
    `- [${popupTool.h1}](${abs(localized("/popup-timer"))}): ${popupTool.description}`,
    `- [${obsTool.h1}](${abs(buildStreamToolPath("/obs-countdown-timer", locale))}): ${obsTool.description}`,
    `- [${streamTool.h1}](${abs(buildStreamToolPath("/stream-timer", locale))}): ${streamTool.description}`,
    `- [${subathonTimerEnCopy.h1}](${abs(subathonTimerEnCopy.path)}): ${subathonTimerEnCopy.description} (English)`,
    `- [${stopwatchOverlayEnCopy.h1}](${abs(stopwatchOverlayEnCopy.path)}): ${stopwatchOverlayEnCopy.description} (English)`,
    `- [Time Overlay Pro](${abs(localized("/pro"))}): ${proPageContent.metadata.description}`,
    `- [${compare.metadata.title}](${abs(localized(`/compare/${compareSlug}`))}): ${compare.metadata.description} Markdown: ${abs(localizedMarkdown(`/compare/${compareSlug}`))}`,
    `- [${presenterTimerContent.metadata.title}](${abs(PRESENTER_TIMER_PATH)}): ${presenterTimerContent.metadata.description} (English, early-access waitlist)`,
    ...PRESENTER_TOPIC_SLUGS.map((slug) => {
      const topic = getPresenterTopic(slug);
      return `- [${topic.metadata.title}](${abs(buildPresenterTopicPath(slug))}): ${topic.metadata.description} (English)`;
    }),
    "",
    locale === "zh-hans" ? "## 剪辑软件指南" : "## Editor guides",
    ...GUIDE_SLUGS.map((slug) => {
      const guide = guideContent.guides[slug];
      return `- [${guide.title}](${abs(localized(`/guides/${slug}`))}): ${guide.description} Markdown: ${abs(localizedMarkdown(`/guides/${slug}`))}`;
    }),
    ...(isTiktokLiveGuideLocale(locale)
      ? [
          `- [${getTiktokLiveGuideCopy(locale).h1}](${abs(localized(TIKTOK_LIVE_GUIDE_PATH))}): ${getTiktokLiveGuideCopy(locale).description} Markdown: ${abs(localizedMarkdown(TIKTOK_LIVE_GUIDE_PATH))}`,
        ]
      : []),
    "",
    locale === "zh-hans"
      ? "## 多语言直播计时器"
      : "## Localized streaming timers",
    ...localizedStreamToolLines,
    "",
    locale === "zh-hans" ? "## 舞台同步控场计时器" : "## Live synced stage timers",
    ...STAGE_TOOL_SLUGS.map((slug) => {
      const stageTool = stageToolPages[slug];
      return `- [${stageTool.h1}](${abs(stageTool.path)}): ${stageTool.description} (English)`;
    }),
    "",
  ];

  return lines.join("\n");
}
