import { arTiktokLiveGuide } from "@/content/tiktok-live-guide/ar";
import { csTiktokLiveGuide } from "@/content/tiktok-live-guide/cs";
import { deTiktokLiveGuide } from "@/content/tiktok-live-guide/de";
import { enTiktokLiveGuide } from "@/content/tiktok-live-guide/en";
import { esTiktokLiveGuide } from "@/content/tiktok-live-guide/es";
import { fiTiktokLiveGuide } from "@/content/tiktok-live-guide/fi";
import { frTiktokLiveGuide } from "@/content/tiktok-live-guide/fr";
import { hiTiktokLiveGuide } from "@/content/tiktok-live-guide/hi";
import { jaTiktokLiveGuide } from "@/content/tiktok-live-guide/ja";
import { koTiktokLiveGuide } from "@/content/tiktok-live-guide/ko";
import { nlTiktokLiveGuide } from "@/content/tiktok-live-guide/nl";
import { ptTiktokLiveGuide } from "@/content/tiktok-live-guide/pt";
import { ruTiktokLiveGuide } from "@/content/tiktok-live-guide/ru";
import { svTiktokLiveGuide } from "@/content/tiktok-live-guide/sv";
import { thTiktokLiveGuide } from "@/content/tiktok-live-guide/th";
import { zhHansTiktokLiveGuide } from "@/content/tiktok-live-guide/zh-hans";
import { zhHantTiktokLiveGuide } from "@/content/tiktok-live-guide/zh-hant";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import type { TiktokLiveGuideLocale } from "@/lib/site";

const tiktokLiveGuideByLocale: Record<
  TiktokLiveGuideLocale,
  TiktokLiveGuideCopy
> = {
  en: enTiktokLiveGuide,
  es: esTiktokLiveGuide,
  pt: ptTiktokLiveGuide,
  ru: ruTiktokLiveGuide,
  fr: frTiktokLiveGuide,
  de: deTiktokLiveGuide,
  ko: koTiktokLiveGuide,
  ja: jaTiktokLiveGuide,
  fi: fiTiktokLiveGuide,
  "zh-hans": zhHansTiktokLiveGuide,
  "zh-hant": zhHantTiktokLiveGuide,
  ar: arTiktokLiveGuide,
  th: thTiktokLiveGuide,
  cs: csTiktokLiveGuide,
  hi: hiTiktokLiveGuide,
  nl: nlTiktokLiveGuide,
  sv: svTiktokLiveGuide,
};

export function getTiktokLiveGuideCopy(
  locale: TiktokLiveGuideLocale,
): TiktokLiveGuideCopy {
  return tiktokLiveGuideByLocale[locale];
}

export function getTiktokLiveGuideImagePath(
  locale: TiktokLiveGuideLocale,
): string {
  return `/images/guides/tiktok-live-timer-${locale}.webp`;
}

export const TIKTOK_LIVE_ACCESS_HELP_URL =
  "https://www.tiktok.com/live/studio/help/article/Before-you-go-LIVE/Apply-for-LIVE-access";

export const TIKTOK_LIVE_GUIDE_SOURCES = [
  {
    label: "What's a source?",
    publisher: "TikTok LIVE Studio",
    href: "https://www.tiktok.com/live/studio/help/article/Get-started-with-your-first-LIVE/Whats-a-source",
  },
  {
    label: "Add widgets to make your LIVE more engaging",
    publisher: "TikTok LIVE Studio",
    href: "https://www.tiktok.com/live/studio/help/article/Boost-viewer-engagement/Add-widgets-to-make-your-LIVE-more-engaging",
  },
  {
    label: "Use Screen-adaptation to enhance the viewing experience",
    publisher: "TikTok LIVE Studio",
    href: "https://www.tiktok.com/live/studio/help/article/Enhance-visuals/screen-adaptation",
  },
  {
    label: "Phone camera: Film on your phone, set up your LIVE on your computer",
    publisher: "TikTok LIVE Studio",
    href: "https://www.tiktok.com/live/studio/help/article/Get-started-with-your-first-LIVE/Phone-camera-Film-on-your-phone-set-up-your-LIVE-on-your-computer",
  },
  {
    label: "Browser Source",
    publisher: "OBS Project",
    href: "https://obsproject.com/kb/browser-source",
  },
] as const;
