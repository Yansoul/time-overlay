import { describe, expect, it } from "vitest";

import { isAllowedOrigin } from "../src/cors";
import {
  extractBearerToken,
  generateControlToken,
  generateRoomId,
  sha256Hex,
  timingSafeEqualHex,
} from "../src/crypto";
import { isValidRoomId } from "../src/protocol";
import { normalizeClientIpKey, TokenBucketLimiter } from "../src/rate-limit";

describe("crypto helpers", () => {
  it("generates unguessable URL-safe roomId and controlToken", () => {
    const roomId = generateRoomId();
    const token = generateControlToken();
    expect(isValidRoomId(roomId)).toBe(true);
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateRoomId()).not.toBe(roomId);
    expect(generateControlToken()).not.toBe(token);
  });

  it("hashes and compares control tokens in constant time", async () => {
    const token = generateControlToken();
    const hash = await sha256Hex(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(timingSafeEqualHex(hash, await sha256Hex(token))).toBe(true);
    expect(timingSafeEqualHex(hash, await sha256Hex(`${token}x`))).toBe(false);
    expect(extractBearerToken(`Bearer ${token}`)).toBe(token);
    expect(extractBearerToken("Basic abc")).toBeNull();
  });
});

describe("CORS and rate-limit helpers", () => {
  it("enforces strict CORS origin allowlist", () => {
    expect(isAllowedOrigin("https://timeoverlay.co", false)).toBe(true);
    expect(isAllowedOrigin("https://www.timeoverlay.co", false)).toBe(true);
    expect(isAllowedOrigin("https://evil.example", false)).toBe(false);
    expect(isAllowedOrigin("http://localhost:3100", false)).toBe(false);
    expect(isAllowedOrigin("http://localhost:3100", true)).toBe(true);
    expect(isAllowedOrigin("http://127.0.0.1:3100", true)).toBe(true);
    expect(isAllowedOrigin("https://evil.example", true)).toBe(false);
  });

  it("normalizes IPv4 exact and IPv6 to /64 prefix", () => {
    expect(normalizeClientIpKey("203.0.113.10")).toBe("v4:203.0.113.10");
    expect(normalizeClientIpKey("2001:db8:85a3:1::1")).toBe(
      "v6:2001:0db8:85a3:0001",
    );
    expect(normalizeClientIpKey("2001:db8:85a3:1:ffff:ffff:ffff:ffff")).toBe(
      "v6:2001:0db8:85a3:0001",
    );
    expect(normalizeClientIpKey(null)).toBe("unknown");
  });

  it("enforces per-room token bucket bursts and refills", () => {
    const bucket = new TokenBucketLimiter(2, 1, 1000);
    expect(bucket.take(1000)).toBe(true);
    expect(bucket.take(1000)).toBe(true);
    expect(bucket.take(1000)).toBe(false);
    expect(bucket.take(2000)).toBe(true);
  });
});
