import { afterEach, describe, expect, it, vi } from "vitest";

import { buildContentSecurityPolicy } from "@/lib/content-security-policy";

function parse(csp: string): Map<string, string> {
  return new Map(
    csp.split("; ").map((directive) => {
      const [name, ...sources] = directive.split(" ");
      return [name, sources.join(" ")];
    }),
  );
}

describe("content security policy", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps everything first-party except nonce-trusted scripts and analytics traffic", () => {
    vi.stubEnv("NODE_ENV", "production");

    expect(Object.fromEntries(parse(buildContentSecurityPolicy("test-nonce")))).toEqual({
      "default-src": "'self'",
      "script-src": "'nonce-test-nonce' 'unsafe-inline' 'strict-dynamic' https:",
      "script-src-attr": "'none'",
      "style-src": "'self' 'unsafe-inline'",
      "img-src": "'self' https: data: blob:",
      "font-src": "'self' data:",
      "connect-src": "'self' https: wss:",
      "media-src": "'self' data: blob:",
      "worker-src": "'self' blob:",
      "child-src": "'self' blob:",
      "frame-src": "'none'",
      "object-src": "'none'",
      "base-uri": "'none'",
      "form-action": "'self'",
      "frame-ancestors": "'none'",
      "manifest-src": "'self'",
      "upgrade-insecure-requests": "",
    });
  });

  it("allows eval only for the React development runtime", () => {
    vi.stubEnv("NODE_ENV", "development");

    expect(parse(buildContentSecurityPolicy("test-nonce")).get("script-src")).toContain(
      "'unsafe-eval'",
    );
  });

  it("rejects an empty or unsafe nonce", () => {
    expect(() => buildContentSecurityPolicy(" ")).toThrow();
    expect(() => buildContentSecurityPolicy("bad nonce;'self'")).toThrow();
  });
});
