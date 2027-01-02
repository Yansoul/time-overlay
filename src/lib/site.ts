import type { Metadata, MetadataRoute } from "next";

import {
  buildLanguageAlternates,
  buildLocalizedPath,
  defaultLocale,
  enabledLocales,
  localeOgFormats,
  type EnabledLocale,
  type AppLocale,
} from "./i18n.ts";
import {
  COMPARE_SLUGS,
  GUIDE_SLUGS,
  resolveMarkdownMirrorUrl,
  TIKTOK_LIVE_GUIDE_SLUG,
} from "./markdown/mirrors.ts";
import {
  PRESENTER_TOPIC_SLUGS,
  PRESENTER_TOPICS_REVIEWED_AT,
} from "./presenter-topic-slugs.ts";
import { resolveSiteUrl } from "./site-url.ts";

export { COMPARE_SLUGS, GUIDE_SLUGS };

export const siteConfig = {
  name: "Time Overlay",
  shortName: "Time Overlay",
  url: resolveSiteUrl(),
  description:
    "Time Overlay generates transparent countdown timer overlays in your browser. Preview a Time Overlay live, export PNG sequence or WebM with alpha for editors.",
} as const;

export const siteThemeColor = "#05060a";

/**
 * Manually-pinned content year used to stamp freshness-sensitive pages (e.g. the
 * format comparison). Kept as a constant rather than `new Date()` so static
 * generation stays deterministic and the year never silently rolls over — the
 * yearly bump is an intentional content review, enforced by a unit test.
 */
export const CONTENT_YEAR = 2026;
export const SITE_CONTENT_LAST_REVIEWED = "2026-08-28";

export const siteOgImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  type: "image/png",
} as const;

const siteOgImageAltByLocale: Partial<Record<AppLocale, string>> = {
  en: "Time Overlay - countdown timer overlays for video and live streams",
  "zh-hans": "Time Overlay - 用于视频剪辑和直播的倒计时叠加工具",
};

export function buildSiteIconMetadata(): NonNullable<Metadata["icons"]> {
  return {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
  };
}

export const homepageAnchorModel = [
  { path: "/#tool", key: "overview" },
  { path: "/#faq", key: "qa" },
  { path: "/#export-formats", key: "howItWorks" },
] as const;

type HomepageRouteDefinition = {
  readonly href: "/";
  readonly changeFrequency: "weekly";
  readonly priority: 1;
  readonly locales: readonly AppLocale[];
  readonly anchors: typeof homepageAnchorModel;
};

type GuideRouteDefinition = {
  readonly href: `/guides/${string}`;
  readonly changeFrequency: "monthly";
  readonly priority: 0.6;
  readonly locales: readonly AppLocale[];
  readonly lastReviewed?: string;
};

type ComparisonRouteDefinition = {
  readonly href: `/compare/${string}`;
  readonly changeFrequency: "monthly";
  readonly priority: 0.8;
  readonly locales: readonly AppLocale[];
};

type SupportingRouteDefinition = {
  readonly href: "/guides" | "/about" | "/privacy" | "/contact" | "/terms";
  readonly changeFrequency: "monthly";
  readonly priority: 0.5 | 0.7;
  readonly locales: readonly AppLocale[];
};

// The Pro sales page is translated for every enabled locale, so it is listed
// once per language. The post-checkout /pro/success utility page stays out.
type ProRouteDefinition = {
  readonly href: "/pro";
  readonly changeFrequency: "monthly";
  readonly priority: 0.8;
  readonly locales: readonly AppLocale[];
};

// English-only product pages (e.g. the presenter-timer waitlist).
type ProductRouteDefinition = {
  readonly href: "/presenter-timer" | `/presenter-timer/${string}`;
  readonly changeFrequency: "monthly";
  readonly priority: 0.6 | 0.7;
  readonly locales: readonly AppLocale[];
  // Overrides SITE_CONTENT_LAST_REVIEWED when the page has its own review date.
  readonly lastReviewed?: string;
};

// Dedicated 17-locale live streaming tool landing pages.
type StreamToolRouteDefinition = {
  readonly href: "/obs-countdown-timer" | "/stream-timer";
  readonly changeFrequency: "weekly";
  readonly priority: 0.9;
  readonly locales: readonly AppLocale[];
  readonly lastReviewed: string;
};

