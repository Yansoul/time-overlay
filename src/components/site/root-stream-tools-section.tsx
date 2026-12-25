import Link from "next/link";

import { getPopupHomepageCardCopy } from "@/content/popup-timer";
import { getHomepageStreamEntryCopy } from "@/content/stream-tools";
import { buildLocalizedPath, type EnabledLocale } from "@/lib/i18n";
import { buildStreamToolPath } from "@/lib/site-navigation";

type RootStreamToolsSectionProps = {
  locale: EnabledLocale;
};

export function RootStreamToolsSection({ locale }: RootStreamToolsSectionProps) {
  const copy = getHomepageStreamEntryCopy(locale);
  const popupCopy = getPopupHomepageCardCopy(locale);
  const obsCard = {
    href: buildStreamToolPath("/obs-countdown-timer", locale),
    title: copy.obsLabel,
    summary: copy.obsSummary,
    featured: false,
    badge: copy.featuredBadge,
    openLabel: copy.openLabel,
  };
  const streamCard = {
    href: buildStreamToolPath("/stream-timer", locale),
    title: copy.streamLabel,
    summary: copy.streamSummary,
    featured: Boolean(copy.featuredStreamFirst),
    badge: copy.featuredBadge,
    openLabel: copy.openLabel,
  };
  const popupCard = {
    href: buildLocalizedPath("/popup-timer", locale),
    title: popupCopy.title,
    summary: popupCopy.summary,
    featured: false,
    badge: popupCopy.badge,
    openLabel: popupCopy.openLabel,
  };

  const englishExtraCards =
    locale === "en"
      ? [
          {
            href: "/subathon-timer",
            title: "Subathon Timer",
            summary:
              "Free, no-login OBS subathon timer with a remote link for moderators to add time beyond 24 hours.",
            featured: false,
            badge: "OBS + Mod",
            openLabel: "Open subathon timer",
          },
          {
            href: "/stopwatch-overlay",
            title: "Stopwatch Overlay",
            summary:
              "Transparent count-up stopwatch overlay for speedruns, video edits, and live OBS Browser Sources.",
            featured: false,
            badge: undefined,
            openLabel: "Open stopwatch overlay",
          },
        ]
      : [];

  const cards = copy.featuredStreamFirst
    ? [streamCard, obsCard, popupCard, ...englishExtraCards]
    : [obsCard, streamCard, popupCard, ...englishExtraCards];

  return (
    <section
      aria-label={copy.eyebrow}
      className="relative border-t border-border/70 bg-background/95"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-6 py-8 sm:py-10">
        <div className="flex flex-col gap-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
            {copy.eyebrow}
          </p>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
            {copy.heading}
          </h2>
        </div>

        <div
          className={`grid gap-4 ${
            cards.length > 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-3"
          }`}
        >
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`cyber-panel-muted cyber-chamfer group flex flex-col justify-between gap-3 px-5 py-5 transition-colors hover:border-primary/70 ${
                card.featured ? "border-primary/65 bg-primary/8" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {card.title}
                  </span>
                  {(card.featured && copy.featuredBadge) ||
                  ((card.href.endsWith("/popup-timer") ||
                    card.href === "/subathon-timer") &&
                    card.badge) ? (
                    <span className="border border-primary/60 bg-primary/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                      {card.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {card.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-primary">
                <span>{card.openLabel}</span>
                <span aria-hidden="true">&gt;</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
