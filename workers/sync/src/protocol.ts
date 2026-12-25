export const MIN_DURATION_MS = 5_000;
export const MAX_DURATION_MS = 86_400_000;
export const MAX_SUBATHON_DURATION_MS = 720 * 60 * 60 * 1000; // 720 hours (30 days)
export const MAX_STAGE_ADJUST_DELTA_SECONDS = 3_600; // +/-1h per command
export const MAX_ADJUST_DELTA_SECONDS = 86_400; // +/-24h per command (subathon)
export const MAX_OVERTIME_MS = 3_600_000;
export const MAX_WARNING_SECONDS = 3_600;
export const MAX_MESSAGE_CHARS = 120;
export const MAX_REQUEST_BODY_BYTES = 4_096;
export const MAX_WS_MESSAGE_BYTES = 2_048;

export const INACTIVITY_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
/** Subathon rooms can run up to 720h, so they live up to 45 days. */
export const MAX_SUBATHON_LIFETIME_MS = 45 * 24 * 60 * 60 * 1000;
/** A running subathon stays alive until at least this long after its projected end. */
export const SUBATHON_RUNNING_GRACE_MS = 24 * 60 * 60 * 1000;
export const ALARM_UPDATE_MIN_DELTA_MS = 60 * 60 * 1000;

export const MAX_DISPLAY_SOCKETS = 32;
export const MAX_CONTROLLER_SOCKETS = 8;

export const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/;
export const COMMAND_ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

export const STAGE_THEMES = [
  "stage-dark",
  "broadcast-slate",
  "clean-minimal",
  "stage-green",
] as const;

export const ROOM_MODES = ["stage", "subathon"] as const;

export type StageThemeId = (typeof STAGE_THEMES)[number];
export type RoomMode = (typeof ROOM_MODES)[number];
export type RoomStatus = "idle" | "running" | "paused";
export type SocketRole = "display" | "controller";

export type RoomSnapshot = {
  roomId: string;
  roomMode: RoomMode;
  status: RoomStatus;
  durationMs: number;
  capMs: number | null;
  anchorServerMs: number;
  remainingMsAtAnchor: number;
  warningSeconds: number;
  overtimeEnabled: boolean;
  theme: StageThemeId;
  message: string;
  messageVisible: boolean;
  messageUpdatedAt: number;
  revision: number;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
};

export type RoomPresence = {
  displays: number;
  controllers: number;
};

export type CreateRoomInput = {
  roomMode: RoomMode;
  durationSeconds: number;
  capSeconds: number | null;
  warningSeconds: number;
  overtimeEnabled: boolean;
  theme: StageThemeId;
  initialMessage: string;
};

export type RoomCommand =
  | { type: "start"; commandId?: string; expectedRevision?: number }
  | { type: "pause"; commandId?: string; expectedRevision?: number }
  | {
      type: "reset";
      clearMessage?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "adjust_time";
      deltaSeconds: number;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "set_duration";
      durationSeconds: number;
      restart?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "set_message";
      text: string;
      visible?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "update_settings";
      warningSeconds?: number;
      overtimeEnabled?: boolean;
      theme?: StageThemeId;
      capSeconds?: number | null;
      commandId?: string;
      expectedRevision?: number;
    };

export type ServerWsMessage =
  | { type: "snapshot"; state: RoomSnapshot; serverNowMs: number }
  | { type: "state"; state: RoomSnapshot; serverNowMs: number }
  | { type: "presence"; displays: number; controllers: number }
  | { type: "sync_pong"; clientSendMs: number; serverNowMs: number }
  | { type: "auth_ok"; displays: number; controllers: number }
  | { type: "error"; code: string };

export function isStageThemeId(value: unknown): value is StageThemeId {
  return (
    typeof value === "string" &&
    (STAGE_THEMES as readonly string[]).includes(value)
  );
}

export function isRoomMode(value: unknown): value is RoomMode {
  return (
    typeof value === "string" &&
    (ROOM_MODES as readonly string[]).includes(value)
  );
}

export function getMaxRoomDurationMs(roomMode: RoomMode = "stage"): number {
  return roomMode === "subathon" ? MAX_SUBATHON_DURATION_MS : MAX_DURATION_MS;
}

