import {
  appendFeishuBitableRecord,
  readFeishuWaitlistConfig,
} from "@/lib/feishu-bitable";
import { allowedOrigin } from "@/lib/pro/pricing-server";
import {
  buildWaitlistFeishuFields,
  parseWaitlistSubmission,
  WAITLIST_MAX_BODY_BYTES,
} from "@/lib/waitlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function waitlistResponse(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) return waitlistResponse({ error: "invalid_origin" }, 403);

  const raw = await request.text();
  if (raw.length > WAITLIST_MAX_BODY_BYTES) return waitlistResponse({ error: "invalid_body" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return waitlistResponse({ error: "invalid_body" }, 400);
  }

  const parsed = parseWaitlistSubmission(body);
  // Bots get the same success response so the honeypot is not revealed.
  if (parsed.kind === "spam") return waitlistResponse({ ok: true });
  if (parsed.kind === "invalid") return waitlistResponse({ error: "invalid_field", field: parsed.field }, 400);

  const config = readFeishuWaitlistConfig();
  if (!config) {
    console.error("[waitlist] feishu config missing");
    return waitlistResponse({ error: "unavailable" }, 502);
  }

  const fields = buildWaitlistFeishuFields(parsed.value, {
    country: request.headers.get("x-vercel-ip-country"),
    joinedAtMs: Date.now(),
  });

  try {
    await appendFeishuBitableRecord(fields, config);
  } catch (error) {
    console.error("[waitlist] feishu capture failed", error instanceof Error ? error.message : error);
    return waitlistResponse({ error: "unavailable" }, 502);
  }

  return waitlistResponse({ ok: true });
}
