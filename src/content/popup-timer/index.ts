import type { EnabledLocale } from "@/lib/i18n";
import { popupTimerEnCopy } from "./en";
import { popupTimerLocalesA } from "./locales-a";
import { popupTimerLocalesB } from "./locales-b";
import type {
  PopupHomepageCardCopy,
  PopupTimerPageCopy,
  PopupTimerUiLabels,
} from "./types";
import {
  popupHomepageCardByLocale,
  popupTimerUiLabelsByLocale,
} from "./ui-labels";

export const popupTimerPagesByLocale: Record<EnabledLocale, PopupTimerPageCopy> =
  {
    en: popupTimerEnCopy,
    es: popupTimerLocalesA.es,
    pt: popupTimerLocalesA.pt,
    ru: popupTimerLocalesA.ru,
    fr: popupTimerLocalesA.fr,
    de: popupTimerLocalesA.de,
    ko: popupTimerLocalesA.ko,
    ja: popupTimerLocalesA.ja,
    fi: popupTimerLocalesB.fi,
    "zh-hans": popupTimerLocalesA["zh-hans"],
    "zh-hant": popupTimerLocalesA["zh-hant"],
    ar: popupTimerLocalesB.ar,
    th: popupTimerLocalesB.th,
    cs: popupTimerLocalesB.cs,
    hi: popupTimerLocalesB.hi,
    nl: popupTimerLocalesB.nl,
    sv: popupTimerLocalesB.sv,
  };

export function getPopupTimerPageCopy(locale: EnabledLocale): PopupTimerPageCopy {
  return popupTimerPagesByLocale[locale] ?? popupTimerEnCopy;
}

export function getPopupTimerUiLabels(locale: EnabledLocale): PopupTimerUiLabels {
  return popupTimerUiLabelsByLocale[locale] ?? popupTimerUiLabelsByLocale.en;
}

export function getPopupHomepageCardCopy(
  locale: EnabledLocale,
): PopupHomepageCardCopy {
  return popupHomepageCardByLocale[locale] ?? popupHomepageCardByLocale.en;
}

export { popupHomepageCardByLocale, popupTimerUiLabelsByLocale };
export type {
  PopupHomepageCardCopy,
  PopupTimerFaqItem,
  PopupTimerPageCopy,
  PopupTimerSection,
  PopupTimerUiLabels,
} from "./types";
