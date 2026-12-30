import type { EnabledLocale } from "@/lib/i18n";
import type { RootPageContent } from "@/content/root";
import { HomeEntryExposure } from "@/components/site/home-entry-exposure";
import { LazyGeneratorShell } from "@/components/site/lazy-generator-shell";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { RootSeoSection } from "@/components/site/root-seo-section";
import { RootGuidesSection } from "@/components/site/root-guides-section";
import { RootStageToolsSection } from "@/components/site/root-stage-tools-section";
import { RootStreamToolsSection } from "@/components/site/root-stream-tools-section";
import { JsonLd } from "@/components/site/json-ld";
import {
  buildFooterNavigation,
  buildPrimaryNavigation,
} from "@/lib/site-navigation";
import { buildWebApplicationJsonLd } from "@/lib/seo/jsonld";
import type { HomeEntryAssignment } from "@/lib/experiments/home-entry";

type RootPageProps = {
  locale: EnabledLocale;
  content: RootPageContent;
  /** TM-15 test group. Only the English homepage passes one. */
  homeEntry?: HomeEntryAssignment | null;
};

export function RootPage({ locale, content, homeEntry }: RootPageProps) {
  const headerNavItems = buildPrimaryNavigation(locale, content);
  const footerNavigation = buildFooterNavigation(locale, content);

  return (
    <div>
      <JsonLd
        data={buildWebApplicationJsonLd({
          description: content.metadata.description,
          locale,
        })}
      />
      <SiteHeader
        locale={locale}
        navItems={headerNavItems}
        shellLabel={content.siteChrome.header.shellLabel}
        siteName={content.siteChrome.siteName}
        languagePickerLabel={content.siteChrome.header.languagePickerLabel}
        primaryNavAriaLabel={content.siteChrome.header.primaryNavAriaLabel}
      />
      {homeEntry ? <HomeEntryExposure {...homeEntry} /> : null}
      <LazyGeneratorShell
        hero={content.generatorHero}
        ui={content.generatorUi}
        useCaseEntry={
          homeEntry?.variant === "use_case_entry"
            ? { report: !homeEntry.forced }
            : undefined
        }
      />
      <RootStreamToolsSection locale={locale} />
      {locale === "en" ? <RootStageToolsSection /> : null}
      <RootSeoSection locale={locale} seoSection={content.seoSection} />
      {content.guidesSection ? (
        <RootGuidesSection locale={locale} guidesSection={content.guidesSection} />
      ) : null}
      <SiteFooter
        navItems={footerNavigation.jumpItems}
        resourceItems={footerNavigation.resourceItems}
        trustItems={footerNavigation.trustItems}
        siteDescription={content.siteChrome.siteDescription}
        siteName={content.siteChrome.siteName}
        systemRailLabel={content.siteChrome.footer.systemRailLabel}
        publicStatusLabel={content.siteChrome.footer.publicStatusLabel}
        identityTitle={content.siteChrome.footer.identityTitle}
        jumpTitle={content.siteChrome.footer.jumpTitle}
        navAriaLabel={content.siteChrome.footer.navAriaLabel}
        productTitle={content.siteChrome.footer.productTitle}
        productDescription={content.siteChrome.footer.productDescription}
        resourceTitle={footerNavigation.resourceTitle}
        trustTitle={footerNavigation.trustTitle}
      />
    </div>
  );
}
