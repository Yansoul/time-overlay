export const MIN_DURATION_MS = 5_000;
export const MAX_DURATION_MS = 86_400_000;
export const MAX_OVERTIME_MS = 3_600_000;
export const MAX_WARNING_SECONDS = 3_600;
export const MAX_MESSAGE_CHARS = 120;
export const MAX_REQUEST_BODY_BYTES = 4_096;
export const MAX_WS_MESSAGE_BYTES = 2_048;

export const INACTIVITY_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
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

export type StageThemeId = (typeof STAGE_THEMES)[number];
export type RoomStatus = "idle" | "running" | "paused";
export type SocketRole = "display" | "controller";

export type RoomSnapshot = {
  roomId: string;
  status: RoomStatus;
  durationMs: number;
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
  durationSeconds: number;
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
): number {
  const minMs = overtimeEnabled ? -MAX_OVERTIME_MS : 0;
  return Math.max(minMs, Math.min(MAX_DURATION_MS, Math.round(valueMs)));
}

export function clampDurationMs(valueMs: number): number {
  return Math.max(MIN_DURATION_MS, Math.min(MAX_DURATION_MS, Math.round(valueMs)));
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
        durationSeconds: 1200,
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

  let durationSeconds = 1200;
  if (raw.durationSeconds !== undefined) {
    if (
      typeof raw.durationSeconds !== "number" ||
      !Number.isInteger(raw.durationSeconds) ||
      raw.durationSeconds < MIN_DURATION_MS / 1000 ||
      raw.durationSeconds > MAX_DURATION_MS / 1000
    ) {
      return { ok: false, error: "invalid_duration" };
    }
    durationSeconds = raw.durationSeconds;
  }

  let warningSeconds = 120;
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

  let overtimeEnabled = true;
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
      durationSeconds,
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
        raw.deltaSeconds < -3600 ||
        raw.deltaSeconds > 3600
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
        raw.durationSeconds > MAX_DURATION_MS / 1000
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
        raw.theme !== undefined;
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
      return {
        ok: true,
        data: {
          type: "update_settings",
          warningSeconds: raw.warningSeconds as number | undefined,
          overtimeEnabled: raw.overtimeEnabled as boolean | undefined,
          theme: raw.theme as StageThemeId | undefined,
          ...base,
        },
      };
    }
    default:
      return { ok: false, error: "unknown_command" };
  }
}
