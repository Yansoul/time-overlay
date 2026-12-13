import type { Metadata } from "next";

import { StreamToolPage } from "@/components/site/stream-tool-page";
import { getRootPageContent } from "@/content/root";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import { defaultLocale, enabledLocales } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = getStreamToolPageCopy(defaultLocale, "stream");
  return createPageMetadata({
    locale: defaultLocale,
    path: "/stream-timer",
    title: page.title,
    description: page.description,
    alternateLocales: enabledLocales,
    absoluteTitle: true,
  });
}

export default async function StreamTimerRoute() {
  const page = getStreamToolPageCopy(defaultLocale, "stream");
  const chrome = await getRootPageContent(defaultLocale);

  return <StreamToolPage locale={defaultLocale} page={page} chrome={chrome} />;
}
