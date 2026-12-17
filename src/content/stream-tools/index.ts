import { defaultLocale, type EnabledLocale } from "@/lib/i18n";
import { enStreamToolPages } from "@/content/stream-tools/en";
import { tierAStreamToolPages } from "@/content/stream-tools/tier-a";
import { tierBStreamToolPages } from "@/content/stream-tools/tier-b";
import { tierCStreamToolPages } from "@/content/stream-tools/tier-c";
import {
  homepageStreamEntryCopy,
  streamToolUiLabels,
} from "@/content/stream-tools/ui-labels";
import type {
  HomepageStreamEntryCopy,
  StreamToolKind,
  StreamToolPageCopy,
  StreamToolUiLabels,
} from "@/content/stream-tools/types";

export const streamToolPagesByLocale: Record<
  EnabledLocale,
  { obs: StreamToolPageCopy; stream: StreamToolPageCopy }
> = {
  en: enStreamToolPages,
  es: tierAStreamToolPages.es,
  pt: tierAStreamToolPages.pt,
  ru: tierAStreamToolPages.ru,
  fr: tierBStreamToolPages.fr,
  de: tierAStreamToolPages.de,
  ko: tierAStreamToolPages.ko,
  ja: tierAStreamToolPages.ja,
  fi: tierCStreamToolPages.fi,
  "zh-hans": tierBStreamToolPages["zh-hans"],
  "zh-hant": tierAStreamToolPages["zh-hant"],
  ar: tierCStreamToolPages.ar,
  th: tierCStreamToolPages.th,
  cs: tierCStreamToolPages.cs,
  hi: tierCStreamToolPages.hi,
  nl: tierBStreamToolPages.nl,
  sv: tierBStreamToolPages.sv,
};

export function getStreamToolPageCopy(
  locale: EnabledLocale,
  kind: StreamToolKind,
): StreamToolPageCopy {
  return streamToolPagesByLocale[locale][kind];
}

export function getStreamToolUiLabels(
  locale: EnabledLocale = defaultLocale,
): StreamToolUiLabels {
  return streamToolUiLabels[locale];
}

export function getHomepageStreamEntryCopy(
  locale: EnabledLocale = defaultLocale,
): HomepageStreamEntryCopy {
  return homepageStreamEntryCopy[locale];
}

export type {
  HomepageStreamEntryCopy,
  StreamToolFaqItem,
  StreamToolKind,
  StreamToolPageCopy,
  StreamToolPath,
  StreamToolSection,
  StreamToolStep,
  StreamToolTier,
  StreamToolUiLabels,
} from "@/content/stream-tools/types";
