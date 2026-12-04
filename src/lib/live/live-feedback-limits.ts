import { createRateLimit } from "@/lib/rate-limit";

/** One person sends two requests; the rest is room for shared addresses. */
export const perAddressLimit = createRateLimit({ limit: 10, windowMs: 10 * 60_000 });

/**
 * spongy-nps allows 60 calls a minute per IP, and all our traffic may leave from
 * one. Each submission makes two calls, so 20 stays clearly below that.
 */
export const overallLimit = createRateLimit({ limit: 20, windowMs: 60_000 });
