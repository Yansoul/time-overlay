import Link from "next/link";

import { GuideCtaLink } from "@/components/site/guide-cta-link";
import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import type { RootPageContent } from "@/content/root/types";
import { getStreamToolPageCopy } from "@/content/stream-tools";
import {
  getTiktokLiveGuideCopy,
  getTiktokLiveGuideImagePath,
  TIKTOK_LIVE_ACCESS_HELP_URL,
  TIKTOK_LIVE_GUIDE_SOURCES,
} from "@/content/tiktok-live-guide";
import type { TiktokLiveGuideStep } from "@/content/tiktok-live-guide/types";
import { buildLocalizedPath } from "@/lib/i18n";
import { publicationConfig } from "@/lib/publication";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
} from "@/lib/seo/jsonld";
import {
  siteConfig,
  TIKTOK_LIVE_GUIDE_PATH,
  TIKTOK_LIVE_GUIDE_REVIEWED_AT,
  tiktokLiveGuideLocales,
  type TiktokLiveGuideLocale,
} from "@/lib/site";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
  buildSecondaryContentPath,
  buildStreamToolPath,
  buildTiktokLiveGuideToolPath,
  getNavigationLabels,
} from "@/lib/site-navigation";

type TiktokLiveGuidePageProps = {
  locale: TiktokLiveGuideLocale;
  chrome: RootPageContent;
};

// Longer labels make the tool taller, so these screenshots are taller too.
const IMAGE_HEIGHTS: Partial<Record<TiktokLiveGuideLocale, number>> = {
  es: 1101,
  pt: 1061,
  ru: 1061,
  cs: 1061,
  sv: 1068,
};

const sectionClassName = "border-b border-border/70 px-4 py-12 sm:px-6";
const headingClassName =
  "text-2xl font-semibold tracking-tight text-foreground";

