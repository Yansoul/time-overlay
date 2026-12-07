import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { beforeEach, afterEach, describe, it, vi } from "vitest";

import { POST } from "@/app/api/waitlist/route";
import {
  buildPresenterTopicPath,
  getPresenterTopic,
  PRESENTER_TOPIC_SLUGS,
} from "@/content/presenter-topics";
import enRootPageContent from "@/content/root/en";
import { PresenterTimerPage } from "@/components/site/presenter-timer-page";
import { PresenterTopicPage } from "@/components/site/presenter-topic-page";
import { presenterTimerContent } from "@/content/presenter-timer";
import {
  FEISHU_WAITLIST_DEFAULTS,
  resetFeishuTokenCache,
} from "@/lib/feishu-bitable";
import { buildSitemapEntries } from "@/lib/site";
import { parseWaitlistSubmission, WAITLIST_SOURCES } from "@/lib/waitlist";

const validBody = {
  email: "  Speaker@Example.com ",
  platform: "mac",
  useCase: "webinar-speaker",
  price: "19",
  company: "",
};

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://timeoverlay.co/api/waitlist", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("parseWaitlistSubmission", () => {
  it("normalizes the email and keeps the survey answers", () => {
    const result = parseWaitlistSubmission(validBody);
    assert.equal(result.kind, "valid");
    if (result.kind !== "valid" || result.value.list !== "presenter-timer") return;
    assert.equal(result.value.email, "speaker@example.com");
    assert.equal(result.value.platform, "mac");
    assert.equal(result.value.useCase, "webinar-speaker");
    assert.equal(result.value.price, "19");
  });

  it("rejects malformed emails and unknown options", () => {
    assert.deepEqual(parseWaitlistSubmission({ ...validBody, email: "nope" }), { kind: "invalid", field: "email" });
    assert.deepEqual(parseWaitlistSubmission({ ...validBody, platform: "linux" }), { kind: "invalid", field: "platform" });
    assert.deepEqual(parseWaitlistSubmission({ ...validBody, useCase: "x" }), { kind: "invalid", field: "useCase" });
    assert.deepEqual(parseWaitlistSubmission({ ...validBody, price: "5" }), { kind: "invalid", field: "price" });
    assert.deepEqual(parseWaitlistSubmission(null), { kind: "invalid", field: "body" });
  });

  it("keeps a known landing-page source and falls back for unknown ones", () => {
    const sourceOf = (body: unknown) => {
      const result = parseWaitlistSubmission(body);
      if (result.kind !== "valid" || result.value.list !== "presenter-timer") {
        throw new Error("expected a presenter-timer submission");
      }
      return result.value.source;
    };

    assert.equal(sourceOf({ ...validBody, source: "microsoft-teams" }), "microsoft-teams");
    assert.equal(sourceOf({ ...validBody, source: "evil<script>" }), "presenter-timer");
    assert.equal(sourceOf(validBody), "presenter-timer");
  });

  it("flags a filled honeypot as spam", () => {
    assert.deepEqual(parseWaitlistSubmission({ ...validBody, company: "Acme" }), { kind: "spam" });
  });

  it("accepts an email-only signup for the updates list", () => {
    const result = parseWaitlistSubmission({
      list: "time-overlay-updates",
      placement: "export_complete",
      email: "  Reader@Example.com ",
    });

    assert.equal(result.kind, "valid");
    if (result.kind !== "valid" || result.value.list !== "time-overlay-updates") return;
    assert.equal(result.value.email, "reader@example.com");
    assert.equal(result.value.placement, "export_complete");
  });

  it("defaults the updates placement and keeps the presenter form mandatory", () => {
    const updates = parseWaitlistSubmission({
      list: "time-overlay-updates",
      email: "reader@example.com",
    });
    assert.equal(
      updates.kind === "valid" && updates.value.list === "time-overlay-updates"
        ? updates.value.placement
        : null,
      "export_complete",
    );

    // Missing survey answers still fail without the updates list flag.
    assert.deepEqual(
      parseWaitlistSubmission({ email: "reader@example.com" }),
      { kind: "invalid", field: "platform" },
    );
  });

  it("applies the honeypot and email checks to the updates list too", () => {
    assert.deepEqual(
      parseWaitlistSubmission({ list: "time-overlay-updates", email: "bad" }),
      { kind: "invalid", field: "email" },
    );
    assert.deepEqual(
      parseWaitlistSubmission({ list: "time-overlay-updates", email: "a@b.co", company: "bot" }),
      { kind: "spam" },
    );
  });
});

