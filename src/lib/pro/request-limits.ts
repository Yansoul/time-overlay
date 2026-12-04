import { createRateLimit } from "@/lib/rate-limit";

/**
 * In-memory limits for the routes that hand out Pro licenses. Each Vercel
 * instance counts on its own and forgets on restart, so this stops a simple
 * script from one address, not a distributed one. A hard quota needs a
 * platform rule (Vercel Firewall) in front of these routes.
 */
const WINDOW_MS = 10 * 60_000;

/** Room for a buyer trying several addresses, or a few buyers on one network. */
export const restoreSourceLimit = createRateLimit({ limit: 10, windowMs: WINDOW_MS });

/** Repeating one email gives the same answer, so five covers retries and devices. */
export const restoreEmailLimit = createRateLimit({ limit: 5, windowMs: WINDOW_MS });

/**
 * Session ids cannot be guessed, so this only caps the Stripe calls one address
 * can cause. It is high because every refresh of the success page counts.
 */
export const verifySourceLimit = createRateLimit({ limit: 60, windowMs: WINDOW_MS });

/** Vercel overwrites x-forwarded-for, so clients cannot choose it in production. */
export function requestSource(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function rateLimited(): Response {
  return Response.json(
    { error: "rate_limited" },
    {
      status: 429,
      headers: {
        "Cache-Control": "private, no-store",
        "Retry-After": String(WINDOW_MS / 1000),
      },
    },
  );
}