// Dedicated English-only live synced stage/event/presentation/speaker timer pages.
type StageToolRouteDefinition = {
  readonly href:
    | "/stage-timer"
    | "/event-timer"
    | "/presentation-timer"
    | "/speaker-timer";
  readonly changeFrequency: "weekly";
  readonly priority: 0.9;
  readonly locales: readonly AppLocale[];
  readonly lastReviewed: string;
};

// Dedicated 17-locale always-on-top floating popup timer page.
type PopupToolRouteDefinition = {
  readonly href: "/popup-timer";
  readonly changeFrequency: "weekly";
  readonly priority: 0.9;
  readonly locales: readonly AppLocale[];
  readonly lastReviewed: string;
};

// Dedicated English-only Subathon & Stopwatch overlay landing pages.
type StandaloneToolRouteDefinition = {
  readonly href: "/subathon-timer" | "/stopwatch-overlay";
  readonly changeFrequency: "weekly";
  readonly priority: 0.9;
  readonly locales: readonly AppLocale[];
  readonly lastReviewed: string;
};

type PublicRouteDefinition =
  | HomepageRouteDefinition
  | PopupToolRouteDefinition
  | StandaloneToolRouteDefinition
  | StreamToolRouteDefinition
  | StageToolRouteDefinition
  | GuideRouteDefinition
  | ComparisonRouteDefinition
  | SupportingRouteDefinition
  | ProductRouteDefinition
  | ProRouteDefinition;

const homepageRoute: HomepageRouteDefinition = {
  href: "/",
  changeFrequency: "weekly",
  priority: 1,
  locales: enabledLocales,
  anchors: homepageAnchorModel,
} as const;

export const SUPPORTING_PATHS = [
  "/guides",
  "/about",
  "/privacy",
  "/contact",
  "/terms",
] as const;

export const secondaryContentLocales = ["en", "zh-hans"] as const satisfies readonly AppLocale[];

export const TWITCH_GUIDE_REVIEWED_AT = "2027-01-02";

const guideRoutes: readonly GuideRouteDefinition[] = GUIDE_SLUGS.map((slug) => ({
  href: `/guides/${slug}` as const,
  changeFrequency: "monthly" as const,
  priority: 0.6 as const,
  locales: secondaryContentLocales,
  ...(slug === "transparent-overlay-for-twitch"
    ? { lastReviewed: TWITCH_GUIDE_REVIEWED_AT }
    : {}),
}));

// Has its own route and copy, so it is published in every language while the
// other guides are not.
export const TIKTOK_LIVE_GUIDE_PATH =
  `/guides/${TIKTOK_LIVE_GUIDE_SLUG}` as const;
export const TIKTOK_LIVE_GUIDE_REVIEWED_AT = "2027-01-02";
export const tiktokLiveGuideLocales = enabledLocales;
export type TiktokLiveGuideLocale = (typeof tiktokLiveGuideLocales)[number];

export function isTiktokLiveGuideLocale(
  locale: string,
): locale is TiktokLiveGuideLocale {
  return (tiktokLiveGuideLocales as readonly string[]).includes(locale);
}

const tiktokLiveGuideRoute: GuideRouteDefinition = {
  href: TIKTOK_LIVE_GUIDE_PATH,
  changeFrequency: "monthly",
  priority: 0.6,
  locales: tiktokLiveGuideLocales,
  lastReviewed: TIKTOK_LIVE_GUIDE_REVIEWED_AT,
};

const comparisonRoutes: readonly ComparisonRouteDefinition[] = COMPARE_SLUGS.map(
  (slug) => ({
    href: `/compare/${slug}` as const,
    changeFrequency: "monthly" as const,
    priority: 0.8 as const,
    locales: secondaryContentLocales,
  }),
);

const supportingRoutes: readonly SupportingRouteDefinition[] = SUPPORTING_PATHS.map(
  (href) => ({
    href,
    changeFrequency: "monthly" as const,
    priority: href === "/guides" ? (0.7 as const) : (0.5 as const),
    locales: secondaryContentLocales,
  }),
);

const proRoute: ProRouteDefinition = {
  href: "/pro",
  changeFrequency: "monthly",
  priority: 0.8,
  locales: enabledLocales,
};

