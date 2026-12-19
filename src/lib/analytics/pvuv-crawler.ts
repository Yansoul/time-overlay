const PVUV_CRAWLER_HITS_BASE_URL = "https://api.pvuv.ai/v1/sites";
const PVUV_CRAWLER_TIMEOUT_MS = 3000;

export const PVUV_CRAWLER_USER_AGENT_PATTERN =
  /chatgpt-user|oai-searchbot|gptbot|perplexity-user|perplexitybot|claude-user|claude-searchbot|claudebot|bingbot|googlebot|applebot|duckduckbot|duckassistbot|yandexbot|meta-externalagent|bytespider/i;

// Extension-less paths plus .html/.htm/.txt/.xml/.md count as pages; other
// dotted extensions (js, css, png, ico, woff2, etc.) are static assets.
const STATIC_ASSET_PATTERN = /\.(?!(?:html?|txt|xml|md)$)[a-z0-9]{1,8}$/i;

export type CrawlerHitRequestLike = {
  method: string;
  headers: Headers;
  nextUrl: {
    pathname: string;
  };
};

export type ReportPvuvCrawlerHitOptions = {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

export function isKnownCrawlerUserAgent(userAgent: string): boolean {
  return PVUV_CRAWLER_USER_AGENT_PATTERN.test(userAgent);
}

/**
 * Isolated utility routes that must remain silent to PVUV server reporting
 * (matching the site's /sync/* and /popup-timer/window redlines).
 */
export function isCrawlerSilentPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return (
    normalized === "/sync" ||
    normalized.startsWith("/sync/") ||
    normalized === "/popup-timer/window" ||
    normalized.startsWith("/popup-timer/window/")
  );
}

export function isCrawlerTrackablePath(pathname: string): boolean {
  if (!pathname.startsWith("/")) {
    return false;
  }

  const normalized = pathname.toLowerCase();
  if (
    normalized === "/api" ||
    normalized.startsWith("/api/") ||
    normalized.startsWith("/_") ||
    isCrawlerSilentPath(normalized)
  ) {
    return false;
  }

  return !STATIC_ASSET_PATTERN.test(pathname);
}

export function extractCrawlerClientIp(headers: Headers): string | undefined {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  const forwardedIp = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedIp || undefined;
}

/**
 * Reports an AI/search crawler fetch to pvuv.ai without blocking the response.
 *
 * Requires server-only environment variables (never NEXT_PUBLIC_*):
 * - PVUV_SITE (production: GeFEMJ3Y)
 * - PVUV_INGEST_TOKEN (ingest-only bearer token)
 *
 * Returns null synchronously when the request does not qualify, or a
 * never-rejecting Promise<void> for NextFetchEvent.waitUntil().
 */
export function reportPvuvCrawlerHit(
  request: CrawlerHitRequestLike,
  options: ReportPvuvCrawlerHitOptions = {},
): Promise<void> | null {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return null;
  }

  const pathname = request.nextUrl.pathname;
  if (!isCrawlerTrackablePath(pathname)) {
    return null;
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (!isKnownCrawlerUserAgent(ua)) {
    return null;
  }

  const env = options.env ?? process.env;
  if (env.VERCEL_ENV !== "production" || env.NODE_ENV !== "production") {
    return null;
  }
  const site = env.PVUV_SITE?.trim();
  const token = env.PVUV_INGEST_TOKEN?.trim();
  if (!site || !token) {
    return null;
  }

  const ip = extractCrawlerClientIp(request.headers);
  const ts = (options.now ?? Date.now)();
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    return Promise.resolve(
      fetchImpl(
        `${PVUV_CRAWLER_HITS_BASE_URL}/${encodeURIComponent(site)}/crawler_hits`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            hits: [
              {
                ua,
                path: pathname,
                ...(ip ? { ip } : {}),
                ts,
              },
            ],
          }),
          signal: AbortSignal.timeout(PVUV_CRAWLER_TIMEOUT_MS),
        },
      ),
    )
      .then(() => undefined)
      .catch(() => undefined);
  } catch {
    return null;
  }
}
