import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, vi } from "vitest";

const stripeMocks = vi.hoisted(() => ({
  create: vi.fn(),
  retrieve: vi.fn(),
  list: vi.fn(),
}));

vi.mock("stripe", () => {
  class StripeMock {
    checkout = {
      sessions: {
        create: stripeMocks.create,
        retrieve: stripeMocks.retrieve,
        list: stripeMocks.list,
      },
    };
  }
  return { default: StripeMock };
});

import { POST } from "@/app/api/pro/restore/route";
import { restoreEmailLimit, restoreSourceLimit } from "@/lib/pro/request-limits";
import { verifyProToken } from "@/lib/pro/token";

function makeRequest(body: unknown, source = "192.0.2.1"): Request {
  return new Request("https://timeoverlay.co/api/pro/restore", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": source },
    body: JSON.stringify(body),
  });
}

describe("POST /api/pro/restore", () => {
  beforeEach(() => {
    process.env.STRIPE_SECRET_KEY = "unit-test-stripe-key";
    process.env.STRIPE_PRO_PRICE_ID = "price_pro_unit";
    process.env.PRO_LICENSE_SECRET = "unit-test-license-secret";
  });

  afterEach(() => {
    vi.useRealTimers();
    restoreSourceLimit.reset();
    restoreEmailLimit.reset();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("returns a token for a completed paid Pro purchase found by email", async () => {
    stripeMocks.list.mockResolvedValue({
      data: [
        {
          id: "cs_unit_restore",
          payment_status: "paid",
          metadata: { product: "time-overlay-pro" },
        },
      ],
    });

    const response = await POST(makeRequest({ email: "unit-buyer@example.com" }));

    assert.equal(response.status, 200);
    const payload = (await response.json()) as { token: string };
    const verified = verifyProToken(payload.token, "unit-test-license-secret");
    assert.equal(verified?.sid, "cs_unit_restore");
    assert.deepEqual(stripeMocks.list.mock.calls[0][0], {
      customer_details: { email: "unit-buyer@example.com" },
      status: "complete",
      limit: 100,
    });
  });

  it.each([900,720,540,360])("restores a paid %i-cent order without relying on the current pricing policy", async (amount) => {
    stripeMocks.list.mockResolvedValue({ data: [{
      id: "cs_regional_restore", payment_status: "paid", amount_total: amount,
      metadata: { product: "time-overlay-pro", pricing_policy: "old-policy" },
    }] });
    const response = await POST(makeRequest({ email: "unit-buyer@example.com" }));
    assert.equal(response.status, 200);
    assert.equal(verifyProToken((await response.json()).token, "unit-test-license-secret")?.sid, "cs_regional_restore");
  });

  it("returns 404 not_found when no completed purchase matches the email", async () => {
    stripeMocks.list.mockResolvedValue({ data: [] });

    const response = await POST(makeRequest({ email: "nobody@example.com" }));

    assert.equal(response.status, 404);
    const payload = (await response.json()) as { error: string };
    assert.deepEqual(payload, { error: "not_found" });
  });

  it("ignores sessions that are unpaid or for a different product", async () => {
    stripeMocks.list.mockResolvedValue({
      data: [
        {
          id: "cs_unpaid",
          payment_status: "unpaid",
          metadata: { product: "time-overlay-pro" },
        },
        {
          id: "cs_other_product",
          payment_status: "paid",
          metadata: { product: "creator-pack" },
        },
      ],
    });

    const response = await POST(makeRequest({ email: "unit-buyer@example.com" }));

    assert.equal(response.status, 404);
  });

  it("returns 400 for a missing or malformed email", async () => {
    for (const body of [{}, { email: "" }, { email: "not-an-email" }, { email: 42 }]) {
      const response = await POST(makeRequest(body));
      assert.equal(response.status, 400);
    }
    assert.equal(stripeMocks.list.mock.calls.length, 0);
  });

  it("limits one source across emails, leaves others alone, and recovers", async () => {
    vi.useFakeTimers({ now: 1_800_000_000_000 });
    stripeMocks.list.mockResolvedValue({ data: [] });
    for (let i = 0; i < 10; i += 1) {
      assert.equal((await POST(makeRequest({ email: `guess${i}@example.com` }))).status, 404);
    }

    const blocked = await POST(makeRequest({ email: "guess10@example.com" }));
    assert.equal(blocked.status, 429);
    assert.deepEqual(await blocked.json(), { error: "rate_limited" });
    assert.equal(blocked.headers.get("retry-after"), "600");
    assert.equal(stripeMocks.list.mock.calls.length, 10);
    assert.equal(
      (await POST(makeRequest({ email: "guess10@example.com" }, "192.0.2.2"))).status,
      404,
    );

    vi.advanceTimersByTime(10 * 60_000);
    assert.equal((await POST(makeRequest({ email: "guess10@example.com" }))).status, 404);
  });

  it("limits one email across sources, ignoring case and spaces", async () => {
    stripeMocks.list.mockResolvedValue({ data: [] });
    for (let i = 0; i < 5; i += 1) {
      const email = i % 2 ? " Buyer@Example.com " : "buyer@example.com";
      assert.equal((await POST(makeRequest({ email }, `192.0.2.${i}`))).status, 404);
    }
    assert.equal(
      (await POST(makeRequest({ email: "BUYER@example.com" }, "192.0.2.99"))).status,
      429,
    );
  });

  it("still restores after a few typos, and malformed input is not counted", async () => {
    stripeMocks.list.mockResolvedValue({ data: [] });
    for (let i = 0; i < 20; i += 1) {
      assert.equal((await POST(makeRequest({ email: "no-at-sign" }))).status, 400);
    }
    for (let i = 0; i < 4; i += 1) {
      assert.equal((await POST(makeRequest({ email: `typo${i}@example.com` }))).status, 404);
    }
    stripeMocks.list.mockResolvedValue({
      data: [{ id: "cs_unit", payment_status: "paid", metadata: { product: "time-overlay-pro" } }],
    });
    assert.equal((await POST(makeRequest({ email: "unit-buyer@example.com" }))).status, 200);
  });

  it("rejects an over-long email before counting it or calling Stripe", async () => {
    const tooLong = "a".repeat(243) + "@example.com";
    assert.equal(tooLong.length, 255);
    for (let i = 0; i < 20; i += 1) {
      assert.equal((await POST(makeRequest({ email: tooLong }))).status, 400);
    }
    assert.equal(stripeMocks.list.mock.calls.length, 0);

    stripeMocks.list.mockResolvedValue({ data: [] });
    const longest = "a".repeat(242) + "@example.com";
    assert.equal((await POST(makeRequest({ email: longest }))).status, 404);
  });

  it("returns 503 not_configured when a required env var is missing", async () => {
    vi.stubEnv("PRO_LICENSE_SECRET", "");

    const response = await POST(makeRequest({ email: "unit-buyer@example.com" }));

    assert.equal(response.status, 503);
    assert.equal(stripeMocks.list.mock.calls.length, 0);
  });

  it("returns 502 when Stripe listing fails", async () => {
    stripeMocks.list.mockRejectedValue(new Error("stripe unavailable"));

    const response = await POST(makeRequest({ email: "unit-buyer@example.com" }));

    assert.equal(response.status, 502);
  });
});
