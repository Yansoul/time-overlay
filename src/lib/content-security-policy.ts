export const CSP_NONCE_HEADER = "x-nonce";

const validNoncePattern = /^[A-Za-z0-9+/_-]+={0,2}$/;

/**
 * Build the nonce-based strict CSP. Executable scripts require the per-request
 * nonce and pass trust on through `strict-dynamic`; `'unsafe-inline'` and
 * `https:` are only fallbacks for browsers without `strict-dynamic`.
 *
 * `img-src` and `connect-src` stay open to HTTPS because the analytics
 * providers (GA4, PostHog, PVUV, Clarity, Ahrefs) send to regional hosts that
 * change. Everything else is first-party: nothing on the site embeds frames or
 * loads third-party styles, fonts, media or workers, and Stripe Checkout is a
 * top-level navigation rather than a frame or form post.
 */
export function buildContentSecurityPolicy(nonce: string): string {
  const normalizedNonce = nonce.trim();

  if (!normalizedNonce || !validNoncePattern.test(normalizedNonce)) {
    throw new Error("A valid CSP nonce is required");
  }

  // React's development runtime needs eval; production code does not.
  const isDevelopment = process.env.NODE_ENV === "development";

  return [
    "default-src 'self'",
    [
      "script-src",
      `'nonce-${normalizedNonce}'`,
      "'unsafe-inline'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
      "'strict-dynamic'",
      "https:",
    ].join(" "),
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    [
      "connect-src",
      "'self'",
      "https:",
      "wss:",
      ...(isDevelopment
        ? ["http://127.0.0.1:*", "ws://127.0.0.1:*", "http://localhost:*", "ws://localhost:*"]
        : []),
    ].join(" "),
    "media-src 'self' data: blob:",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}
