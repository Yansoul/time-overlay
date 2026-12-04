import {
  createProStripeConfig,
  PRO_PRODUCT,
} from "@/lib/pro/config";
import { readCheckoutSessionCookie } from "@/lib/pro/checkout-session-cookie";
import { signProToken } from "@/lib/pro/token";
import { verifiedPricing } from "@/lib/pro/regional-pricing";
import { reportProPurchase } from "@/lib/analytics/pvuv-server";
import {
  rateLimited,
  requestSource,
  verifySourceLimit,
} from "@/lib/pro/request-limits";

function notConfigured(): Response {
  return Response.json({ error: "not_configured" }, { status: 503 });
}

export async function GET(request: Request): Promise<Response> {
  const config = createProStripeConfig();
  if (!config) {
    return notConfigured();
  }

  const sessionId =
    new URL(request.url).searchParams.get("session_id") ??
    readCheckoutSessionCookie(request);
  if (!sessionId) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!verifySourceLimit.take(requestSource(request))) {
    return rateLimited();
  }

  let session;
  try {
    session = await config.stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items"],
    });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  // Both checks are mandatory: only sessions created for this product and
  // actually paid may mint an unlock token (spec 5.2).
  if (session.metadata?.product !== PRO_PRODUCT) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  const lineItems = session.line_items?.data ?? [];
  const hasProPrice = lineItems.some(
    (item) => item.price?.id === config.priceId,
  );
  if (!hasProPrice) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  if (session.payment_status !== "paid") {
    return Response.json({ error: "unpaid" }, { status: 402 });
  }

  // Same dedup key as the webhook; analytics failure never blocks the license.
  await reportProPurchase(session);

  const token = signProToken(
    { sid: session.id, iat: Math.floor(Date.now() / 1000) },
    config.licenseSecret,
  );

  // Never return buyer details here: the session id can be read from any
  // license, and Pro live links carry the license. trigger and pricing are for
  // the success page's pro_purchase_verified event (spec 5.5).
  return Response.json({
    token,
    trigger: session.metadata.trigger,
    pricing: verifiedPricing(session.metadata, session.amount_total, session.currency),
  });
}