/**
 * Room expiry. Stage rooms: 7 days after the last update, at most 30 days
 * after creation. Subathon rooms: the same 7-day idle rule, but while the
 * clock runs the room also stays until its projected end plus 24h, at most
 * 45 days after creation, so a long marathon nobody touches is never deleted
 * mid-stream.
 */
export function computeRoomExpiresAt(
  state: Pick<
    RoomSnapshot,
    "roomMode" | "createdAt" | "status" | "anchorServerMs" | "remainingMsAtAnchor"
  >,
  lastActivityAt: number,
): number {
  if (state.roomMode !== "subathon") {
    return Math.min(
      state.createdAt + MAX_LIFETIME_MS,
      lastActivityAt + INACTIVITY_TTL_MS,
    );
  }
  let keepUntil = lastActivityAt + INACTIVITY_TTL_MS;
  if (state.status === "running") {
    const projectedEndMs =
      state.anchorServerMs + Math.max(0, state.remainingMsAtAnchor);
    keepUntil = Math.max(keepUntil, projectedEndMs + SUBATHON_RUNNING_GRACE_MS);
  }
  return Math.min(state.createdAt + MAX_SUBATHON_LIFETIME_MS, keepUntil);
}

/**
 * Mode-specific command limits checked after the room mode is known. Stage
 * rooms keep the pre-TM-12 limits (+/-1h adjust, 24h duration) and reject
 * anything larger with 400 instead of clamping.
 */
export function validateCommandForRoomMode(
  command: RoomCommand,
  roomMode: RoomMode,
): string | null {
  const maxDurationSeconds = getMaxRoomDurationMs(roomMode) / 1000;
  const maxDeltaSeconds =
    roomMode === "subathon" ? MAX_ADJUST_DELTA_SECONDS : MAX_STAGE_ADJUST_DELTA_SECONDS;
  if (command.type === "adjust_time" && Math.abs(command.deltaSeconds) > maxDeltaSeconds) {
    return "invalid_delta_seconds";
  }
  if (command.type === "set_duration" && command.durationSeconds > maxDurationSeconds) {
    return "invalid_duration";
  }
  if (
    command.type === "update_settings" &&
    typeof command.capSeconds === "number" &&
    command.capSeconds > maxDurationSeconds
  ) {
    return "invalid_cap_seconds";
  }
  return null;
}

export function isValidRoomId(value: string): boolean {
  return ROOM_ID_PATTERN.test(value);
}

export function sanitizeStageMessage(raw: string): string {
  const withoutControls = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const codePoints = Array.from(withoutControls);
  if (codePoints.length <= MAX_MESSAGE_CHARS) {
    return withoutControls;
  }
  return codePoints.slice(0, MAX_MESSAGE_CHARS).join("").trim();
}

export function computeRemainingMs(
  state: Pick<
    RoomSnapshot,
    "status" | "anchorServerMs" | "remainingMsAtAnchor" | "overtimeEnabled"
  >,
  nowServerMs: number,
): number {
  const raw =
    state.status === "running"
      ? state.remainingMsAtAnchor - Math.max(0, nowServerMs - state.anchorServerMs)
      : state.remainingMsAtAnchor;
  return state.overtimeEnabled ? Math.max(-MAX_OVERTIME_MS, raw) : Math.max(0, raw);
}

export function clampRemainingMs(
  valueMs: number,
  overtimeEnabled: boolean,
  maxMs: number = MAX_DURATION_MS,
): number {
  const minMs = overtimeEnabled ? -MAX_OVERTIME_MS : 0;
  return Math.max(minMs, Math.min(maxMs, Math.round(valueMs)));
}

