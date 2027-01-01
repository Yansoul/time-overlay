import { enTiktokLiveGuide } from "@/content/tiktok-live-guide/en";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import type { TiktokLiveGuideLocale } from "@/lib/site";

const tiktokLiveGuideByLocale: Record<
  TiktokLiveGuideLocale,
  TiktokLiveGuideCopy
> = {
  en: enTiktokLiveGuide,
};

export function getTiktokLiveGuideCopy(
  locale: TiktokLiveGuideLocale,
): TiktokLiveGuideCopy {
  return tiktokLiveGuideByLocale[locale];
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
