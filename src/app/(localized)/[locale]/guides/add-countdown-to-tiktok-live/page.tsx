import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TiktokLiveGuidePage } from "@/components/site/tiktok-live-guide-page";
import { getRootPageContent } from "@/content/root";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import { defaultLocale } from "@/lib/i18n";
import {
  createPageMetadata,
  isTiktokLiveGuideLocale,
  TIKTOK_LIVE_GUIDE_PATH,
  tiktokLiveGuideLocales,
  type TiktokLiveGuideLocale,
} from "@/lib/site";

type LocalizedTiktokLiveGuideRouteProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return tiktokLiveGuideLocales
    .filter((locale: string) => locale !== defaultLocale)
    .map((locale) => ({ locale }));
}

function assertGuideLocale(locale: string): TiktokLiveGuideLocale {
  if (!isTiktokLiveGuideLocale(locale) || locale === defaultLocale) {
    notFound();
  }
  return locale;
}

export async function generateMetadata({
  params,
}: LocalizedTiktokLiveGuideRouteProps): Promise<Metadata> {
  const locale = assertGuideLocale((await params).locale);
  const copy = getTiktokLiveGuideCopy(locale);
  return createPageMetadata({
    locale,
    path: TIKTOK_LIVE_GUIDE_PATH,
    title: copy.title,
    description: copy.description,
    alternateLocales: tiktokLiveGuideLocales,
    absoluteTitle: true,
  });
}

export default async function LocalizedTiktokLiveGuideRoute({
  params,
}: LocalizedTiktokLiveGuideRouteProps) {
  const locale = assertGuideLocale((await params).locale);
  const chrome = await getRootPageContent(locale);
  return <TiktokLiveGuidePage locale={locale} chrome={chrome} />;
}
