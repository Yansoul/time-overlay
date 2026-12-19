import Link from "next/link";

import { PopupTimerStudio } from "@/components/popup-timer/popup-timer-studio";
import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  getPopupTimerUiLabels,
  type PopupTimerPageCopy,
} from "@/content/popup-timer";
import type { RootPageContent } from "@/content/root/types";
import {
  buildLocalizedPath,
  enabledLocales,
  type EnabledLocale,
} from "@/lib/i18n";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo/jsonld";
import { POPUP_TIMER_PATH, siteConfig } from "@/lib/site";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
  buildStreamToolPath,
} from "@/lib/site-navigation";

type PopupTimerPageProps = {
  locale: EnabledLocale;
  page: PopupTimerPageCopy;
  chrome: RootPageContent;
};

export function PopupTimerPage({ locale, page, chrome }: PopupTimerPageProps) {
  const headerNavItems = buildPrimaryNavigation(locale, chrome);
  const footerNavigation = buildFooterNavigation(locale, chrome);
  const uiLabels = getPopupTimerUiLabels(locale);

  const canonicalPath = buildLocalizedPath(POPUP_TIMER_PATH, locale);
  const canonicalUrl = new URL(canonicalPath, siteConfig.url).toString();
  const homeUrl = new URL(
    buildLocalizedPath("/", locale),
    siteConfig.url,
  ).toString();

  const jsonLdNodes = [
    buildSoftwareApplicationJsonLd({
      name: page.h1,
      description: page.description,
      url: canonicalUrl,
      locale,
    }),
    buildBreadcrumbJsonLd([
      { name: siteConfig.name, url: homeUrl },
      { name: page.h1, url: canonicalUrl },
    ]),
    buildFaqJsonLd(page.faqItems),
  ];

  const relatedLinks = [
    {
      href: "/stage-timer",
      label: page.relatedLinks.stageTimer,
    },
    {
      href: "/presentation-timer",
      label: page.relatedLinks.presentationTimer,
    },
    {
      href: "/presenter-timer",
      label: page.relatedLinks.presenterTimer,
    },
    {
      href: buildStreamToolPath("/obs-countdown-timer", locale),
      label: page.relatedLinks.obsTimer,
    },
    {
      href: buildLocalizedPath("/", locale),
      label: page.relatedLinks.home,
    },
  ] as const;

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
        currentPath={POPUP_TIMER_PATH}
        localizedLocales={enabledLocales}
      />

      <main className="bg-background text-foreground">
        {/* Above-the-fold: 100% focused instant interactive floating timer */}
        <section className="relative overflow-hidden border-b border-border/70">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_center,rgba(0,255,136,0.11),transparent_42%),radial-gradient(circle_at_85%_18%,rgba(0,212,255,0.09),transparent_28%),linear-gradient(180deg,rgba(8,9,14,0.98),rgba(6,7,11,1))]"
          />
          <div
            aria-hidden="true"
            className="cyber-grid cyber-scanlines absolute inset-0 opacity-45"
          />

          <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-9">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {page.eyebrow}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                {page.h1}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                {page.heroLead}
              </p>
            </div>

            <PopupTimerStudio
              labels={uiLabels}
              canonicalPath={canonicalPath}
              locale={locale}
            />
          </div>
        </section>

        {/* Below-the-fold structured SEO sections */}
        <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
            {page.sections.map((section) => (
              <article
                key={section.heading}
                className="border-s border-primary/40 ps-5"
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

        {/* FAQ */}
        <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
          <div className="mx-auto max-w-4xl">
            <div className="cyber-panel cyber-chamfer overflow-hidden">
              <div className="border-b border-border/70 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {page.faqHeading}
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

        {/* Bidirectional Internal Links */}
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {page.relatedHeading}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-primary"
                  >
                    &gt;
                  </span>
                </Link>
              ))}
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
