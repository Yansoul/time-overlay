import Link from "next/link";

import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { StageTimerTool } from "@/components/stage/stage-timer-tool";
import type { RootPageContent } from "@/content/root/types";
import {
  STAGE_TOOL_SLUGS,
  stageToolPages,
  stageToolUiCopy,
} from "@/content/stage-tools/en";
import type { StageToolPageCopy } from "@/content/stage-tools/types";
import { defaultLocale } from "@/lib/i18n";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo/jsonld";
import { siteConfig } from "@/lib/site";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
} from "@/lib/site-navigation";

type StageToolPageProps = {
  page: StageToolPageCopy;
  chrome: RootPageContent;
};

export function StageToolPage({ page, chrome }: StageToolPageProps) {
  const headerNavItems = buildPrimaryNavigation(defaultLocale, chrome);
  const footerNavigation = buildFooterNavigation(defaultLocale, chrome);

  const canonicalUrl = new URL(page.path, siteConfig.url).toString();
  const homeUrl = new URL("/", siteConfig.url).toString();

  const siblingPages = STAGE_TOOL_SLUGS.filter((slug) => slug !== page.slug).map(
    (slug) => stageToolPages[slug],
  );

  const jsonLdNodes = [
    buildSoftwareApplicationJsonLd({
      name: page.h1,
      description: page.description,
      url: canonicalUrl,
      locale: defaultLocale,
    }),
    buildHowToJsonLd({
      name: page.setupHeading,
      description: page.description,
      steps: page.setupSteps.map((step) => ({
        title: step.title,
        body: step.body,
      })),
    }),
    buildBreadcrumbJsonLd([
      { name: siteConfig.name, url: homeUrl },
      { name: page.h1, url: canonicalUrl },
    ]),
    buildFaqJsonLd(page.faqItems),
  ];

  return (
    <div>
      <JsonLd data={jsonLdNodes} />
      <SiteHeader
        locale={defaultLocale}
        navItems={headerNavItems}
        shellLabel={chrome.siteChrome.header.shellLabel}
        siteName={chrome.siteChrome.siteName}
        languagePickerLabel={chrome.siteChrome.header.languagePickerLabel}
        primaryNavAriaLabel={chrome.siteChrome.header.primaryNavAriaLabel}
        currentPath={page.path}
        localizedLocales={[defaultLocale]}
      />

      <main className="bg-background text-foreground">
        {/* Above-the-fold Hero + Interactive Stage Timer Tool */}
        <section className="relative overflow-hidden border-b border-border/70">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,212,255,0.11),transparent_32%),radial-gradient(circle_at_85%_16%,rgba(0,255,136,0.1),transparent_24%),linear-gradient(180deg,rgba(9,10,14,0.99),rgba(7,8,12,1))]"
          />
          <div
            aria-hidden="true"
            className="cyber-grid cyber-scanlines absolute inset-0 opacity-55"
          />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
            <div className="max-w-3xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {stageToolUiCopy.eyebrow}
              </p>
              <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                {page.h1}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {page.heroLead}
              </p>
            </div>

            <StageTimerTool slug={page.slug} preset={page.preset} />
          </div>
        </section>

        {/* 3-Step Setup Cards (matches HowTo JSON-LD) */}
        <section className="border-b border-border/70 px-4 py-12 sm:px-6 sm:py-14">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
              {page.setupHeading}
            </h2>

            <ol className="grid gap-5 md:grid-cols-3">
              {page.setupSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="cyber-panel-muted cyber-chamfer flex flex-col gap-2 p-5"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                    0{index + 1}
                  </p>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Differentiated Scenario Sections */}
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

        {/* Cross-Link Cluster */}
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {page.relatedHeading}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siblingPages.map((sibling) => (
                <Link
                  key={sibling.path}
                  href={sibling.path}
                  className="cyber-panel-muted cyber-chamfer flex flex-col justify-between gap-2 px-4 py-4 transition-colors hover:border-primary/60"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
                    <span>{sibling.shortLabel}</span>
                    <span aria-hidden="true" className="font-mono text-xs text-primary">
                      &gt;
                    </span>
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {sibling.cardSummary}
                  </p>
                </Link>
              ))}
              <Link
                href="/popup-timer"
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>Pop Up Timer: floating always on top countdown</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
              <Link
                href="/obs-countdown-timer"
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{stageToolUiCopy.relatedObsLabel}</span>
                <span aria-hidden="true" className="font-mono text-xs text-primary">
                  &gt;
                </span>
              </Link>
              <Link
                href="/"
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{stageToolUiCopy.relatedHomeLabel}</span>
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
