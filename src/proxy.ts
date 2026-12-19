import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";

import { reportPvuvCrawlerHit } from "@/lib/analytics/pvuv-crawler";
import {
  buildContentSecurityPolicy,
  CSP_NONCE_HEADER,
} from "@/lib/content-security-policy";
import { resolveMarkdownMirrorUrlForPathname } from "@/lib/markdown/mirrors";

import {
  CHECKOUT_SESSION_COOKIE,
  CHECKOUT_SESSION_COOKIE_MAX_AGE,
  CHECKOUT_SESSION_COOKIE_PATH,
} from "@/lib/pro/checkout-session-cookie";

// The /styles/<preset> landing pages (and their /<locale>/styles/<preset>
// variants) were retired after producing no search demand. Preserve the
// explicit 410 response while expanding Proxy coverage to inject CSP nonces.
const RETIRED_STYLES_SEGMENT = /(?:^|\/)styles(?:\/|$)/;

export function proxy(
  request: NextRequest,
  event?: NextFetchEvent,
): NextResponse {
  if (RETIRED_STYLES_SEGMENT.test(request.nextUrl.pathname)) {
    return new NextResponse("Gone", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const checkoutSessionId = request.nextUrl.searchParams.get("session_id");
  if (request.nextUrl.pathname === "/pro/success" && checkoutSessionId) {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("session_id");
    const redirect = NextResponse.redirect(cleanUrl, 307);
    redirect.headers.set("Cache-Control", "no-store");
    redirect.cookies.set(CHECKOUT_SESSION_COOKIE, checkoutSessionId, {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: CHECKOUT_SESSION_COOKIE_PATH,
      maxAge: CHECKOUT_SESSION_COOKIE_MAX_AGE,
    });
    return redirect;
  }

  const crawlerReport = reportPvuvCrawlerHit(request);
  if (crawlerReport) {
    event?.waitUntil(crawlerReport);
  }

  const nonce = crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(CSP_NONCE_HEADER, nonce);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set(
    "Content-Security-Policy",
    buildContentSecurityPolicy(nonce),
  );

  if (request.method === "GET" || request.method === "HEAD") {
    const markdownMirrorUrl = resolveMarkdownMirrorUrlForPathname(
      request.nextUrl.pathname,
    );
    if (markdownMirrorUrl) {
      response.headers.append(
        "Link",
        `<${markdownMirrorUrl}>; rel="alternate"; type="text/markdown"`,
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    {
      // Keep .txt (e.g. /llms.txt, /robots.txt) and .xml (e.g. /sitemap.xml)
      // plus /md/* eligible so AI/search crawler hits are reported to PVUV.
      source:
        "/((?!api|_next/static|_next/image|.*\\.(?:avif|css|gif|ico|jpg|jpeg|js|json|map|png|svg|webmanifest|webp|woff|woff2)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
