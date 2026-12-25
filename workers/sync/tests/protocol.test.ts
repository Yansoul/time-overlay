import { describe, expect, it } from "vitest";

import {
  computeRemainingMs,
  parseCreateRoomPayload,
  parseRoomCommandPayload,
  sanitizeStageMessage,
} from "../src/protocol";

describe("sanitizeStageMessage", () => {
  it("strips control chars, collapses whitespace, and preserves plain text", () => {
    expect(sanitizeStageMessage("  Wrap\u0000 up\n\tnow!  ")).toBe("Wrap up now!");
    expect(sanitizeStageMessage("<script>alert(1)</script>")).toBe(
      "<script>alert(1)</script>",
    );
  });

  it("truncates safely by Unicode code points without splitting emoji", () => {
    const emojiText = "🎤".repeat(125);
    const cleaned = sanitizeStageMessage(emojiText);
    expect(Array.from(cleaned)).toHaveLength(120);
    expect(cleaned).toBe("🎤".repeat(120));
  });
});

describe("computeRemainingMs", () => {
  it("returns static anchor remaining when idle or paused", () => {
    expect(
      computeRemainingMs(
        {
          status: "idle",
          anchorServerMs: 1_000,
          remainingMsAtAnchor: 60_000,
          overtimeEnabled: true,
        },
        50_000,
      ),
    ).toBe(60_000);
    expect(
      computeRemainingMs(
        {
          status: "paused",
          anchorServerMs: 1_000,
          remainingMsAtAnchor: 12_500,
          overtimeEnabled: true,
        },
        50_000,
      ),
    ).toBe(12_500);
  });

  it("counts into negative overtime when overtimeEnabled is true and clamps to 0 when false", () => {
    expect(
      computeRemainingMs(
        {
          status: "running",
          anchorServerMs: 10_000,
          remainingMsAtAnchor: 5_000,
          overtimeEnabled: true,
        },
        20_000,
      ),
    ).toBe(-5_000);

    expect(
      computeRemainingMs(
        {
          status: "running",
          anchorServerMs: 10_000,
          remainingMsAtAnchor: 5_000,
          overtimeEnabled: false,
        },
        20_000,
      ),
    ).toBe(0);
  });
});

describe("payload validation", () => {
  it("applies defaults and rejects out-of-range create room values", () => {
    const defaults = parseCreateRoomPayload(undefined);
    expect(defaults.ok).toBe(true);
    if (defaults.ok) {
      expect(defaults.data.durationSeconds).toBe(1200);
      expect(defaults.data.overtimeEnabled).toBe(true);
    }

    expect(parseCreateRoomPayload({ durationSeconds: 2 }).ok).toBe(false);
    expect(parseCreateRoomPayload({ durationSeconds: 999_999 }).ok).toBe(false);
    expect(parseCreateRoomPayload({ theme: "invalid" }).ok).toBe(false);
  });

  it("validates command payloads strictly", () => {
    expect(parseRoomCommandPayload({ type: "adjust_time", deltaSeconds: 0 }).ok).toBe(false);
    expect(parseRoomCommandPayload({ type: "adjust_time", deltaSeconds: 60 }).ok).toBe(true);
    expect(parseRoomCommandPayload({ type: "unknown" }).ok).toBe(false);
    expect(
      parseRoomCommandPayload({ type: "start", commandId: "short" }).ok,
    ).toBe(false);
    expect(
      parseRoomCommandPayload({
        type: "start",
        commandId: "cmd_0123456789abcdef",
        expectedRevision: 2,
      }).ok,
    ).toBe(true);
  });

  it("supports subathon room mode beyond 24h and optional capSeconds while keeping stage rooms capped at 24h", () => {
    const subathon = parseCreateRoomPayload({
      roomMode: "subathon",
      durationSeconds: 36 * 3600, // 36 hours
      capSeconds: 100 * 3600, // 100 hours
    });
    expect(subathon.ok).toBe(true);
    if (subathon.ok) {
      expect(subathon.data.roomMode).toBe("subathon");
      expect(subathon.data.durationSeconds).toBe(129_600);
      expect(subathon.data.capSeconds).toBe(360_000);
      expect(subathon.data.overtimeEnabled).toBe(false);
    }

    // Over 999h supported in subathon mode (e.g. 1200 hours)
    expect(
      parseCreateRoomPayload({
        roomMode: "subathon",
        durationSeconds: 1200 * 3600,
      }).ok,
    ).toBe(true);

    // Stage mode still rejects >24h
    expect(
      parseCreateRoomPayload({
        roomMode: "stage",
        durationSeconds: 25 * 3600,
      }).ok,
    ).toBe(false);

    // Invalid roomMode or capSeconds rejected
    expect(parseCreateRoomPayload({ roomMode: "invalid" }).ok).toBe(false);
    expect(
      parseCreateRoomPayload({ roomMode: "subathon", capSeconds: 1 }).ok,
    ).toBe(false);

    // update_settings supports setting and clearing capSeconds
    expect(
      parseRoomCommandPayload({
        type: "update_settings",
        capSeconds: 48 * 3600,
      }).ok,
    ).toBe(true);
    expect(
      parseRoomCommandPayload({
        type: "update_settings",
        capSeconds: null,
      }).ok,
    ).toBe(true);
  });
});
