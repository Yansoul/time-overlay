import type { Metadata } from "next";

import { TiktokLiveGuidePage } from "@/components/site/tiktok-live-guide-page";
import { getRootPageContent } from "@/content/root";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import { defaultLocale } from "@/lib/i18n";
import {
  createPageMetadata,
  TIKTOK_LIVE_GUIDE_PATH,
  tiktokLiveGuideLocales,
} from "@/lib/site";

export function generateMetadata(): Metadata {
  const copy = getTiktokLiveGuideCopy("en");
  return createPageMetadata({
    locale: defaultLocale,
    path: TIKTOK_LIVE_GUIDE_PATH,
    title: copy.title,
    description: copy.description,
    alternateLocales: tiktokLiveGuideLocales,
    absoluteTitle: true,
  });
}

export default async function TiktokLiveGuideRoute() {
  const chrome = await getRootPageContent(defaultLocale);
  return <TiktokLiveGuidePage locale="en" chrome={chrome} />;
}
