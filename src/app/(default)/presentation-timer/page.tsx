import type { Metadata } from "next";

import { StageToolPage } from "@/components/stage/stage-tool-page";
import { getRootPageContent } from "@/content/root";
import { getStageToolPageCopy } from "@/content/stage-tools/en";
import { defaultLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/site";

const page = getStageToolPageCopy("presentation-timer");

export const metadata: Metadata = createPageMetadata({
  locale: defaultLocale,
  path: page.path,
  title: page.title,
  description: page.description,
  localized: false,
  alternateLocales: [defaultLocale],
  absoluteTitle: true,
});

export default async function PresentationTimerRoute() {
  const chrome = await getRootPageContent(defaultLocale);
  return <StageToolPage page={page} chrome={chrome} />;
}
