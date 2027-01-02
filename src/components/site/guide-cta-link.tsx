"use client";

import Link from "next/link";

import { trackEvent } from "@/lib/analytics/events";

type GuideCtaLinkProps = {
  href: string;
  /** Names the guide and the spot, for example `guide_tiktok_live_top`. */
  placement: string;
  children: React.ReactNode;
};

/**
 * The main button of a guide. The same visitor's later `live_link_copied` shows
 * whether the guide led to a copied link. Only the path is reported.
 */
export function GuideCtaLink({ href, placement, children }: GuideCtaLinkProps) {
  return (
    <Link
      href={href}
      data-placement={placement}
      onClick={() =>
        trackEvent("guide_cta_clicked", {
          placement,
          sourcePath: window.location.pathname,
        })
      }
      className="inline-flex min-h-12 items-center justify-center gap-2 border border-primary bg-primary px-6 py-3 text-center text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {children}
    </Link>
  );
}