describe("POST /api/waitlist", () => {
  beforeEach(() => {
    resetFeishuTokenCache();
    vi.stubEnv("FEISHU_APP_ID", "cli_test_app");
    vi.stubEnv("FEISHU_APP_SECRET", "test_secret");
  });

  afterEach(() => {
    resetFeishuTokenCache();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function mockFeishuSuccess() {
    return vi.fn().mockImplementation((url: string) => {
      if (url.endsWith("/tenant_access_token/internal")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ code: 0, tenant_access_token: "t-token-1", expire: 7200 }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify({ code: 0, data: { record: { record_id: "rec_1" } } }), {
          status: 200,
        }),
      );
    });
  }

  it("writes a valid presenter signup to Feishu Bitable", async () => {
    const fetchMock = mockFeishuSuccess();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(validBody, { "x-vercel-ip-country": "de" }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });

    assert.equal(fetchMock.mock.calls.length, 2);
    const [tokenUrl, tokenInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    assert.equal(
      tokenUrl,
      `${FEISHU_WAITLIST_DEFAULTS.apiBase}/open-apis/auth/v3/tenant_access_token/internal`,
    );
    assert.deepEqual(JSON.parse(String(tokenInit.body)), {
      app_id: "cli_test_app",
      app_secret: "test_secret",
    });

    const [recordUrl, recordInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    assert.equal(
      recordUrl,
      `${FEISHU_WAITLIST_DEFAULTS.apiBase}/open-apis/bitable/v1/apps/${FEISHU_WAITLIST_DEFAULTS.appToken}/tables/${FEISHU_WAITLIST_DEFAULTS.tableId}/records`,
    );
    const headers = recordInit.headers as Record<string, string>;
    assert.equal(headers.authorization, "Bearer t-token-1");
    const body = JSON.parse(String(recordInit.body));
    assert.equal(body.fields.Email, "speaker@example.com");
    assert.equal(body.fields.List, "presenter-timer");
    assert.equal(body.fields.Platform, "mac");
    assert.equal(body.fields["Use Case"], "webinar-speaker");
    assert.equal(body.fields.Price, "19");
    assert.equal(body.fields.Source, "presenter-timer");
    assert.equal(body.fields.Country, "DE");
    assert.equal(typeof body.fields["Joined At"], "number");
  });

  it("writes an updates signup without presenter survey fields and reuses cached token", async () => {
    const fetchMock = mockFeishuSuccess();
    vi.stubGlobal("fetch", fetchMock);

    const first = await POST(
      makeRequest({
        list: "time-overlay-updates",
        placement: "export_complete",
        email: "reader@example.com",
      }),
    );
    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), { ok: true });

    const [, recordInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    const body = JSON.parse(String(recordInit.body));
    assert.equal(body.fields.Email, "reader@example.com");
    assert.equal(body.fields.List, "time-overlay-updates");
    assert.equal(body.fields.Source, "export_complete");
    assert.equal(body.fields.Platform, undefined);
    assert.equal(body.fields["Use Case"], undefined);
    assert.equal(body.fields.Price, undefined);
    assert.equal(body.fields.Country, undefined);
    assert.equal(typeof body.fields["Joined At"], "number");

    // Second submission reuses cached tenant_access_token (only 1 extra fetch).
    const second = await POST(
      makeRequest({
        list: "time-overlay-updates",
        email: "second@example.com",
      }),
    );
    assert.equal(second.status, 200);
    assert.equal(fetchMock.mock.calls.length, 3);
  });

  it("returns 400 with the failing field and does not call Feishu", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest({ ...validBody, email: "bad" }));
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_field", field: "email" });
    assert.equal(fetchMock.mock.calls.length, 0);
  });

  it("pretends success for honeypot submissions without storing them", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest({ ...validBody, company: "bot" }));
    assert.equal(response.status, 200);
    assert.equal(fetchMock.mock.calls.length, 0);
  });

  it("rejects cross-site and oversized requests", async () => {
    vi.stubGlobal("fetch", vi.fn());
    const crossSite = await POST(makeRequest(validBody, { "sec-fetch-site": "cross-site" }));
    assert.equal(crossSite.status, 403);

    const oversized = await POST(makeRequest(JSON.stringify({ ...validBody, pad: "x".repeat(4_000) })));
    assert.equal(oversized.status, 413);

    const malformed = await POST(makeRequest("{not json"));
    assert.equal(malformed.status, 400);
  });

  it("reports 502 when Feishu credentials are missing or Feishu fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("FEISHU_APP_SECRET", "");
    const missingConfig = await POST(makeRequest(validBody));
    assert.equal(missingConfig.status, 502);

    vi.stubEnv("FEISHU_APP_SECRET", "test_secret");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 503 })));
    const upstreamError = await POST(makeRequest(validBody));
    assert.equal(upstreamError.status, 502);
  });
});

