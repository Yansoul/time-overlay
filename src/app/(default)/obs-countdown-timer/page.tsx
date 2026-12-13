import type { Metadata } from "next";

import { StreamToolPage } from "@/components/site/stream-tool-page";
import { getRootPageContent } from "@/content/root";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { defaultLocale, enabledLocales } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = getStreamToolPageCopy(defaultLocale, "obs");
  return createPageMetadata({
    locale: defaultLocale,
    path: "/obs-countdown-timer",
    title: page.title,
    description: page.description,
    alternateLocales: enabledLocales,
    absoluteTitle: true,
  });
}

export default async function ObsCountdownTimerRoute() {
  const page = getStreamToolPageCopy(defaultLocale, "obs");
  const chrome = await getRootPageContent(defaultLocale);

  return <StreamToolPage locale={defaultLocale} page={page} chrome={chrome} />;
}
