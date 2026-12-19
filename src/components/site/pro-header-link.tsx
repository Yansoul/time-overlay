"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { getProCtaCopy } from "@/content/pro-cta";
import { trackEvent } from "@/lib/analytics/events";
import {
  getProStatusServerSnapshot,
  getProStatusSnapshot,
  getProUpsellSource,
  subscribeProStatus,
} from "@/lib/pro/client";
import { buildLocalizedPath, type AppLocale } from "@/lib/i18n";

type ProHeaderLinkProps = {
  locale: AppLocale;
};

/**
 * The header stays a server component for SEO; only this slot is client-side
 * because it swaps to a Pro badge after reading the locally stored Pro unlock.
 * During SSR ("unknown") and for free users, render the real <a href="/pro">
 * link immediately so initial HTML exposes the route with zero CLS jitter.
 */
export function ProHeaderLink({ locale }: ProHeaderLinkProps) {
  const status = useSyncExternalStore(
    subscribeProStatus,
    getProStatusSnapshot,
    getProStatusServerSnapshot,
  );

  const copy = getProCtaCopy(locale);

  if (status === "pro") {
    return (
      <span className="col-start-1 row-start-1 inline-flex h-8 items-center justify-self-start whitespace-nowrap border border-primary/60 bg-primary/10 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-primary sm:justify-self-end">
        {copy.proBadgeLabel}
      </span>
    );
  }

  return (
    <Link
      href={buildLocalizedPath("/pro", locale)}
      onClick={() =>
        trackEvent("pro_cta_clicked", {
          placement: "header",
          source: getProUpsellSource() ?? "header",
        })
      }
      className="col-start-1 row-start-1 inline-flex h-8 items-center justify-self-start whitespace-nowrap border border-primary/60 bg-primary/10 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-primary transition-colors hover:bg-primary/20 sm:justify-self-end"
    >
      {copy.headerUpgradeLabel}
    </Link>
  );
}
