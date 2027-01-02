import Link from "next/link";

import { JsonLd } from "@/components/site/json-ld";
import { ObsStepDiagram } from "@/components/site/obs-step-diagram";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { StreamLiveTimerTool } from "@/components/site/stream-live-timer-tool";
import { getPopupHomepageCardCopy } from "@/content/popup-timer";
import type { RootPageContent } from "@/content/root/types";
import {
  getStreamToolUiLabels,
  type StreamToolPageCopy,
} from "@/content/stream-tools";
import { getTiktokLiveGuideCopy } from "@/content/tiktok-live-guide";
import {
  buildLocalizedPath,
  type EnabledLocale,
} from "@/lib/i18n";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo/jsonld";
import {
  isTiktokLiveGuideLocale,
  siteConfig,
  streamToolPublishedLocales,
  TIKTOK_LIVE_GUIDE_PATH,
} from "@/lib/site";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
  buildSecondaryContentPath,
  buildStreamToolPath,
} from "@/lib/site-navigation";

type StreamToolPageProps = {
  locale: EnabledLocale;
  page: StreamToolPageCopy;
  chrome: RootPageContent;
};

export function StreamToolPage({ locale, page, chrome }: StreamToolPageProps) {
  const headerNavItems = buildPrimaryNavigation(locale, chrome);
  const footerNavigation = buildFooterNavigation(locale, chrome);
  const uiLabels = getStreamToolUiLabels(locale);

  const canonicalPath = buildLocalizedPath(page.path, locale);
  const canonicalUrl = new URL(canonicalPath, siteConfig.url).toString();
  const homeUrl = new URL(
    buildLocalizedPath("/", locale),
    siteConfig.url,
  ).toString();

  const otherToolPath =
    page.kind === "obs" ? "/stream-timer" : "/obs-countdown-timer";
  const otherToolHref = buildStreamToolPath(otherToolPath, locale);
  const popupTimerHref = buildLocalizedPath("/popup-timer", locale);
  const popupCard = getPopupHomepageCardCopy(locale);
  const guideHref = buildSecondaryContentPath(`/guides/${page.guideSlug}`, locale);
  const homeHref = buildLocalizedPath("/", locale);
  const hasVisibleSetupSteps = page.setupSteps.length > 0;

  const jsonLdNodes = [
    buildSoftwareApplicationJsonLd({
      name: page.h1,
      description: page.description,
      url: canonicalUrl,
      locale,
    }),
    ...(hasVisibleSetupSteps
      ? [
          buildHowToJsonLd({
            name: page.setupHeading,
            description: page.description,
            steps: page.setupSteps.map((step) => ({
              title: step.title,
              body: step.body,
            })),
          }),
        ]
      : []),
    buildBreadcrumbJsonLd([
      { name: siteConfig.name, url: homeUrl },
      { name: page.h1, url: canonicalUrl },
    ]),
    ...(page.faqItems?.length ? [buildFaqJsonLd(page.faqItems)] : []),
  ];

  return (
    <div>
      <JsonLd data={jsonLdNodes} />
      <SiteHeader
        locale={locale}
        navItems={headerNavItems}
        shellLabel={chrome.siteChrome.header.shellLabel}
        siteName={chrome.siteChrome.siteName}
        languagePickerLabel={chrome.siteChrome.header.languagePickerLabel}
        primaryNavAriaLabel={chrome.siteChrome.header.primaryNavAriaLabel}
        currentPath={page.path}
        localizedLocales={streamToolPublishedLocales}
      />

      <main className="bg-background text-foreground">
        {/* Above-the-fold Hero + Live Interactive Tool */}
        <section className="relative overflow-hidden border-b border-border/70">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,212,255,0.12),transparent_32%),radial-gradient(circle_at_85%_16%,rgba(0,255,136,0.1),transparent_24%),linear-gradient(180deg,rgba(9,10,14,0.99),rgba(7,8,12,1))]"
          />
          <div
            aria-hidden="true"
            className="cyber-grid cyber-scanlines absolute inset-0 opacity-60"
          />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
            <div className="max-w-3xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {chrome.siteChrome.siteName}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                {page.h1}
              </h1>
              <p className="mt-2.5 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {page.heroLead}
              </p>
            </div>

            <StreamLiveTimerTool
              locale={locale}
              pagePath={canonicalPath}
              defaultTemplateId={page.defaultTemplateId}
              labels={uiLabels}
            />
          </div>
        </section>

        {/* 3-Step Setup (Localized SVG illustrations when showVisualSetup is enabled; clean HTML steps otherwise) */}
        {hasVisibleSetupSteps ? (
          <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
                {page.setupHeading}
              </h2>

              <ol className="grid gap-5 md:grid-cols-3">
                {page.setupSteps.map((step, index) => (
                  <li
                    key={step.title}
                    className="cyber-panel-muted cyber-chamfer flex flex-col overflow-hidden"
                  >
                    {page.showVisualSetup ? (
                      <div className="border-b border-border/60 bg-[#090b11]">
                        <ObsStepDiagram
                          locale={locale}
                          step={(index + 1) as 1 | 2 | 3}
                          alt={step.imageAlt}
                        />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                        0{index + 1}
                      </p>
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}

        {/* Tier EN structured sections */}
        {page.sections?.length ? (
          <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
              {page.sections.map((section) => (
                <article
                  key={section.heading}
                  className="border-s border-tertiary/40 ps-5"
                >
                  <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {section.heading}
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  {section.bullets?.length ? (
                    <ul className="mt-4 space-y-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                          <span
                            aria-hidden="true"
                            className="font-mono text-primary"
                          >
                            &gt;
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Tier A (300-500 words/chars) or Tier B (single concise paragraph) */}
        {!page.sections?.length && page.bodyParagraphs?.length ? (
          <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-4xl">
              {page.bodyHeading ? (
                <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {page.bodyHeading}
                </h2>
              ) : null}
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base">
                {page.bodyParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ (when present) */}
        {page.faqItems?.length ? (
          <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-4xl">
              <div className="cyber-panel cyber-chamfer overflow-hidden">
                <div className="border-b border-border/70 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                  {page.faqHeading ?? "FAQ"}
                </div>
                <div className="divide-y divide-border/70">
                  {page.faqItems.map((item, index) => (
                    <details
                      key={item.question}
                      className="group px-5 py-4 open:bg-background/45"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start">
                        <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-primary">
                          Q{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 text-base font-medium tracking-tight text-foreground">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-muted-foreground transition-transform group-open:rotate-45"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-3 max-w-3xl ps-10 text-sm leading-7 text-muted-foreground">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Internal Links Loop */}
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {page.relatedHeading}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href={otherToolHref}
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{page.otherToolLabel}</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
              <Link
                href={popupTimerHref}
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{popupCard.title}</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
              {locale === "en" ? (
                <Link
                  href="/subathon-timer"
                  className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>Subathon Timer: OBS transparent overlay with mod remote</span>
                  <span aria-hidden="true" className="font-mono text-xs text-primary">
                    &gt;
                  </span>
                </Link>
              ) : null}
              {locale === "en" && page.kind === "obs" ? (
                <Link
                  href="/stopwatch-overlay"
                  className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>Stopwatch Overlay: transparent count-up timer for OBS and edits</span>
                  <span aria-hidden="true" className="font-mono text-xs text-primary">
                    &gt;
                  </span>
                </Link>
              ) : null}
              <Link
                href={guideHref}
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{page.guideLabel}</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
              {page.kind === "stream" && isTiktokLiveGuideLocale(locale) ? (
                <Link
                  href={buildLocalizedPath(TIKTOK_LIVE_GUIDE_PATH, locale)}
                  className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>{getTiktokLiveGuideCopy(locale).cardLabel}</span>
                  <span aria-hidden="true" className="font-mono text-xs text-primary">
                    &gt;
                  </span>
                </Link>
              ) : null}
              <Link
                href={homeHref}
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{page.homeLabel}</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
            </div>
          </div>
        </section>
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
