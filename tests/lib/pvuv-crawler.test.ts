import { describe, expect, it, vi } from "vitest";

import {
  extractCrawlerClientIp,
  isCrawlerTrackablePath,
  isKnownCrawlerUserAgent,
  reportPvuvCrawlerHit,
  type CrawlerHitRequestLike,
} from "@/lib/analytics/pvuv-crawler";

function makeRequest({
  pathname = "/",
  method = "GET",
  ua = "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
  headers = {},
}: {
  pathname?: string;
  method?: string;
  ua?: string;
  headers?: Record<string, string>;
} = {}): CrawlerHitRequestLike {
  const merged = new Headers(headers);
  if (ua) {
    merged.set("user-agent", ua);
  }
  return {
    method,
    headers: merged,
    nextUrl: { pathname },
  };
}

const VALID_ENV = {
  NODE_ENV: "production",
  VERCEL_ENV: "production",
  PVUV_SITE: "GeFEMJ3Y",
  PVUV_INGEST_TOKEN: "pvuv_ingest_secret_unit",
};

describe("pvuv server-side AI crawler reporting", () => {
  it.each([
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
    "OAI-SearchBot/1.0; +https://openai.com/searchbot",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1",
    "Perplexity-User/1.0",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0",
    "Claude-User/1.0",
    "Claude-SearchBot/1.0",
    "ClaudeBot/1.0; +claudebot@anthropic.com",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Applebot/0.1",
    "DuckDuckBot/1.0",
    "DuckAssistBot/1.0",
    "Mozilla/5.0 (compatible; YandexBot/3.0)",
    "meta-externalagent/1.1",
    "Bytespider",
  ])("triggers for whitelisted crawler UA: %s", async (ua) => {
    expect(isKnownCrawlerUserAgent(ua)).toBe(true);

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ accepted: 1 }), { status: 200 }),
    );
    const promise = reportPvuvCrawlerHit(
      makeRequest({
        pathname: "/guides/add-countdown-to-obs",
        ua,
        headers: { "x-real-ip": "20.171.1.2" },
      }),
      { env: VALID_ENV, fetchImpl: fetchMock, now: () => 1761465600000 },
    );

    expect(promise).not.toBeNull();
    await promise;

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.pvuv.ai/v1/sites/GeFEMJ3Y/crawler_hits");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      Authorization: "Bearer pvuv_ingest_secret_unit",
      "Content-Type": "application/json",
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toEqual({
      hits: [
        {
          ua,
          path: "/guides/add-countdown-to-obs",
          ip: "20.171.1.2",
          ts: 1761465600000,
        },
      ],
    });
  });

  it("supports HEAD requests and tracks /llms.txt, /md/*, .html, .xml, and .md paths", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}"));
    for (const pathname of [
      "/",
      "/llms.txt",
      "/zh-hans/llms.txt",
      "/robots.txt",
      "/sitemap.xml",
      "/md/home",
      "/md/guides/add-countdown-to-obs",
      "/example.html",
      "/example.md",
    ]) {
      expect(isCrawlerTrackablePath(pathname), pathname).toBe(true);
      const result = reportPvuvCrawlerHit(
        makeRequest({ pathname, method: "HEAD" }),
        { env: VALID_ENV, fetchImpl: fetchMock },
      );
      expect(result).not.toBeNull();
      await result;
    }
    expect(fetchMock).toHaveBeenCalledTimes(9);
  });

  it("falls back from x-real-ip to the first x-forwarded-for address", () => {
    expect(
      extractCrawlerClientIp(
        new Headers({
          "x-real-ip": " 198.51.100.10 ",
          "x-forwarded-for": "203.0.113.5, 10.0.0.1",
        }),
      ),
    ).toBe("198.51.100.10");

    expect(
      extractCrawlerClientIp(
        new Headers({
          "x-forwarded-for": " 203.0.113.5 , 10.0.0.1 ",
        }),
      ),
    ).toBe("203.0.113.5");

    expect(extractCrawlerClientIp(new Headers())).toBeUndefined();
  });

  it("does not trigger for non-crawler user agents or non-GET/HEAD methods", () => {
    const fetchMock = vi.fn<typeof fetch>();

    for (const ua of [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
      "curl/8.7.1",
      "",
    ]) {
      expect(
        reportPvuvCrawlerHit(makeRequest({ ua }), {
          env: VALID_ENV,
          fetchImpl: fetchMock,
        }),
      ).toBeNull();
    }

    for (const method of ["POST", "PUT", "DELETE", "OPTIONS"]) {
      expect(
        reportPvuvCrawlerHit(makeRequest({ method }), {
          env: VALID_ENV,
          fetchImpl: fetchMock,
        }),
      ).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not trigger for static assets, /api/*, or /_* paths", () => {
    const fetchMock = vi.fn<typeof fetch>();

    for (const pathname of [
      "/api/pro/quote",
      "/api",
      "/_next/static/chunks/main.js",
      "/_vercel/insights/script.js",
      "/og.png",
      "/favicon.ico",
      "/icon.svg",
      "/styles/app.css",
      "/bundle.js",
      "/manifest.json",
      "/fonts/geist-latin.woff2",
      "/photo.webp",
    ]) {
      expect(isCrawlerTrackablePath(pathname), pathname).toBe(false);
      expect(
        reportPvuvCrawlerHit(makeRequest({ pathname }), {
          env: VALID_ENV,
          fetchImpl: fetchMock,
        }),
      ).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("remains strictly silent on /sync/* and /popup-timer/window routes regardless of casing", () => {
    const fetchMock = vi.fn<typeof fetch>();

    for (const pathname of [
      "/sync",
      "/sync/control/room123",
      "/sync/display/room123",
      "/Sync/control/secret-room",
      "/SYNC/display/secret-room",
      "/popup-timer/window",
      "/popup-timer/window/nested",
      "/Popup-Timer/Window",
    ]) {
      expect(isCrawlerTrackablePath(pathname), pathname).toBe(false);
      expect(
        reportPvuvCrawlerHit(makeRequest({ pathname }), {
          env: VALID_ENV,
          fetchImpl: fetchMock,
        }),
      ).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("only reports in production (VERCEL_ENV=production and NODE_ENV=production)", () => {
    const fetchMock = vi.fn<typeof fetch>();

    for (const env of [
      {
        NODE_ENV: "development",
        VERCEL_ENV: "production",
        PVUV_SITE: "GeFEMJ3Y",
        PVUV_INGEST_TOKEN: "secret",
      },
      {
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        PVUV_SITE: "GeFEMJ3Y",
        PVUV_INGEST_TOKEN: "secret",
      },
      {
        NODE_ENV: "production",
        PVUV_SITE: "GeFEMJ3Y",
        PVUV_INGEST_TOKEN: "secret",
      },
      {
        NODE_ENV: "test",
        VERCEL_ENV: "development",
        PVUV_SITE: "GeFEMJ3Y",
        PVUV_INGEST_TOKEN: "secret",
      },
    ]) {
      expect(
        reportPvuvCrawlerHit(makeRequest(), { env, fetchImpl: fetchMock }),
      ).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("safely skips when PVUV_SITE or PVUV_INGEST_TOKEN is missing or blank", () => {
    const fetchMock = vi.fn<typeof fetch>();

    for (const env of [
      { NODE_ENV: "production", VERCEL_ENV: "production" },
      { NODE_ENV: "production", VERCEL_ENV: "production", PVUV_SITE: "GeFEMJ3Y" },
      { NODE_ENV: "production", VERCEL_ENV: "production", PVUV_INGEST_TOKEN: "secret" },
      {
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        PVUV_SITE: "   ",
        PVUV_INGEST_TOKEN: "secret",
      },
      {
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        PVUV_SITE: "GeFEMJ3Y",
        PVUV_INGEST_TOKEN: "  ",
      },
    ]) {
      expect(
        reportPvuvCrawlerHit(makeRequest(), { env, fetchImpl: fetchMock }),
      ).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("swallows network errors, timeouts, and synchronous fetch throws without rejecting", async () => {
    const timeoutError = new DOMException("The operation timed out", "TimeoutError");
    const rejectingFetch = vi.fn<typeof fetch>().mockRejectedValue(timeoutError);
    const p1 = reportPvuvCrawlerHit(makeRequest(), {
      env: VALID_ENV,
      fetchImpl: rejectingFetch,
    });
    await expect(p1).resolves.toBeUndefined();

    const networkFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error("ECONNRESET"));
    const p2 = reportPvuvCrawlerHit(makeRequest(), {
      env: VALID_ENV,
      fetchImpl: networkFetch,
    });
    await expect(p2).resolves.toBeUndefined();

    const throwingFetch = vi.fn<typeof fetch>(() => {
      throw new Error("sync failure");
    });
    expect(
      reportPvuvCrawlerHit(makeRequest(), {
        env: VALID_ENV,
        fetchImpl: throwingFetch,
      }),
    ).toBeNull();
  });
});