function Steps({ steps }: { steps: readonly TiktokLiveGuideStep[] }) {
  return (
    <ol className="mt-6 grid gap-6">
      {steps.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center border border-primary/50 font-mono text-sm text-primary"
          >
            {index + 1}
          </span>
          <div>
            <h3 className="pt-1 text-lg font-semibold leading-7 tracking-tight text-foreground">
              {step.title}
            </h3>
            <p className="mt-1.5 leading-7 text-muted-foreground">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function TiktokLiveGuidePage({
  locale,
  chrome,
}: TiktokLiveGuidePageProps) {
  const copy = getTiktokLiveGuideCopy(locale);
  const footerNavigation = buildFooterNavigation(locale, chrome);
  const streamTimerPath = buildStreamToolPath("/stream-timer", locale);
  const absoluteUrl = (path: string) => new URL(path, siteConfig.url).toString();
  const pageUrl = absoluteUrl(buildLocalizedPath(TIKTOK_LIVE_GUIDE_PATH, locale));

  const relatedLinks = [
    {
      href: streamTimerPath,
      label: getStreamToolPageCopy(locale, "stream").h1,
    },
    {
      href: buildStreamToolPath("/obs-countdown-timer", locale),
      label: getStreamToolPageCopy(locale, "obs").h1,
    },
  ];

  return (
    <div>
      <JsonLd
        data={[
          buildArticleJsonLd({
            headline: copy.h1,
            description: copy.description,
            url: pageUrl,
            datePublished: TIKTOK_LIVE_GUIDE_REVIEWED_AT,
            dateModified: TIKTOK_LIVE_GUIDE_REVIEWED_AT,
            authorName: publicationConfig.authorName,
            locale,
          }),
          buildHowToJsonLd({
            name: copy.studioHeading,
            description: copy.intro,
            steps: copy.studioSteps,
          }),
          buildFaqJsonLd(copy.faqItems),
          buildBreadcrumbJsonLd([
            {
              name: siteConfig.name,
              url: absoluteUrl(buildLocalizedPath("/", locale)),
            },
            {
              name: getNavigationLabels(locale).guides,
              url: absoluteUrl(buildSecondaryContentPath("/guides", locale)),
            },
            { name: copy.h1, url: pageUrl },
          ]),
        ]}
      />
      <SiteHeader
        locale={locale}
        navItems={buildPrimaryNavigation(locale, chrome)}
        shellLabel={chrome.siteChrome.header.shellLabel}
        siteName={chrome.siteChrome.siteName}
        languagePickerLabel={chrome.siteChrome.header.languagePickerLabel}
        primaryNavAriaLabel={chrome.siteChrome.header.primaryNavAriaLabel}
        currentPath={TIKTOK_LIVE_GUIDE_PATH}
        localizedLocales={tiktokLiveGuideLocales}
      />

      <main className="bg-background text-foreground">
        <article>
          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {copy.eyebrow}
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                {copy.h1}
              </h1>
              <p className="mt-5 text-lg leading-8 text-foreground/90">
                {copy.intro}
              </p>
              <div className="mt-7 flex flex-col items-start gap-3">
                <GuideCtaLink
                  href={buildTiktokLiveGuideToolPath(locale)}
                  placement="guide_tiktok_live_top"
                >
                  {copy.ctaLabel}
                </GuideCtaLink>
                <p className="text-sm leading-6 text-muted-foreground">
                  {copy.ctaNote}
                </p>
              </div>
              <figure className="mt-10">
                {/* A fixed local file; the image optimizer would add nothing. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getTiktokLiveGuideImagePath(locale)}
                  alt={copy.imageAlt}
                  width={1600}
                  height={IMAGE_HEIGHTS[locale] ?? 1029}
                  className="h-auto w-full border border-border/70"
                />
                <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">
                  {copy.imageCaption}
                </figcaption>
              </figure>
              <p className="mt-6 text-sm text-muted-foreground">
                {copy.reviewedLabel}{" "}
                <time
                  dir="ltr"
                  dateTime={TIKTOK_LIVE_GUIDE_REVIEWED_AT}
                  className="inline-block whitespace-nowrap"
                >
                  {TIKTOK_LIVE_GUIDE_REVIEWED_AT}
                </time>
              </p>
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.studioHeading}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {copy.studioIntro}{" "}
                <a
                  href={TIKTOK_LIVE_ACCESS_HELP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
                >
                  {copy.studioAccessLinkLabel}
                </a>
              </p>
              <Steps steps={copy.studioSteps} />
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.choiceHeading}</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {copy.choiceItems.map((item) => (
                  <div key={item.title} className="cyber-panel-muted p-5">
                    <h3 className="text-lg font-semibold leading-7 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 leading-7 text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.obsHeading}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {copy.obsIntro}
              </p>
              <Steps steps={copy.obsSteps} />
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.phoneHeading}</h2>
              <div className="mt-4 grid gap-4 leading-7 text-muted-foreground">
                {copy.phoneParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.faqHeading}</h2>
              <div className="mt-6 grid gap-6">
                {copy.faqItems.map((item) => (
                  <div key={item.question} className="border-s border-primary/45 ps-5">
                    <h3 className="text-lg font-semibold leading-7 tracking-tight">
                      {item.question}
                    </h3>
                    <p className="mt-1.5 leading-7 text-muted-foreground">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={sectionClassName}>
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.sourcesHeading}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {copy.sourcesIntro}
              </p>
              <ul className="mt-4 grid gap-2">
                {TIKTOK_LIVE_GUIDE_SOURCES.map((source) => (
                  <li key={source.href} className="leading-7">
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
                    >
                      <bdi>{source.label}</bdi>
                    </a>{" "}
                    <bdi className="text-sm text-muted-foreground">
                      {source.publisher}
                    </bdi>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="px-4 py-12 sm:px-6">
            <div className="mx-auto max-w-3xl">
              <h2 className={headingClassName}>{copy.relatedHeading}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {relatedLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="cyber-panel-muted cyber-chamfer px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </article>
      </main>

      <SiteFooter
        navItems={footerNavigation.jumpItems}
        resourceItems={footerNavigation.resourceItems}
        trustItems={footerNavigation.trustItems}
        siteDescription={chrome.siteChrome.siteDescription}
        siteName={chrome.siteChrome.siteName}
        systemRailLabel={chrome.siteChrome.footer.systemRailLabel}
        publicStatusLabel={chrome.siteChrome.footer.publicStatusLabel}
        identityTitle={chrome.siteChrome.footer.identityTitle}
        jumpTitle={chrome.siteChrome.footer.jumpTitle}
        navAriaLabel={chrome.siteChrome.footer.navAriaLabel}
        productTitle={chrome.siteChrome.footer.productTitle}
        productDescription={chrome.siteChrome.footer.productDescription}
        resourceTitle={footerNavigation.resourceTitle}
        trustTitle={footerNavigation.trustTitle}
      />
    </div>
  );
}
