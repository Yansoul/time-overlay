import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest, type NextFetchEvent } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";

import { config, proxy } from "@/proxy";

describe("request proxy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("preserves the permanent 410 response for retired style pages", () => {
    const response = proxy(
      new NextRequest("https://timeoverlay.co/zh-hans/styles/neon"),
    );

    expect(response.status).toBe(410);
    expect(response.headers.get("content-type")).toContain("text/plain");
  });

  it("adds a fresh strict CSP to rendered pages", () => {
    const first = proxy(new NextRequest("https://timeoverlay.co/"));
    const second = proxy(new NextRequest("https://timeoverlay.co/guides"));
    const firstCsp = first.headers.get("Content-Security-Policy");
    const secondCsp = second.headers.get("Content-Security-Policy");

    expect(first.status).toBe(200);
    expect(firstCsp).toContain("'strict-dynamic'");
    expect(firstCsp).toMatch(/'nonce-[A-Za-z0-9-]+'/);
    expect(secondCsp).toMatch(/'nonce-[A-Za-z0-9-]+'/);
    expect(secondCsp).not.toBe(firstCsp);
  });

  it("moves the checkout session out of the URL before the page loads", () => {
    const response = proxy(
      new NextRequest(
        "https://timeoverlay.co/pro/success?session_id=cs_test_unit&return=%2Fzh-hans",
      ),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://timeoverlay.co/pro/success?return=%2Fzh-hans",
    );
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("to_checkout_session=cs_test_unit");
    expect(cookie).toMatch(/Path=\/api\/pro\/verify/i);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Secure/i);

    expect(
      proxy(new NextRequest("https://timeoverlay.co/pro/success?return=%2F")).status,
    ).toBe(200);
  });

  it("emits text/markdown Link alternate header only on routes with Markdown mirrors", () => {
    const home = proxy(new NextRequest("https://timeoverlay.co/"));
    expect(home.headers.get("Link")).toBe(
      '<https://timeoverlay.co/md/home>; rel="alternate"; type="text/markdown"',
    );

    const compare = proxy(
      new NextRequest("https://timeoverlay.co/compare/transparent-overlay-formats"),
    );
    expect(compare.headers.get("Link")).toBe(
      '<https://timeoverlay.co/md/compare/transparent-overlay-formats>; rel="alternate"; type="text/markdown"',
    );

    const zhGuide = proxy(
      new NextRequest("https://timeoverlay.co/zh-hans/guides/add-countdown-to-obs"),
    );
    expect(zhGuide.headers.get("Link")).toBe(
      '<https://timeoverlay.co/zh-hans/md/guides/add-countdown-to-obs>; rel="alternate"; type="text/markdown"',
    );

    // Non-mirrored pages and isolated utility routes do not emit Link headers.
    expect(
      proxy(new NextRequest("https://timeoverlay.co/popup-timer")).headers.get("Link"),
    ).toBeNull();
    expect(
      proxy(new NextRequest("https://timeoverlay.co/sync/control/abc")).headers.get("Link"),
    ).toBeNull();
    expect(
      proxy(new NextRequest("https://timeoverlay.co/popup-timer/window")).headers.get("Link"),
    ).toBeNull();
  });

  it("reports whitelisted AI crawlers via event.waitUntil in production and stays silent on non-prod, /sync/*, and /popup-timer/window", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("PVUV_SITE", "GeFEMJ3Y");
    vi.stubEnv("PVUV_INGEST_TOKEN", "pvuv_test_token");
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ accepted: 1 }), { status: 200 }));
    const waitUntil = vi.fn();
    const event = { waitUntil } as unknown as NextFetchEvent;

    const okResponse = proxy(
      new NextRequest("https://timeoverlay.co/llms.txt", {
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
          "x-real-ip": "20.171.1.2",
        },
      }),
      event,
    );
    expect(okResponse.status).toBe(200);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await waitUntil.mock.calls[0][0];
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.pvuv.ai/v1/sites/GeFEMJ3Y/crawler_hits",
    );

    // Protected utility routes (any casing) must never report crawler hits.
    waitUntil.mockClear();
    fetchMock.mockClear();
    for (const silentUrl of [
      "https://timeoverlay.co/sync/control/secretRoom",
      "https://timeoverlay.co/Sync/control/secret-room",
      "https://timeoverlay.co/sync/display/secretRoom?mode=transparent",
      "https://timeoverlay.co/popup-timer/window",
      "https://timeoverlay.co/Popup-Timer/Window",
    ]) {
      const response = proxy(
        new NextRequest(silentUrl, {
          headers: {
            "user-agent": "GPTBot/1.0",
            "x-real-ip": "20.171.1.2",
          },
        }),
        event,
      );
      expect(response.status).toBe(200);
    }
    expect(waitUntil).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();

    // Non-production preview deployments must stay silent even with credentials set.
    vi.stubEnv("VERCEL_ENV", "preview");
    const previewResponse = proxy(
      new NextRequest("https://timeoverlay.co/llms.txt", {
        headers: {
          "user-agent": "ChatGPT-User/1.0",
          "x-real-ip": "20.171.1.2",
        },
      }),
      event,
    );
    expect(previewResponse.status).toBe(200);
    expect(waitUntil).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("matches /llms.txt, /md/*, /robots.txt, /sitemap.xml, and pages while excluding static assets and /api/*", () => {
    for (const url of [
      "/",
      "/llms.txt",
      "/zh-hans/llms.txt",
      "/robots.txt",
      "/sitemap.xml",
      "/md/home",
      "/zh-hans/md/home",
      "/md/guides/add-countdown-to-obs",
      "/guides/add-countdown-to-obs",
      "/sync/control/room1",
      "/popup-timer/window",
    ]) {
      expect(
        unstable_doesMiddlewareMatch({ config, url }),
        `expected proxy matcher to include ${url}`,
      ).toBe(true);
    }

    for (const url of [
      "/api/pro/quote",
      "/_next/static/chunks/app.js",
      "/_next/image?url=%2Fog.png",
      "/favicon.ico",
      "/og.png",
      "/icon.svg",
      "/fonts/geist-latin.woff2",
    ]) {
      expect(
        unstable_doesMiddlewareMatch({ config, url }),
        `expected proxy matcher to exclude ${url}`,
      ).toBe(false);
    }
  });
});
