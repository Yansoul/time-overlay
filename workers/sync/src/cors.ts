const PRODUCTION_ALLOWED_ORIGINS = new Set([
  "https://timeoverlay.co",
  "https://www.timeoverlay.co",
]);

const DEV_ORIGIN_PATTERN = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/;

export function isAllowedOrigin(
  origin: string | null,
  allowDevOrigins: boolean,
): boolean {
  if (!origin) {
    return false;
  }
  if (PRODUCTION_ALLOWED_ORIGINS.has(origin)) {
    return true;
  }
  if (allowDevOrigins && DEV_ORIGIN_PATTERN.test(origin)) {
    return true;
  }
  return false;
}

export function buildCorsHeaders(
  origin: string | null,
  allowDevOrigins: boolean,
): Headers {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  });
  if (origin && isAllowedOrigin(origin, allowDevOrigins)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type",
    );
    headers.set("Access-Control-Max-Age", "86400");
  }
  return headers;
}

export function jsonResponse(
  body: unknown,
  status: number,
  origin: string | null,
  allowDevOrigins: boolean,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = buildCorsHeaders(origin, allowDevOrigins);
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }
  return new Response(JSON.stringify(body), { status, headers });
}
