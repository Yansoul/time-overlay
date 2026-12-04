/**
 * Stripe returns buyers to `/pro/success?session_id=…`, and that id is enough
 * to mint a license. `src/proxy.ts` moves it into this cookie and redirects to
 * the clean URL before any page script, ours or third-party, can read it.
 */
export const CHECKOUT_SESSION_COOKIE = "to_checkout_session";
export const CHECKOUT_SESSION_COOKIE_PATH = "/api/pro/verify";
export const CHECKOUT_SESSION_COOKIE_MAX_AGE = 60 * 60;

export function readCheckoutSessionCookie(request: Request): string | null {
  const match = request.headers
    .get("cookie")
    ?.match(new RegExp(`(?:^|;\\s*)${CHECKOUT_SESSION_COOKIE}=(\\w+)(?:;|$)`));
  return match?.[1] ?? null;
}
