import type { NextConfig } from "next";

import { enabledLocales } from "./src/lib/i18n";
import { PRESENTER_TOPIC_SLUGS } from "./src/lib/presenter-topic-slugs";

export type EnglishOnlyPresenterRedirect = {
  source: string;
  destination: string;
  permanent: true;
};

// Presenter pages are English-only. The language picker used to prefix the
// current path for zh-hans, and Ahrefs crawled those 404s. Send each known
// path back to its English page; do not wildcard, or a future localized page
// would be swallowed.
export function buildEnglishOnlyPresenterRedirects(): EnglishOnlyPresenterRedirect[] {
  const paths = [
    "/presenter-timer",
    ...PRESENTER_TOPIC_SLUGS.map((slug) => `/presenter-timer/${slug}`),
  ];
  return enabledLocales
    .filter((locale) => locale !== "en")
    .flatMap((locale) =>
      paths.map((path) => ({
        source: `/${locale}${path}`,
        destination: path,
        permanent: true,
      })),
    );
}

export function buildSecurityHeaders(
  environment: string | undefined = process.env.NODE_ENV,
) {
  const headers = [
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Permissions-Policy",
      value:
        "browsing-topics=(), camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    },
  ];

  // CSP is generated per request in `src/proxy.ts`, where a fresh nonce can be
  // passed into Next.js rendering and the analytics scripts. HSTS remains a
  // static production response header.
  if (environment === "production") {
    headers.push(
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
    );
  }

  return headers;
}

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // Allow the local browser-preview proxy (127.0.0.1:port) to load dev chunks
  // and HMR. Dev-only setting; has no effect on production builds.
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders(),
      },
      {
        source: "/sync/:path*",
        headers: [
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
      {
        source: "/popup-timer/window",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // Canonicalize the www host to the apex domain. Google Search Console
        // shows both www.timeoverlay.co and timeoverlay.co indexed for the same
        // pages, splitting impressions. This 308 (treated as a permanent 301 by
        // crawlers) collapses them onto the apex. The `host` matcher means it
        // only fires in production on the www host — never on localhost or
        // Vercel preview domains.
        source: "/:path*",
        has: [{ type: "host", value: "www.timeoverlay.co" }],
        destination: "https://timeoverlay.co/:path*",
        permanent: true,
      },
      ...buildEnglishOnlyPresenterRedirects(),
    ];
  },
};

export default nextConfig;
