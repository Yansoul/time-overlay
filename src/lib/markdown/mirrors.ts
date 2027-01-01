import {
  buildLocalizedPath,
  defaultLocale,
  type AppLocale,
} from "../i18n.ts";
import { resolveSiteUrl } from "../site-url.ts";

export const GUIDE_SLUGS = [
  "add-countdown-to-obs",
  "add-countdown-to-premiere",
  "add-countdown-to-davinci-resolve",
  "add-countdown-to-final-cut-pro",
  "png-to-prores",
  "transparent-overlay-for-twitch",
] as const;

/** Has its own route and copy, so it is not one of GUIDE_SLUGS. */
export const TIKTOK_LIVE_GUIDE_SLUG = "add-countdown-to-tiktok-live";

/** Every guide with a Markdown mirror. */
export const MIRRORED_GUIDE_SLUGS = [
  ...GUIDE_SLUGS,
  TIKTOK_LIVE_GUIDE_SLUG,
] as const;

export const COMPARE_SLUGS = ["transparent-overlay-formats"] as const;

export const MARKDOWN_MIRROR_LOCALES = [
  "en",
  "zh-hans",
] as const satisfies readonly AppLocale[];

export type MarkdownMirrorLocale = (typeof MARKDOWN_MIRROR_LOCALES)[number];

export type MarkdownMirrorEntry = {
  readonly locale: MarkdownMirrorLocale;
  readonly pagePath: string;
  readonly mirrorPath: string;
  readonly mirrorUrl: string;
};

export function isMarkdownMirrorLocale(
  locale: string,
): locale is MarkdownMirrorLocale {
  return (MARKDOWN_MIRROR_LOCALES as readonly string[]).includes(locale);
}

function normalizeRoutePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, "") || "/";
}

/**
 * Returns the relative static Markdown mirror path (for example "/md/home" or
 * "/zh-hans/md/guides/add-countdown-to-obs") for an unlocalized route path and
 * locale, or null when no static Markdown mirror exists for that page.
 */
export function resolveMarkdownMirrorPath(
  path: string,
  locale: AppLocale = defaultLocale,
): string | null {
  if (!isMarkdownMirrorLocale(locale)) {
    return null;
  }

  const normalized = normalizeRoutePath(path);
  const prefix = locale === defaultLocale ? "/md" : `/${locale}/md`;

  if (normalized === "/") {
    return `${prefix}/home`;
  }

  for (const slug of COMPARE_SLUGS) {
    if (normalized === `/compare/${slug}`) {
      return `${prefix}/compare/${slug}`;
    }
  }

  for (const slug of MIRRORED_GUIDE_SLUGS) {
    if (normalized === `/guides/${slug}`) {
      return `${prefix}/guides/${slug}`;
    }
  }

  return null;
}

/**
 * Resolves the absolute Markdown mirror URL for an unlocalized route path and
 * locale, or null when no static Markdown mirror exists.
 */
export function resolveMarkdownMirrorUrl(
  path: string,
  locale: AppLocale = defaultLocale,
  siteOrigin: string = resolveSiteUrl(),
): string | null {
  const mirrorPath = resolveMarkdownMirrorPath(path, locale);
  return mirrorPath ? `${siteOrigin}${mirrorPath}` : null;
}

/**
 * Resolves the relative Markdown mirror path for a public request pathname
 * (including locale prefix such as "/zh-hans" or "/zh-hans/guides/...").
 */
export function resolveMarkdownMirrorPathForPathname(
  pathname: string,
): string | null {
  const normalized = normalizeRoutePath(pathname);

  if (normalized === "/") {
    return "/md/home";
  }

  for (const locale of MARKDOWN_MIRROR_LOCALES) {
    if (locale === defaultLocale) {
      continue;
    }

    if (normalized === `/${locale}`) {
      return `/${locale}/md/home`;
    }

    if (normalized.startsWith(`/${locale}/`)) {
      return resolveMarkdownMirrorPath(
        normalized.slice(locale.length + 1),
        locale,
      );
    }
  }

  return resolveMarkdownMirrorPath(normalized, defaultLocale);
}

/**
 * Resolves the absolute Markdown mirror URL for a public request pathname.
 */
export function resolveMarkdownMirrorUrlForPathname(
  pathname: string,
  siteOrigin: string = resolveSiteUrl(),
): string | null {
  const mirrorPath = resolveMarkdownMirrorPathForPathname(pathname);
  return mirrorPath ? `${siteOrigin}${mirrorPath}` : null;
}

/**
 * Lists every public HTML route that has a static Markdown mirror under /md/*
 * or /<locale>/md/*.
 */
export function listMarkdownMirrorEntries(
  siteOrigin: string = resolveSiteUrl(),
): readonly MarkdownMirrorEntry[] {
  const unlocalizedPaths: readonly string[] = [
    "/",
    ...COMPARE_SLUGS.map((slug) => `/compare/${slug}`),
    ...MIRRORED_GUIDE_SLUGS.map((slug) => `/guides/${slug}`),
  ];

  return MARKDOWN_MIRROR_LOCALES.flatMap((locale) =>
    unlocalizedPaths.map((path) => {
      const mirrorPath = resolveMarkdownMirrorPath(path, locale);
      if (!mirrorPath) {
        throw new Error(`Missing Markdown mirror mapping for ${locale}:${path}`);
      }
      return {
        locale,
        pagePath: buildLocalizedPath(path, locale),
        mirrorPath,
        mirrorUrl: `${siteOrigin}${mirrorPath}`,
      };
    }),
  );
}
