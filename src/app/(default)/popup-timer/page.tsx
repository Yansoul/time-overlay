import type { Metadata } from "next";

import { PopupTimerPage } from "@/components/popup-timer/popup-timer-page";
import { getPopupTimerPageCopy } from "@/content/popup-timer";
import { getRootPageContent } from "@/content/root";
import { defaultLocale, enabledLocales } from "@/lib/i18n";
import { createPageMetadata, POPUP_TIMER_PATH } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = getPopupTimerPageCopy(defaultLocale);
  return createPageMetadata({
    locale: defaultLocale,
    path: POPUP_TIMER_PATH,
    title: page.title,
    description: page.description,
    alternateLocales: enabledLocales,
    absoluteTitle: true,
  });
}

export default async function PopupTimerRoute() {
  const page = getPopupTimerPageCopy(defaultLocale);
  const chrome = await getRootPageContent(defaultLocale);

  return <PopupTimerPage locale={defaultLocale} page={page} chrome={chrome} />;
}
