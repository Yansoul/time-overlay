import { randomUUID } from "node:crypto";

import {
  LIVE_FEEDBACK_MAX_BODY_BYTES,
  LIVE_FEEDBACK_PATH,
  parseLiveFeedback,
} from "@/lib/live/live-feedback";
import { overallLimit, perAddressLimit } from "@/lib/live/live-feedback-limits";
import { spongyNpsConfig, submitToSpongyNps } from "@/lib/live/spongy-nps";
import { allowedOrigin, requestCountry } from "@/lib/pro/pricing-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Ties the two answers of one person together. Random, and sent only here.
const VISITOR_COOKIE = "to_feedback_id";
const VISITOR_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
const VISITOR_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function reply(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", ...headers },
  });
}

function readVisitorId(request: Request): string | null {
  const value = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${VISITOR_COOKIE}=`))
    ?.slice(VISITOR_COOKIE.length + 1);
  return value && VISITOR_ID.test(value) ? value : null;
}

/** Stops reading as soon as the body passes `limit`; null means too large. */
async function readBody(request: Request, limit: number): Promise<string | null> {
  if (!request.body) {
    return "";
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function clientAddress(request: Request): string {
  // Only Vercel's own header is trustworthy; elsewhere a client could set it.
  return (
    (process.env.VERCEL === "1" &&
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()) ||
    "unknown"
  );
}

export async function POST(request: Request): Promise<Response> {
  // Browsers always send Origin on a POST, so a missing one is a script.
  if (!request.headers.get("origin") || !allowedOrigin(request)) {
    return reply({ error: "invalid_origin" }, 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ error: "invalid_body" }, 415);
  }
  if (!perAddressLimit.take(clientAddress(request))) {
    return reply({ error: "rate_limited" }, 429, { "Retry-After": "600" });
  }
  if (Number(request.headers.get("content-length")) > LIVE_FEEDBACK_MAX_BODY_BYTES) {
    return reply({ error: "invalid_body" }, 413);
  }

  let body: unknown;
  try {
    // Content-Length can be missing or wrong, so the limit is enforced while reading.
    const raw = await readBody(request, LIVE_FEEDBACK_MAX_BODY_BYTES);
    if (raw === null) {
      return reply({ error: "invalid_body" }, 413);
    }
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "invalid_body" }, 400);
  }

  const parsed = parseLiveFeedback(body);
  // Bots get the same success response so the honeypot is not revealed.
  if (parsed.kind === "spam") {
    return reply({ ok: true });
  }
  if (parsed.kind === "invalid") {
    return reply({ error: "invalid_body" }, 400);
  }

  const config = spongyNpsConfig();
  if (!config) {
    return reply({ error: "not_configured" }, 503);
  }
  if (!overallLimit.take("all")) {
    console.error("[live-feedback]", { survey: parsed.value.kind, reason: "overall_limit" });
    return reply({ error: "rate_limited" }, 429, { "Retry-After": "60" });
  }

  const visitorId = readVisitorId(request) ?? randomUUID();
  // Set even when saving fails, so a later answer still carries the same id.
  const setCookie = [
    `${VISITOR_COOKIE}=${visitorId}`,
    `Path=${LIVE_FEEDBACK_PATH}`,
    `Max-Age=${VISITOR_COOKIE_MAX_AGE}`,
    "HttpOnly",
    "SameSite=Strict",
    ...(process.env.NODE_ENV === "production" ? ["Secure"] : []),
  ].join("; ");

  const result = await submitToSpongyNps(config, parsed.value, {
    userId: visitorId,
    country: requestCountry(request),
  });
  if (!result.ok) {
    // Never log the submission: it can hold free text and contact details.
    console.error("[live-feedback]", { survey: parsed.value.kind, reason: result.reason });
    return reply({ error: "unavailable" }, 502, { "Set-Cookie": setCookie });
  }
  return reply({ ok: true }, 200, { "Set-Cookie": setCookie });
}
