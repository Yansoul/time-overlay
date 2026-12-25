import { describe, expect, it } from "vitest";

import {
  computeRemainingMs,
  computeRoomExpiresAt,
  parseCreateRoomPayload,
  parseRoomCommandPayload,
  sanitizeStageMessage,
  validateCommandForRoomMode,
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

    // Subathon mode allows up to 720h (30 days) and rejects anything longer
    expect(
      parseCreateRoomPayload({
        roomMode: "subathon",
        durationSeconds: 720 * 3600,
        capSeconds: 720 * 3600,
      }).ok,
    ).toBe(true);
    expect(
      parseCreateRoomPayload({
        roomMode: "subathon",
        durationSeconds: 720 * 3600 + 1,
      }).ok,
    ).toBe(false);
    expect(
      parseCreateRoomPayload({
        roomMode: "subathon",
        capSeconds: 721 * 3600,
      }).ok,
    ).toBe(false);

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

describe("TM-12 room lifetime and mode-specific command limits", () => {
  const HOUR = 3_600_000;
  const DAY = 24 * HOUR;
  const base = {
    createdAt: 1_000_000,
    anchorServerMs: 1_000_000,
    remainingMsAtAnchor: 0,
  };

  it("keeps stage rooms at 7 days idle and 30 days absolute", () => {
    expect(
      computeRoomExpiresAt({ ...base, roomMode: "stage", status: "running", remainingMsAtAnchor: 20 * HOUR }, base.createdAt),
    ).toBe(base.createdAt + 7 * DAY);
    expect(
      computeRoomExpiresAt({ ...base, roomMode: "stage", status: "idle" }, base.createdAt + 29 * DAY),
    ).toBe(base.createdAt + 30 * DAY);
  });

  it("keeps a running subathon until its projected end plus 24h, capped at 45 days", () => {
    // Idle or paused subathon: plain 7-day idle rule
    expect(
      computeRoomExpiresAt({ ...base, roomMode: "subathon", status: "paused", remainingMsAtAnchor: 500 * HOUR }, base.createdAt),
    ).toBe(base.createdAt + 7 * DAY);
    // Running 300h marathon with no further commands: end (12.5d) + 1d
    expect(
      computeRoomExpiresAt({ ...base, roomMode: "subathon", status: "running", remainingMsAtAnchor: 300 * HOUR }, base.createdAt),
    ).toBe(base.createdAt + 300 * HOUR + DAY);
    // Short running subathon still gets the 7-day idle window
    expect(
      computeRoomExpiresAt({ ...base, roomMode: "subathon", status: "running", remainingMsAtAnchor: 2 * HOUR }, base.createdAt),
    ).toBe(base.createdAt + 7 * DAY);
    // 720h started on day 20 would end after day 45: capped at createdAt + 45d
    const day20 = base.createdAt + 20 * DAY;
    expect(
      computeRoomExpiresAt(
        { ...base, roomMode: "subathon", status: "running", anchorServerMs: day20, remainingMsAtAnchor: 720 * HOUR },
        day20,
      ),
    ).toBe(base.createdAt + 45 * DAY);
  });

  it("rejects stage adjust over 1h and durations over 24h, allows subathon up to 24h and 720h", () => {
    expect(validateCommandForRoomMode({ type: "adjust_time", deltaSeconds: 3600 }, "stage")).toBeNull();
    expect(validateCommandForRoomMode({ type: "adjust_time", deltaSeconds: -3601 }, "stage")).toBe("invalid_delta_seconds");
    expect(validateCommandForRoomMode({ type: "set_duration", durationSeconds: 86_401 }, "stage")).toBe("invalid_duration");
    expect(validateCommandForRoomMode({ type: "update_settings", capSeconds: 86_401 }, "stage")).toBe("invalid_cap_seconds");
    expect(validateCommandForRoomMode({ type: "adjust_time", deltaSeconds: 86_400 }, "subathon")).toBeNull();
    expect(validateCommandForRoomMode({ type: "set_duration", durationSeconds: 720 * 3600 }, "subathon")).toBeNull();
    expect(parseRoomCommandPayload({ type: "set_duration", durationSeconds: 720 * 3600 + 1 }).ok).toBe(false);
    expect(parseRoomCommandPayload({ type: "adjust_time", deltaSeconds: 86_401 }).ok).toBe(false);
  });
});