export function clampDurationMs(
  valueMs: number,
  maxMs: number = MAX_DURATION_MS,
): number {
  return Math.max(MIN_DURATION_MS, Math.min(maxMs, Math.round(valueMs)));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCreateRoomPayload(
  raw: unknown,
): { ok: true; data: CreateRoomInput } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      data: {
        roomMode: "stage",
        durationSeconds: 1200,
        capSeconds: null,
        warningSeconds: 120,
        overtimeEnabled: true,
        theme: "stage-dark",
        initialMessage: "",
      },
    };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, error: "invalid_payload" };
  }

  let roomMode: RoomMode = "stage";
  if (raw.roomMode !== undefined) {
    if (!isRoomMode(raw.roomMode)) {
      return { ok: false, error: "invalid_room_mode" };
    }
    roomMode = raw.roomMode;
  }

  const maxDurationSeconds = getMaxRoomDurationMs(roomMode) / 1000;

  let durationSeconds = roomMode === "subathon" ? 14_400 : 1200;
  if (raw.durationSeconds !== undefined) {
    if (
      typeof raw.durationSeconds !== "number" ||
      !Number.isInteger(raw.durationSeconds) ||
      raw.durationSeconds < MIN_DURATION_MS / 1000 ||
      raw.durationSeconds > maxDurationSeconds
    ) {
      return { ok: false, error: "invalid_duration" };
    }
    durationSeconds = raw.durationSeconds;
  }

  let capSeconds: number | null = null;
  if (raw.capSeconds !== undefined && raw.capSeconds !== null) {
    if (
      typeof raw.capSeconds !== "number" ||
      !Number.isInteger(raw.capSeconds) ||
      raw.capSeconds < MIN_DURATION_MS / 1000 ||
      raw.capSeconds > maxDurationSeconds
    ) {
      return { ok: false, error: "invalid_cap_seconds" };
    }
    capSeconds = raw.capSeconds;
  }

  let warningSeconds = roomMode === "subathon" ? 0 : 120;
  if (raw.warningSeconds !== undefined) {
    if (
      typeof raw.warningSeconds !== "number" ||
      !Number.isInteger(raw.warningSeconds) ||
      raw.warningSeconds < 0 ||
      raw.warningSeconds > MAX_WARNING_SECONDS
    ) {
      return { ok: false, error: "invalid_warning_seconds" };
    }
    warningSeconds = raw.warningSeconds;
  }

  let overtimeEnabled = roomMode === "subathon" ? false : true;
  if (raw.overtimeEnabled !== undefined) {
    if (typeof raw.overtimeEnabled !== "boolean") {
      return { ok: false, error: "invalid_overtime_enabled" };
    }
    overtimeEnabled = raw.overtimeEnabled;
  }

  let theme: StageThemeId = "stage-dark";
  if (raw.theme !== undefined) {
    if (!isStageThemeId(raw.theme)) {
      return { ok: false, error: "invalid_theme" };
    }
    theme = raw.theme;
  }

  let initialMessage = "";
  if (raw.initialMessage !== undefined) {
    if (typeof raw.initialMessage !== "string") {
      return { ok: false, error: "invalid_message" };
    }
    initialMessage = sanitizeStageMessage(raw.initialMessage);
  }

  return {
    ok: true,
    data: {
      roomMode,
      durationSeconds,
      capSeconds,
      warningSeconds,
      overtimeEnabled,
      theme,
      initialMessage,
    },
  };
}

