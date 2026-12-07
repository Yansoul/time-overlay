// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { redactSecrets } from "@/lib/analytics/redact-secrets";

// Same shape as a real license; not a real one.
const LICENSE = `v1.${"A".repeat(40)}.${"b".repeat(43)}`;
const SESSION = `cs_live_${"c".repeat(40)}`;
const LINK_ID = "0123456789abcdef0123456789abcdef";
const END_TEXT = "SECRETENDTEXT";
const LIVE_PATH = `/live?v=1&mode=countdown&duration=60&end=message&message=${END_TEXT}&license=${LICENSE}&lid=${LINK_ID}`;

describe("redactSecrets", () => {
  it.each([
    [`https://timeoverlay.co${LIVE_PATH}`, "https://timeoverlay.co/live"],
    [
      `at draw (https://timeoverlay.co${LIVE_PATH}:1:20)`,
      "at draw (https://timeoverlay.co/live",
    ],
    [
      `https://timeoverlay.co/pro/success?session_id=${SESSION}&return=%2F`,
      "https://timeoverlay.co/pro/success?session_id=redacted&return=%2F",
    ],
    [`https://x.test/?next=%2Flive%3Flicense%3D${LICENSE}%26lid%3D1`, undefined],
    [`invalid token ${LICENSE}`, "invalid token redacted"],
    ["https://x.test/?license=old-style", "https://x.test/?license=redacted"],
  ])("cleans %s", (input, expected) => {
    const result = redactSecrets(input);
    expect(result).not.toContain(LICENSE);
    expect(result).not.toContain(SESSION);
    if (expected !== undefined) {
      expect(result).toBe(expected);
    }
  });

  it.each([
    "https://timeoverlay.co/zh-hans?utm_source=x&gclid=1",
    "https://www.google.com/",
    "https://timeoverlay.co/guides/live-countdown?ref=a",
    LINK_ID,
    "1.381.0",
  ])("leaves %s alone", (input) => {
    expect(redactSecrets(input)).toBe(input);
  });
});
