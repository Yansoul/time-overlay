import type { Metadata } from "next";

import { StopwatchOverlayPage } from "@/components/stopwatch/stopwatch-overlay-page";
import { getRootPageContent } from "@/content/root";
import { stopwatchOverlayEnCopy } from "@/content/stopwatch-overlay/en";
import { defaultLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  locale: defaultLocale,
  path: stopwatchOverlayEnCopy.path,
  title: stopwatchOverlayEnCopy.title,
  description: stopwatchOverlayEnCopy.description,
  localized: false,
  alternateLocales: [defaultLocale],
  absoluteTitle: true,
});

export default async function StopwatchOverlayRoute() {
  const chrome = await getRootPageContent(defaultLocale);
  return <StopwatchOverlayPage chrome={chrome} />;
}