const productRoutes: readonly ProductRouteDefinition[] = [
  {
    href: "/presenter-timer",
    changeFrequency: "monthly",
    priority: 0.7,
    locales: [defaultLocale],
  },
  ...PRESENTER_TOPIC_SLUGS.map((slug) => ({
    href: `/presenter-timer/${slug}` as const,
    changeFrequency: "monthly" as const,
    priority: 0.6 as const,
    locales: [defaultLocale],
    lastReviewed: PRESENTER_TOPICS_REVIEWED_AT,
  })),
];

export const STREAM_TOOL_PATHS = [
  "/obs-countdown-timer",
  "/stream-timer",
] as const;

export const STREAM_TOOLS_REVIEWED_AT = "2026-12-23";

// All 17 enabled locales are published for /obs-countdown-timer and /stream-timer
// (17 locales x 2 pages = 34 stream tool pages).
export const streamToolPublishedLocales = enabledLocales;

export type StreamToolPublishedLocale =
  (typeof streamToolPublishedLocales)[number];

export function isStreamToolPublishedLocale(
  locale: string,
): locale is StreamToolPublishedLocale {
  return (streamToolPublishedLocales as readonly string[]).includes(locale);
}

const streamToolRoutes: readonly StreamToolRouteDefinition[] =
  STREAM_TOOL_PATHS.map((href) => ({
    href,
    changeFrequency: "weekly" as const,
    priority: 0.9 as const,
    locales: streamToolPublishedLocales,
    lastReviewed: STREAM_TOOLS_REVIEWED_AT,
  }));

export const STAGE_TOOL_PATHS = [
  "/stage-timer",
  "/event-timer",
  "/presentation-timer",
  "/speaker-timer",
] as const;

export const STAGE_TOOLS_REVIEWED_AT = "2026-12-17";

const stageToolRoutes: readonly StageToolRouteDefinition[] =
  STAGE_TOOL_PATHS.map((href) => ({
    href,
    changeFrequency: "weekly" as const,
    priority: 0.9 as const,
    locales: [defaultLocale],
    lastReviewed: STAGE_TOOLS_REVIEWED_AT,
  }));

export const POPUP_TIMER_PATH = "/popup-timer" as const;
export const POPUP_TIMER_WINDOW_PATH = "/popup-timer/window" as const;
export const POPUP_TIMER_REVIEWED_AT = "2026-12-26";

const popupToolRoute: PopupToolRouteDefinition = {
  href: POPUP_TIMER_PATH,
  changeFrequency: "weekly",
  priority: 0.9,
  locales: enabledLocales,
  lastReviewed: POPUP_TIMER_REVIEWED_AT,
};

export const SUBATHON_TIMER_PATH = "/subathon-timer" as const;
export const STOPWATCH_OVERLAY_PATH = "/stopwatch-overlay" as const;
export const STANDALONE_TOOLS_REVIEWED_AT = "2026-12-26";

const standaloneToolRoutes: readonly StandaloneToolRouteDefinition[] = [
  {
    href: SUBATHON_TIMER_PATH,
    changeFrequency: "weekly",
    priority: 0.9,
    locales: [defaultLocale],
    lastReviewed: STANDALONE_TOOLS_REVIEWED_AT,
  },
  {
    href: STOPWATCH_OVERLAY_PATH,
    changeFrequency: "weekly",
    priority: 0.9,
    locales: [defaultLocale],
    lastReviewed: STANDALONE_TOOLS_REVIEWED_AT,
  },
];

export const publicRouteDefinitions: readonly PublicRouteDefinition[] = [
  homepageRoute,
  popupToolRoute,
  ...standaloneToolRoutes,
  ...streamToolRoutes,
  proRoute,
  ...supportingRoutes,
  ...productRoutes,
  ...guideRoutes,
  tiktokLiveGuideRoute,
  ...comparisonRoutes,
  ...stageToolRoutes,
] as const;

type SitemapAlternateKey = EnabledLocale | "x-default";

function buildCompleteSitemapAlternates(
  path: string,
  locales: readonly AppLocale[],
): Partial<Record<SitemapAlternateKey, string>> {
  const alternates = buildLanguageAlternates(path, locales);
  const complete: Partial<Record<SitemapAlternateKey, string>> = {};

  for (const locale of locales) {
    const localizedPath = alternates[locale];
    if (!localizedPath) {
      throw new Error(`Missing localized alternate for locale: ${locale}`);
    }
    complete[locale] = localizedPath;
  }

  const defaultPath = alternates["x-default"];
  if (!defaultPath) {
    throw new Error("Missing x-default alternate");
  }
  complete["x-default"] = defaultPath;

  return complete;
}

