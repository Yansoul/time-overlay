import Link from "next/link";

import { JsonLd } from "@/components/site/json-ld";
import { LazyGeneratorShell } from "@/components/site/lazy-generator-shell";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import type { RootPageContent } from "@/content/root/types";
import { stopwatchOverlayEnCopy } from "@/content/stopwatch-overlay/en";
import { defaultLocale } from "@/lib/i18n";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo/jsonld";
import { siteConfig } from "@/lib/site";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
} from "@/lib/site-navigation";

type StopwatchOverlayPageProps = {
  chrome: RootPageContent;
};

export function StopwatchOverlayPage({ chrome }: StopwatchOverlayPageProps) {
  const page = stopwatchOverlayEnCopy;
  const headerNavItems = buildPrimaryNavigation(defaultLocale, chrome);
  const footerNavigation = buildFooterNavigation(defaultLocale, chrome);

  const canonicalUrl = new URL(page.path, siteConfig.url).toString();
  const homeUrl = new URL("/", siteConfig.url).toString();

  const jsonLdNodes = [
    buildSoftwareApplicationJsonLd({
      name: page.h1,
      description: page.description,
      url: canonicalUrl,
      locale: defaultLocale,
    }),
    buildBreadcrumbJsonLd([
      { name: siteConfig.name, url: homeUrl },
      { name: page.h1, url: canonicalUrl },
    ]),
    buildFaqJsonLd(page.faqItems),
  ];

  const stopwatchHero: RootPageContent["generatorHero"] = {
    eyebrow: page.heroEyebrow,
    heading: page.h1,
    intro: page.heroDescription,
  };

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

      <LazyGeneratorShell
        hero={stopwatchHero}
        ui={chrome.generatorUi}
        initialDirection="countup"
        initialTemplateId="center-mono"
        initialDurationSeconds={60}
        sourcePath={page.path}
        showDirectionToggle
        popOutSourcePage="stopwatch-overlay"
      />

      {/* Differentiated Stopwatch Overlay Scenarios */}
      <section className="border-t border-border/70 bg-background px-4 py-12 text-foreground sm:px-6 sm:py-14">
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
              {"bullets" in section && section.bullets?.length ? (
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
      <section className="border-t border-border/70 bg-background px-4 py-12 text-foreground sm:px-6 sm:py-14">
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

      {/* Cross-Links */}
      <section className="border-t border-border/70 bg-background px-4 py-12 text-foreground sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {page.relatedHeading}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {page.relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="cyber-panel-muted cyber-chamfer flex items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                <span>{link.label}</span>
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