describe("presenter timer route", () => {
  it("is listed once in the sitemap without hreflang alternates", () => {
    const entries = buildSitemapEntries().filter((entry) => entry.url.endsWith("/presenter-timer"));
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.url, "https://timeoverlay.co/presenter-timer");
    assert.equal(entries[0]?.alternates, undefined);
  });

  it("keeps the language picker on English instead of a missing locale page", () => {
    const markup = renderToStaticMarkup(
      React.createElement(PresenterTimerPage, {
        chrome: enRootPageContent,
        content: presenterTimerContent,
      }),
    );

    assert.equal(markup.includes("/zh-hans/presenter-timer"), false);
    assert.match(markup, /href="\/zh-hans"/);
  });
});

describe("presenter timer topic pages", () => {
  it("are each listed once in the sitemap under /presenter-timer", () => {
    for (const slug of PRESENTER_TOPIC_SLUGS) {
      const url = `https://timeoverlay.co${buildPresenterTopicPath(slug)}`;
      const entries = buildSitemapEntries().filter((entry) => entry.url === url);
      assert.equal(entries.length, 1, url);
      assert.equal(entries[0]?.alternates, undefined);
      assert.equal(
        (entries[0]?.lastModified as Date).toISOString().slice(0, 10),
        getPresenterTopic(slug).reviewedAt,
      );
    }
  });

  it("are all accepted as waitlist sources", () => {
    for (const slug of PRESENTER_TOPIC_SLUGS) {
      assert.ok((WAITLIST_SOURCES as readonly string[]).includes(slug), slug);
    }
  });

  it("have search-sized metadata, cited sources and valid related links", () => {
    for (const slug of PRESENTER_TOPIC_SLUGS) {
      const topic = getPresenterTopic(slug);
      assert.equal(topic.slug, slug);
      // The layout appends " | Time Overlay" (15 chars); keep the total near 70.
      assert.ok(topic.metadata.title.length <= 55, `${slug} title ${topic.metadata.title.length}`);
      assert.ok(
        topic.metadata.description.length <= 160,
        `${slug} description ${topic.metadata.description.length}`,
      );
      assert.ok(topic.sources.length > 0, `${slug} sources`);
      assert.ok(topic.sources.every((source) => source.href.startsWith("https://")));
      assert.ok(topic.faqItems.length >= 3, `${slug} faq`);
      for (const related of topic.relatedSlugs) {
        assert.notEqual(related, slug);
        assert.ok((PRESENTER_TOPIC_SLUGS as readonly string[]).includes(related));
      }
    }
  });

  it("keeps topic language links on English too", () => {
    const markup = renderToStaticMarkup(
      React.createElement(PresenterTopicPage, {
        chrome: enRootPageContent,
        topic: getPresenterTopic("google-meet"),
      }),
    );

    assert.equal(markup.includes("zh-hans/presenter-timer"), false);
    assert.match(markup, /href="\/zh-hans"/);
  });
});