export function parseRoomCommandPayload(
  raw: unknown,
): { ok: true; data: RoomCommand } | { ok: false; error: string } {
  if (!isPlainObject(raw) || typeof raw.type !== "string") {
    return { ok: false, error: "invalid_payload" };
  }

  let commandId: string | undefined;
  if (raw.commandId !== undefined) {
    if (typeof raw.commandId !== "string" || !COMMAND_ID_PATTERN.test(raw.commandId)) {
      return { ok: false, error: "invalid_command_id" };
    }
    commandId = raw.commandId;
  }

  let expectedRevision: number | undefined;
  if (raw.expectedRevision !== undefined) {
    if (
      typeof raw.expectedRevision !== "number" ||
      !Number.isInteger(raw.expectedRevision) ||
      raw.expectedRevision < 1
    ) {
      return { ok: false, error: "invalid_expected_revision" };
    }
    expectedRevision = raw.expectedRevision;
  }

  const base = {
    ...(commandId ? { commandId } : {}),
    ...(expectedRevision !== undefined ? { expectedRevision } : {}),
  };

  switch (raw.type) {
    case "start":
      return { ok: true, data: { type: "start", ...base } };
    case "pause":
      return { ok: true, data: { type: "pause", ...base } };
    case "reset": {
      if (raw.clearMessage !== undefined && typeof raw.clearMessage !== "boolean") {
        return { ok: false, error: "invalid_clear_message" };
      }
      return {
        ok: true,
        data: {
          type: "reset",
          clearMessage: raw.clearMessage,
          ...base,
        },
      };
    }
    case "adjust_time": {
      if (
        typeof raw.deltaSeconds !== "number" ||
        !Number.isInteger(raw.deltaSeconds) ||
        raw.deltaSeconds === 0 ||
        raw.deltaSeconds < -MAX_ADJUST_DELTA_SECONDS ||
        raw.deltaSeconds > MAX_ADJUST_DELTA_SECONDS
      ) {
        return { ok: false, error: "invalid_delta_seconds" };
      }
      return {
        ok: true,
        data: {
          type: "adjust_time",
          deltaSeconds: raw.deltaSeconds,
          ...base,
        },
      };
    }
    case "set_duration": {
      if (
        typeof raw.durationSeconds !== "number" ||
        !Number.isInteger(raw.durationSeconds) ||
        raw.durationSeconds < MIN_DURATION_MS / 1000 ||
        raw.durationSeconds > MAX_SUBATHON_DURATION_MS / 1000
      ) {
        return { ok: false, error: "invalid_duration" };
      }
      if (raw.restart !== undefined && typeof raw.restart !== "boolean") {
        return { ok: false, error: "invalid_restart" };
      }
      return {
        ok: true,
        data: {
          type: "set_duration",
          durationSeconds: raw.durationSeconds,
          restart: raw.restart,
          ...base,
        },
      };
    }
    case "set_message": {
      if (typeof raw.text !== "string") {
        return { ok: false, error: "invalid_message" };
      }
      if (raw.visible !== undefined && typeof raw.visible !== "boolean") {
        return { ok: false, error: "invalid_visible" };
      }
      return {
        ok: true,
        data: {
          type: "set_message",
          text: sanitizeStageMessage(raw.text),
          visible: raw.visible,
          ...base,
        },
      };
    }
    case "update_settings": {
      const hasAny =
        raw.warningSeconds !== undefined ||
        raw.overtimeEnabled !== undefined ||
        raw.theme !== undefined ||
        raw.capSeconds !== undefined;
      if (!hasAny) {
        return { ok: false, error: "empty_settings_update" };
      }
      if (
        raw.warningSeconds !== undefined &&
        (typeof raw.warningSeconds !== "number" ||
          !Number.isInteger(raw.warningSeconds) ||
          raw.warningSeconds < 0 ||
          raw.warningSeconds > MAX_WARNING_SECONDS)
      ) {
        return { ok: false, error: "invalid_warning_seconds" };
      }
      if (
        raw.overtimeEnabled !== undefined &&
        typeof raw.overtimeEnabled !== "boolean"
      ) {
        return { ok: false, error: "invalid_overtime_enabled" };
      }
      if (raw.theme !== undefined && !isStageThemeId(raw.theme)) {
        return { ok: false, error: "invalid_theme" };
      }
      if (
        raw.capSeconds !== undefined &&
        raw.capSeconds !== null &&
        (typeof raw.capSeconds !== "number" ||
          !Number.isInteger(raw.capSeconds) ||
          raw.capSeconds < MIN_DURATION_MS / 1000 ||
          raw.capSeconds > MAX_SUBATHON_DURATION_MS / 1000)
      ) {
        return { ok: false, error: "invalid_cap_seconds" };
      }
      return {
        ok: true,
        data: {
          type: "update_settings",
          warningSeconds: raw.warningSeconds as number | undefined,
          overtimeEnabled: raw.overtimeEnabled as boolean | undefined,
          theme: raw.theme as StageThemeId | undefined,
          capSeconds: raw.capSeconds as number | null | undefined,
          ...base,
        },
      };
    }
    default:
      return { ok: false, error: "unknown_command" };
  }
}
