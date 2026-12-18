import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PopupTimerPage } from "@/components/popup-timer/popup-timer-page";
import { getPopupTimerPageCopy } from "@/content/popup-timer";
import { getRootPageContent } from "@/content/root";
import {
  defaultLocale,
  enabledLocales,
  isEnabledLocale,
  type EnabledLocale,
} from "@/lib/i18n";
import { createPageMetadata, POPUP_TIMER_PATH } from "@/lib/site";

type LocalizedPopupTimerRouteProps = {
  params: Promise<{
    locale: string;
  }>;
};

export function generateStaticParams() {
  return enabledLocales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({ locale }));
}

function assertLocalizedPopupLocale(locale: string): EnabledLocale {
  if (!isEnabledLocale(locale) || locale === defaultLocale) {
    notFound();
  }
  return locale;
}

export async function generateMetadata({
  params,
}: LocalizedPopupTimerRouteProps): Promise<Metadata> {
  const locale = assertLocalizedPopupLocale((await params).locale);
  const page = getPopupTimerPageCopy(locale);

  return createPageMetadata({
    locale,
    path: POPUP_TIMER_PATH,
    title: page.title,
    description: page.description,
    alternateLocales: enabledLocales,
    absoluteTitle: true,
  });
}

export default async function LocalizedPopupTimerRoute({
  params,
}: LocalizedPopupTimerRouteProps) {
  const locale = assertLocalizedPopupLocale((await params).locale);
  const page = getPopupTimerPageCopy(locale);
  const chrome = await getRootPageContent(locale);

  return <PopupTimerPage locale={locale} page={page} chrome={chrome} />;
}
