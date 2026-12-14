import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StreamToolPage } from "@/components/site/stream-tool-page";
import { getRootPageContent } from "@/content/root";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { defaultLocale } from "@/lib/i18n";
import {
  createPageMetadata,
  isStreamToolPublishedLocale,
  streamToolPublishedLocales,
} from "@/lib/site";

type LocalizedObsTimerRouteProps = {
  params: Promise<{
    locale: string;
  }>;
};

export function generateStaticParams() {
  return streamToolPublishedLocales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({ locale }));
}

function assertLocalizedStreamToolLocale(locale: string) {
  if (!isStreamToolPublishedLocale(locale) || locale === defaultLocale) {
    notFound();
  }
  return locale;
}

export async function generateMetadata({
  params,
}: LocalizedObsTimerRouteProps): Promise<Metadata> {
  const locale = assertLocalizedStreamToolLocale((await params).locale);
  const page = getStreamToolPageCopy(locale, "obs");

  return createPageMetadata({
    locale,
    path: "/obs-countdown-timer",
    title: page.title,
    description: page.description,
    alternateLocales: streamToolPublishedLocales,
    absoluteTitle: true,
  });
}

export default async function LocalizedObsCountdownTimerRoute({
  params,
}: LocalizedObsTimerRouteProps) {
  const locale = assertLocalizedStreamToolLocale((await params).locale);
  const page = getStreamToolPageCopy(locale, "obs");
  const chrome = await getRootPageContent(locale);

  return <StreamToolPage locale={locale} page={page} chrome={chrome} />;
}
