import type { Metadata } from "next";

import { SubathonTimerPage } from "@/components/subathon/subathon-timer-page";
import { getRootPageContent } from "@/content/root";
import { subathonTimerEnCopy } from "@/content/subathon-timer/en";
import { defaultLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  locale: defaultLocale,
  path: subathonTimerEnCopy.path,
  title: subathonTimerEnCopy.title,
  description: subathonTimerEnCopy.description,
  localized: false,
  alternateLocales: [defaultLocale],
  absoluteTitle: true,
});

export default async function SubathonTimerRoute() {
  const chrome = await getRootPageContent(defaultLocale);
  return <SubathonTimerPage chrome={chrome} />;
}