function buildOpenGraphAlternateLocales(
  locale: AppLocale,
  locales: readonly AppLocale[] = enabledLocales,
): string[] {
  return locales
    .filter((alternate) => alternate !== locale)
    .map((alternate) => localeOgFormats[alternate]);
}

function getSiteOgImageAlt(locale: AppLocale): string {
  return siteOgImageAltByLocale[locale] ?? siteOgImageAltByLocale.en ?? siteConfig.name;
}

export function createPageMetadata({
  title,
  description,
  path,
  locale = defaultLocale,
  localized = true,
  alternateLocales,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  locale?: AppLocale;
  // When false the page is English-only: emit a self canonical but no hreflang
  // language alternates (guides, comparison). Defaults to true for the homepage.
  localized?: boolean;
  alternateLocales?: readonly AppLocale[];
  // Bypass the root layout's `%s | Time Overlay` template when the title
  // already carries its exact search-intent structure.
  absoluteTitle?: boolean;
}): Metadata {
  const canonicalPath = buildLocalizedPath(path, locale);
  const languages = localized
    ? buildLanguageAlternates(path, alternateLocales ?? enabledLocales)
    : undefined;
  const markdownMirrorUrl = resolveMarkdownMirrorUrl(
    path,
    locale,
    siteConfig.url,
  );
  const types = markdownMirrorUrl
    ? {
        "text/markdown": markdownMirrorUrl,
      }
    : undefined;
  const openGraphLocales = alternateLocales ?? enabledLocales;
  const ogImage = {
    url: siteOgImage.url,
    width: siteOgImage.width,
    height: siteOgImage.height,
    alt: getSiteOgImageAlt(locale),
    type: siteOgImage.type,
  };

  return {
    metadataBase: new URL(siteConfig.url),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    applicationName: siteConfig.name,
    category: "video",
    icons: buildSiteIconMetadata(),
    alternates: {
      canonical: canonicalPath,
      ...(languages ? { languages } : {}),
      ...(types ? { types } : {}),
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      siteName: siteConfig.name,
      type: "website",
      locale: localeOgFormats[locale],
      alternateLocale: buildOpenGraphAlternateLocales(locale, openGraphLocales),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteOgImage.url],
    },
  };
}

export async function createRootPageMetadata(
  locale: EnabledLocale = defaultLocale,
): Promise<Metadata> {
  const { getRootPageContent } = await import("@/content/root");
  const content = await getRootPageContent(locale);

  return createPageMetadata({
    locale,
    path: "/",
    title: content.metadata.title,
    description: content.metadata.description,
  });
}

export function buildSitemapEntries(): MetadataRoute.Sitemap {
  const siteLastModified = new Date(SITE_CONTENT_LAST_REVIEWED);

  return publicRouteDefinitions.flatMap((route) => {
    const lastModified =
      "lastReviewed" in route && route.lastReviewed
        ? new Date(route.lastReviewed)
        : siteLastModified;
    return route.locales.map((locale) => {
      const localizedRoutePath = buildLocalizedPath(route.href, locale);
      const entry = {
        url: new URL(localizedRoutePath, siteConfig.url).toString(),
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      };

      if (route.locales.length <= 1) {
        return entry;
      }

      const localized = buildCompleteSitemapAlternates(route.href, route.locales);
      const languageUrls = Object.fromEntries(
        (Object.keys(localized) as SitemapAlternateKey[]).map((key) => {
          const path = localized[key];
          if (!path) {
            throw new Error(`Missing sitemap alternate for locale: ${key}`);
          }
          return [key, new URL(path, siteConfig.url).toString()];
        }),
      );

      return {
        ...entry,
        alternates: {
          languages: languageUrls,
        },
      };
    });
  });
}

export function buildRobotsDefinition(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/sync/", POPUP_TIMER_WINDOW_PATH],
    },
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
    host: siteConfig.url,
  };
}

export function buildManifestDefinition(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: siteThemeColor,
    theme_color: siteThemeColor,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
