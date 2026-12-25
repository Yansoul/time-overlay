import { extractBearerToken, sha256Hex, timingSafeEqualHex } from "./crypto";
import {
  ALARM_UPDATE_MIN_DELTA_MS,
  clampDurationMs,
  clampRemainingMs,
  computeRemainingMs,
  getMaxRoomDurationMs,
  MAX_CONTROLLER_SOCKETS,
  MAX_DISPLAY_SOCKETS,
  MAX_REQUEST_BODY_BYTES,
  MAX_WS_MESSAGE_BYTES,
  parseCreateRoomPayload,
  parseRoomCommandPayload,
  computeRoomExpiresAt,
  validateCommandForRoomMode,
  type RoomCommand,
  type RoomMode,
  type RoomPresence,
  type RoomSnapshot,
  type ServerWsMessage,
  type SocketRole,
} from "./protocol";
import { TokenBucketLimiter } from "./rate-limit";

type SocketAttachment = {
  role: SocketRole;
  authed: boolean;
  connectedAt: number;
};

type StoredRoomRow = {
  room_id: string;
  control_token_hash: string;
  room_mode?: RoomMode;
  status: "idle" | "running" | "paused";
  duration_ms: number;
  cap_ms?: number | null;
  anchor_server_ms: number;
  remaining_ms_at_anchor: number;
  warning_seconds: number;
  overtime_enabled: number;
  theme: RoomSnapshot["theme"];
  message: string;
  message_visible: number;
  message_updated_at: number;
  revision: number;
  created_at: number;
  last_activity_at: number;
  expires_at: number;
};

type DedupEntry = {
  seenAtMs: number;
};

const DEDUP_MAX_ENTRIES = 64;
const DEDUP_TTL_MS = 60_000;
const COMMAND_BUCKET_CAPACITY = 20;
const COMMAND_BUCKET_REFILL_PER_SEC = 5;
const CONTROLLER_AUTH_GRACE_MS = 10_000;
const WS_READY_STATE_OPEN = 1;
const MAX_CLOSE_REASON_BYTES = 123;

function isSocketOpen(ws: WebSocket): boolean {
  const readyState = (ws as { readyState?: unknown }).readyState;
  return typeof readyState === "number" ? readyState === WS_READY_STATE_OPEN : true;
}

function safeCloseWebSocket(ws: WebSocket, code: number, reason: string): void {
  const validCode = code === 1000 || (code >= 3000 && code <= 4999);
  const validReason =
    typeof reason === "string" &&
    new TextEncoder().encode(reason).byteLength <= MAX_CLOSE_REASON_BYTES;
  try {
    if (validCode && validReason) {
      ws.close(code, reason);
    } else {
      ws.close(1000, "closed");
    }
  } catch {
    // Already closed or unable to close.
  }
}

const INIT_SQL = `
CREATE TABLE IF NOT EXISTS room_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  room_id TEXT NOT NULL,
  control_token_hash TEXT NOT NULL,
  room_mode TEXT NOT NULL DEFAULT 'stage',
  status TEXT NOT NULL CHECK (status IN ('idle', 'running', 'paused')),
  duration_ms INTEGER NOT NULL,
  cap_ms INTEGER,
  anchor_server_ms INTEGER NOT NULL,
  remaining_ms_at_anchor INTEGER NOT NULL,
  warning_seconds INTEGER NOT NULL,
  overtime_enabled INTEGER NOT NULL CHECK (overtime_enabled IN (0, 1)),
  theme TEXT NOT NULL,
  message TEXT NOT NULL,
  message_visible INTEGER NOT NULL CHECK (message_visible IN (0, 1)),
  message_updated_at INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_activity_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
`;

function rowToSnapshot(row: StoredRoomRow): RoomSnapshot {
  return {
    roomId: row.room_id,
    roomMode: row.room_mode === "subathon" ? "subathon" : "stage",
    status: row.status,
    durationMs: row.duration_ms,
    capMs: typeof row.cap_ms === "number" ? row.cap_ms : null,
    anchorServerMs: row.anchor_server_ms,
    remainingMsAtAnchor: row.remaining_ms_at_anchor,
    warningSeconds: row.warning_seconds,
    overtimeEnabled: row.overtime_enabled === 1,
    theme: row.theme,
    message: row.message,
    messageVisible: row.message_visible === 1,
    messageUpdatedAt: row.message_updated_at,
    revision: row.revision,
    createdAt: row.created_at,
    lastActivityAt: row.last_activity_at,
    expiresAt: row.expires_at,
  };
}

function internalJson(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export type SyncRoomDOEnv = Record<string, unknown>;

export class SyncRoomDO {
  private readonly ctx: DurableObjectState;
  private readonly now: () => number;
  private readonly commandLimiter: TokenBucketLimiter;
  private readonly recentCommands = new Map<string, DedupEntry>();
  private schemaReady = false;
  private lastScheduledAlarmMs: number | null = null;

  constructor(ctx: DurableObjectState, _env: SyncRoomDOEnv, nowFn: () => number = () => Date.now()) {
    this.ctx = ctx;
    this.now = nowFn;
    this.commandLimiter = new TokenBucketLimiter(
      COMMAND_BUCKET_CAPACITY,
      COMMAND_BUCKET_REFILL_PER_SEC,
      this.now(),
    );

    // Zero-wake edge auto-response for keepalive "ping" -> "pong".
    if (
      typeof this.ctx.setWebSocketAutoResponse === "function" &&
      typeof WebSocketRequestResponsePair === "function"
    ) {
      this.ctx.setWebSocketAutoResponse(
        new WebSocketRequestResponsePair("ping", "pong"),
      );
    }
  }

  private ensureSchema(): void {
    if (this.schemaReady) {
      return;
    }
    this.ctx.storage.sql.exec(INIT_SQL);
    const cols = this.ctx.storage.sql
      .exec<{ name: string }>("PRAGMA table_info(room_state)")
      .toArray()
      .map((col) => col.name);
    if (cols.length > 0 && !cols.includes("room_mode")) {
      this.ctx.storage.sql.exec(
        "ALTER TABLE room_state ADD COLUMN room_mode TEXT NOT NULL DEFAULT 'stage'",
      );
    }
    if (cols.length > 0 && !cols.includes("cap_ms")) {
      this.ctx.storage.sql.exec(
        "ALTER TABLE room_state ADD COLUMN cap_ms INTEGER",
      );
    }
    this.schemaReady = true;
  }

  private readRoomRow(): StoredRoomRow | null {
    // Check table existence first so GET on nonexistent roomId does ZERO writes.
    const tableCheck = this.ctx.storage.sql
      .exec<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'room_state'",
      )
      .toArray();
    if (tableCheck.length === 0) {
      return null;
    }
    const rows = this.ctx.storage.sql
      .exec<StoredRoomRow>("SELECT * FROM room_state WHERE id = 1")
      .toArray();
    return rows[0] ?? null;
  }

  private writeRoomRow(state: RoomSnapshot, controlTokenHash: string): void {
    this.ensureSchema();
    this.ctx.storage.sql.exec(
      `INSERT INTO room_state (
        id, room_id, control_token_hash, room_mode, status, duration_ms, cap_ms,
        anchor_server_ms, remaining_ms_at_anchor, warning_seconds, overtime_enabled,
        theme, message, message_visible, message_updated_at, revision,
        created_at, last_activity_at, expires_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        room_id = excluded.room_id,
        control_token_hash = excluded.control_token_hash,
        room_mode = excluded.room_mode,
        status = excluded.status,
        duration_ms = excluded.duration_ms,
        cap_ms = excluded.cap_ms,
        anchor_server_ms = excluded.anchor_server_ms,
        remaining_ms_at_anchor = excluded.remaining_ms_at_anchor,
        warning_seconds = excluded.warning_seconds,
        overtime_enabled = excluded.overtime_enabled,
        theme = excluded.theme,
        message = excluded.message,
        message_visible = excluded.message_visible,
        message_updated_at = excluded.message_updated_at,
        revision = excluded.revision,
        created_at = excluded.created_at,
        last_activity_at = excluded.last_activity_at,
        expires_at = excluded.expires_at`,
      state.roomId,
      controlTokenHash,
      state.roomMode,
      state.status,
      state.durationMs,
      state.capMs,
      state.anchorServerMs,
      state.remainingMsAtAnchor,
      state.warningSeconds,
      state.overtimeEnabled ? 1 : 0,
      state.theme,
      state.message,
      state.messageVisible ? 1 : 0,
      state.messageUpdatedAt,
      state.revision,
      state.createdAt,
      state.lastActivityAt,
      state.expiresAt,
    );
  }


  private async scheduleAlarmIfNeeded(expiresAt: number): Promise<void> {
    if (
      this.lastScheduledAlarmMs !== null &&
      Math.abs(expiresAt - this.lastScheduledAlarmMs) < ALARM_UPDATE_MIN_DELTA_MS
    ) {
      return;
    }
    await this.ctx.storage.setAlarm(expiresAt);
    this.lastScheduledAlarmMs = expiresAt;
  }

  private getOpenWebSockets(tag?: SocketRole, excludeWs?: WebSocket): WebSocket[] {
    const all = tag ? this.ctx.getWebSockets(tag) : this.ctx.getWebSockets();
    return all.filter((ws) => ws !== excludeWs && isSocketOpen(ws));
  }

  private getPresence(excludeWs?: WebSocket): RoomPresence {
    const displays = this.getOpenWebSockets("display", excludeWs).length;
    let controllers = 0;
    for (const ws of this.getOpenWebSockets("controller", excludeWs)) {
      const attachment = this.readAttachment(ws);
      if (attachment?.authed) {
        controllers += 1;
      }
    }
    return { displays, controllers };
  }

  private readAttachment(ws: WebSocket): SocketAttachment | null {
    try {
      const data = ws.deserializeAttachment() as Partial<SocketAttachment> | null;
      if (
        data &&
        (data.role === "display" || data.role === "controller") &&
        typeof data.authed === "boolean"
      ) {
        return {
          role: data.role,
          authed: data.authed,
          connectedAt: typeof data.connectedAt === "number" ? data.connectedAt : 0,
        };
      }
    } catch {
      // Ignore malformed attachment.
    }
    return null;
  }

  private sendWs(ws: WebSocket, payload: ServerWsMessage): void {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      try {
        ws.close(1011, "send_failed");
      } catch {
        // Ignore already-closed socket.
      }
    }
  }

  private broadcastState(state: RoomSnapshot, serverNowMs: number): void {
    const serialized = JSON.stringify({
      type: "state",
      state,
      serverNowMs,
    } satisfies ServerWsMessage);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(serialized);
      } catch {
        try {
          ws.close(1011, "send_failed");
        } catch {
          // Ignore.
        }
      }
    }
  }

  private broadcastPresenceToControllers(excludeWs?: WebSocket): void {
    const presence = this.getPresence(excludeWs);
    const serialized = JSON.stringify({
      type: "presence",
      displays: presence.displays,
      controllers: presence.controllers,
    } satisfies ServerWsMessage);
    for (const ws of this.getOpenWebSockets("controller", excludeWs)) {
      const attachment = this.readAttachment(ws);
      if (!attachment?.authed) {
        continue;
      }
      try {
        ws.send(serialized);
      } catch {
        try {
          ws.close(1011, "send_failed");
        } catch {
          // Ignore.
        }
      }
    }
  }

  private pruneDedup(nowMs: number): void {
    for (const [id, entry] of this.recentCommands) {
      if (nowMs - entry.seenAtMs > DEDUP_TTL_MS) {
        this.recentCommands.delete(id);
      }
    }
    while (this.recentCommands.size >= DEDUP_MAX_ENTRIES) {
      const oldestKey = this.recentCommands.keys().next().value;
      if (!oldestKey) {
        break;
      }
      this.recentCommands.delete(oldestKey);
    }
  }

  private isDuplicateCommand(commandId: string | undefined, nowMs: number): boolean {
    if (!commandId) {
      return false;
    }
    const existing = this.recentCommands.get(commandId);
    if (!existing) {
      return false;
    }
    if (nowMs - existing.seenAtMs > DEDUP_TTL_MS) {
      this.recentCommands.delete(commandId);
      return false;
    }
    return true;
  }

  private recordCommandId(commandId: string | undefined, nowMs: number): void {
    if (!commandId) {
      return;
    }
    this.pruneDedup(nowMs);
    this.recentCommands.set(commandId, { seenAtMs: nowMs });
  }

  private async expireRoom(): Promise<void> {
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.close(4004, "room_expired");
      } catch {
        // Ignore.
      }
    }
    this.recentCommands.clear();
    this.schemaReady = false;
    this.lastScheduledAlarmMs = null;
    await this.ctx.storage.deleteAll();
  }

  private async readLiveRoomOrNull(nowMs: number): Promise<StoredRoomRow | null> {
    const row = this.readRoomRow();
    if (!row) {
      return null;
    }
    if (nowMs >= row.expires_at) {
      await this.expireRoom();
      return null;
    }
    return row;
  }

  private applyCommand(
    current: RoomSnapshot,
    command: RoomCommand,
    nowMs: number,
  ): { next: RoomSnapshot; changed: boolean; capHit?: boolean } {
    const expiresAt = computeRoomExpiresAt(current, nowMs);
    const maxRoomMs = getMaxRoomDurationMs(current.roomMode);
    const effectiveCapMs =
      current.capMs !== null ? Math.min(maxRoomMs, current.capMs) : maxRoomMs;
    const touched = {
      ...current,
      lastActivityAt: nowMs,
      expiresAt,
    };

    switch (command.type) {
      case "start": {
        if (current.status === "running") {
          return { next: touched, changed: false };
        }
        const startingRemaining =
          !current.overtimeEnabled && current.remainingMsAtAnchor <= 0
            ? current.durationMs
            : current.remainingMsAtAnchor;
        return {
          changed: true,
          next: {
            ...touched,
            status: "running",
            anchorServerMs: nowMs,
            remainingMsAtAnchor: clampRemainingMs(
              startingRemaining,
              current.overtimeEnabled,
              effectiveCapMs,
            ),
            revision: current.revision + 1,
          },
        };
      }

      case "pause": {
        if (current.status !== "running") {
          return { next: touched, changed: false };
        }
        const remaining = computeRemainingMs(current, nowMs);
        return {
          changed: true,
          next: {
            ...touched,
            status: "paused",
            anchorServerMs: nowMs,
            remainingMsAtAnchor: clampRemainingMs(
              remaining,
              current.overtimeEnabled,
              effectiveCapMs,
            ),
            revision: current.revision + 1,
          },
        };
      }

      case "reset": {
        const shouldClearMessage = command.clearMessage !== false;
        const resetRemaining = clampDurationMs(current.durationMs, effectiveCapMs);
        return {
          changed: true,
          next: {
            ...touched,
            status: "idle",
            durationMs: resetRemaining,
            anchorServerMs: nowMs,
            remainingMsAtAnchor: resetRemaining,
            message: shouldClearMessage ? "" : current.message,
            messageVisible: shouldClearMessage ? false : current.messageVisible,
            messageUpdatedAt: shouldClearMessage ? nowMs : current.messageUpdatedAt,
            revision: current.revision + 1,
          },
        };
      }

      case "adjust_time": {
        const deltaMs = command.deltaSeconds * 1000;
        const baseRemaining = computeRemainingMs(current, nowMs);
        const rawNextRemaining = baseRemaining + deltaMs;
        const nextRemaining = clampRemainingMs(
          rawNextRemaining,
          current.overtimeEnabled,
          effectiveCapMs,
        );
        const rawNextDuration = current.durationMs + deltaMs;
        const nextDurationMs =
          current.status === "idle"
            ? clampDurationMs(rawNextDuration, effectiveCapMs)
            : current.durationMs;
        const capHit =
          deltaMs > 0 &&
          (current.status === "idle"
            ? rawNextDuration > effectiveCapMs
            : rawNextRemaining > effectiveCapMs);
        return {
          changed: true,
          capHit,
          next: {
            ...touched,
            durationMs: nextDurationMs,
            anchorServerMs: nowMs,
            remainingMsAtAnchor:
              current.status === "idle" ? nextDurationMs : nextRemaining,
            revision: current.revision + 1,
          },
        };
      }

      case "set_duration": {
        const nextDurationMs = clampDurationMs(
          command.durationSeconds * 1000,
          effectiveCapMs,
        );
        const shouldResetClock = current.status === "idle" || command.restart === true;
        return {
          changed: true,
          next: {
            ...touched,
            durationMs: nextDurationMs,
            ...(shouldResetClock
              ? {
                  status: "idle" as const,
                  anchorServerMs: nowMs,
                  remainingMsAtAnchor: nextDurationMs,
                }
              : {}),
            revision: current.revision + 1,
          },
        };
      }

      case "set_message": {
        const visible = command.visible ?? command.text.length > 0;
        return {
          changed: true,
          next: {
            ...touched,
            message: command.text,
            messageVisible: visible && command.text.length > 0,
            messageUpdatedAt: nowMs,
            revision: current.revision + 1,
          },
        };
      }

      case "update_settings": {
        const nextWarning = command.warningSeconds ?? current.warningSeconds;
        const nextOvertime = command.overtimeEnabled ?? current.overtimeEnabled;
        const nextTheme = command.theme ?? current.theme;
        const nextCapMs =
          command.capSeconds === undefined
            ? current.capMs
            : command.capSeconds === null
              ? null
              : clampDurationMs(command.capSeconds * 1000, maxRoomMs);
        let nextAnchor = current.anchorServerMs;
        let nextRemaining = current.remainingMsAtAnchor;
        let nextDuration = current.durationMs;
        let capHit = false;

        if (!nextOvertime && current.overtimeEnabled) {
          const liveRemaining = computeRemainingMs(current, nowMs);
          if (liveRemaining < 0) {
            nextAnchor = nowMs;
            nextRemaining = 0;
          }
        } else if (
          nextOvertime &&
          !current.overtimeEnabled &&
          current.status === "running"
        ) {
          const unclampedRemaining =
            current.remainingMsAtAnchor - Math.max(0, nowMs - current.anchorServerMs);
          if (unclampedRemaining < 0) {
            nextAnchor = nowMs;
            nextRemaining = 0;
          }
        }

        if (nextCapMs !== null) {
          const liveRemaining = computeRemainingMs(
            {
              status: current.status,
              anchorServerMs: nextAnchor,
              remainingMsAtAnchor: nextRemaining,
              overtimeEnabled: nextOvertime,
            },
            nowMs,
          );
          if (liveRemaining > nextCapMs) {
            nextAnchor = nowMs;
            nextRemaining = nextCapMs;
            capHit = true;
          }
          if (current.status === "idle" && nextDuration > nextCapMs) {
            nextDuration = nextCapMs;
            nextRemaining = nextCapMs;
            capHit = true;
          }
        }

        return {
          changed: true,
          capHit,
          next: {
            ...touched,
            durationMs: nextDuration,
            capMs: nextCapMs,
            warningSeconds: nextWarning,
            overtimeEnabled: nextOvertime,
            theme: nextTheme,
            anchorServerMs: nextAnchor,
            remainingMsAtAnchor: nextRemaining,
            revision: current.revision + 1,
          },
        };
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const nowMs = this.now();

    if (request.method === "POST" && url.pathname === "/internal/init") {
      return this.handleInit(request, nowMs);
    }

    if (request.method === "GET" && url.pathname === "/internal/snapshot") {
      return this.handleSnapshot(nowMs);
    }

    if (request.method === "POST" && url.pathname === "/internal/command") {
      return this.handleCommand(request);
    }

    if (request.method === "GET" && url.pathname === "/internal/ws") {
      return this.handleWebSocketUpgrade(request, url, nowMs);
    }

    return internalJson({ error: "not_found" }, 404);
  }

  private async handleInit(request: Request, nowMs: number): Promise<Response> {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > MAX_REQUEST_BODY_BYTES + 256) {
      return internalJson({ error: "payload_too_large" }, 413);
    }
    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(text);
    } catch {
      return internalJson({ error: "invalid_json" }, 400);
    }

    const body = parsedBody as {
      roomId?: unknown;
      controlTokenHash?: unknown;
      config?: unknown;
    };
    if (
      typeof body.roomId !== "string" ||
      typeof body.controlTokenHash !== "string" ||
      !/^[0-9a-f]{64}$/.test(body.controlTokenHash)
    ) {
      return internalJson({ error: "invalid_init" }, 400);
    }

    const existing = await this.readLiveRoomOrNull(nowMs);
    if (existing) {
      return internalJson({ error: "room_exists" }, 409);
    }

    const parsedConfig = parseCreateRoomPayload(body.config);
    if (!parsedConfig.ok) {
      return internalJson({ error: parsedConfig.error }, 400);
    }

    const maxRoomMs = getMaxRoomDurationMs(parsedConfig.data.roomMode);
    const capMs =
      parsedConfig.data.capSeconds !== null
        ? clampDurationMs(parsedConfig.data.capSeconds * 1000, maxRoomMs)
        : null;
    const effectiveMaxMs = capMs !== null ? Math.min(maxRoomMs, capMs) : maxRoomMs;
    const durationMs = clampDurationMs(
      parsedConfig.data.durationSeconds * 1000,
      effectiveMaxMs,
    );
    const state: RoomSnapshot = {
      roomId: body.roomId,
      roomMode: parsedConfig.data.roomMode,
      status: "idle",
      durationMs,
      capMs,
      anchorServerMs: nowMs,
      remainingMsAtAnchor: durationMs,
      warningSeconds: parsedConfig.data.warningSeconds,
      overtimeEnabled: parsedConfig.data.overtimeEnabled,
      theme: parsedConfig.data.theme,
      message: parsedConfig.data.initialMessage,
      messageVisible: parsedConfig.data.initialMessage.length > 0,
      messageUpdatedAt: nowMs,
      revision: 1,
      createdAt: nowMs,
      lastActivityAt: nowMs,
      expiresAt: nowMs,
    };
    state.expiresAt = computeRoomExpiresAt(state, nowMs);

    this.writeRoomRow(state, body.controlTokenHash);
    await this.scheduleAlarmIfNeeded(state.expiresAt);

    return internalJson({ state, serverNowMs: nowMs }, 201);
  }

  private async handleSnapshot(nowMs: number): Promise<Response> {
    const row = await this.readLiveRoomOrNull(nowMs);
    if (!row) {
      return internalJson({ error: "room_not_found" }, 404);
    }
    return internalJson({
      state: rowToSnapshot(row),
      presence: this.getPresence(),
      serverNowMs: nowMs,
    });
  }

  private async handleCommand(request: Request): Promise<Response> {
    // Perform all non-storage async work BEFORE entering the synchronous
    // SQLite read-modify-write critical section to eliminate TOCTOU races.
    const token = extractBearerToken(request.headers.get("Authorization"));
    const tokenHashPromise = token ? sha256Hex(token) : Promise.resolve(null);
    const [tokenHash, text] = await Promise.all([tokenHashPromise, request.text()]);

    // --- Synchronous critical section (zero awaits between read & write) ---
    const nowMs = this.now();
    const row = this.readRoomRow();
    if (!row) {
      return internalJson({ error: "room_not_found" }, 404);
    }
    if (nowMs >= row.expires_at) {
      await this.expireRoom();
      return internalJson({ error: "room_not_found" }, 404);
    }

    if (!tokenHash || !timingSafeEqualHex(tokenHash, row.control_token_hash)) {
      return internalJson({ error: "unauthorized" }, 401);
    }

    if (!this.commandLimiter.take(nowMs)) {
      return internalJson({ error: "rate_limited" }, 429, { "Retry-After": "1" });
    }

    if (new TextEncoder().encode(text).byteLength > MAX_REQUEST_BODY_BYTES) {
      return internalJson({ error: "payload_too_large" }, 413);
    }

    let rawPayload: unknown;
    try {
      rawPayload = JSON.parse(text);
    } catch {
      return internalJson({ error: "invalid_json" }, 400);
    }

    const parsed = parseRoomCommandPayload(rawPayload);
    if (!parsed.ok) {
      return internalJson({ error: parsed.error }, 400);
    }

    const current = rowToSnapshot(row);
    const modeError = validateCommandForRoomMode(parsed.data, current.roomMode);
    if (modeError) {
      return internalJson({ error: modeError }, 400);
    }

    if (this.isDuplicateCommand(parsed.data.commandId, nowMs)) {
      return internalJson({
        state: current,
        presence: this.getPresence(),
        serverNowMs: nowMs,
        deduped: true,
      });
    }

    if (
      parsed.data.expectedRevision !== undefined &&
      parsed.data.expectedRevision !== current.revision
    ) {
      return internalJson(
        {
          error: "revision_conflict",
          state: current,
          serverNowMs: nowMs,
        },
        409,
      );
    }

    const applied = this.applyCommand(current, parsed.data, nowMs);
    const { changed, capHit } = applied;
    // Expiry depends on the state after the command (a running subathon is
    // kept until its projected end), so compute it from the new state.
    const next: RoomSnapshot = {
      ...applied.next,
      expiresAt: computeRoomExpiresAt(applied.next, nowMs),
    };
    this.recordCommandId(parsed.data.commandId, nowMs);

    if (changed) {
      this.writeRoomRow(next, row.control_token_hash);
      this.broadcastState(next, nowMs);
    }
    const presence = this.getPresence();
    // --- End synchronous critical section ---

    if (changed) {
      await this.scheduleAlarmIfNeeded(next.expiresAt);
    }

    return internalJson({
      state: changed ? next : current,
      presence,
      serverNowMs: nowMs,
      deduped: false,
      ...(capHit ? { capHit: true } : {}),
    });
  }

  private async handleWebSocketUpgrade(
    request: Request,
    url: URL,
    nowMs: number,
  ): Promise<Response> {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return internalJson({ error: "upgrade_required" }, 426);
    }

    const row = await this.readLiveRoomOrNull(nowMs);
    if (!row) {
      return internalJson({ error: "room_not_found" }, 404);
    }

    const roleParam = url.searchParams.get("role");
    const role: SocketRole = roleParam === "controller" ? "controller" : "display";

    if (role === "display") {
      const currentDisplays = this.getOpenWebSockets("display").length;
      if (currentDisplays >= MAX_DISPLAY_SOCKETS) {
        return internalJson({ error: "room_full" }, 429);
      }
    } else {
      const openControllers = this.getOpenWebSockets("controller");
      if (openControllers.length >= MAX_CONTROLLER_SOCKETS) {
        const unauthed = openControllers
          .map((ws) => ({ ws, attachment: this.readAttachment(ws) }))
          .filter((entry) => !entry.attachment?.authed)
          .sort(
            (a, b) =>
              (a.attachment?.connectedAt ?? 0) - (b.attachment?.connectedAt ?? 0),
          );

        const evicted = new Set<WebSocket>();
        // Evict stale unauthenticated sockets (>10s) first.
        for (const entry of unauthed) {
          if (nowMs - (entry.attachment?.connectedAt ?? 0) >= CONTROLLER_AUTH_GRACE_MS) {
            safeCloseWebSocket(entry.ws, 4001, "auth_timeout");
            evicted.add(entry.ws);
          }
        }
        // If still full and any unauthenticated controller exists, evict the oldest one.
        if (
          openControllers.length - evicted.size >= MAX_CONTROLLER_SOCKETS &&
          unauthed.length > evicted.size
        ) {
          const oldest = unauthed.find((entry) => !evicted.has(entry.ws));
          if (oldest) {
            safeCloseWebSocket(oldest.ws, 4001, "auth_timeout");
            evicted.add(oldest.ws);
          }
        }

        const remaining = openControllers.filter(
          (ws) => !evicted.has(ws) && isSocketOpen(ws),
        ).length;
        if (remaining >= MAX_CONTROLLER_SOCKETS) {
          return internalJson({ error: "room_full" }, 429);
        }
      }
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Hibernation API: never call server.accept().
    this.ctx.acceptWebSocket(server, [role]);
    const attachment: SocketAttachment = {
      role,
      authed: false,
      connectedAt: nowMs,
    };
    server.serializeAttachment(attachment);

    this.sendWs(server, {
      type: "snapshot",
      state: rowToSnapshot(row),
      serverNowMs: nowMs,
    });

    if (role === "display") {
      this.broadcastPresenceToControllers();
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const nowMs = this.now();
    const byteLength =
      typeof message === "string"
        ? new TextEncoder().encode(message).byteLength
        : message.byteLength;

    if (byteLength > MAX_WS_MESSAGE_BYTES) {
      this.sendWs(ws, { type: "error", code: "frame_too_large" });
      return;
    }

    const text =
      typeof message === "string"
        ? message
        : new TextDecoder().decode(message);

    // Fallback in case a raw "ping" reaches the handler (e.g. local tests).
    if (text === "ping") {
      try {
        ws.send("pong");
      } catch {
        // Ignore.
      }
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      this.sendWs(ws, { type: "error", code: "invalid_json" });
      return;
    }

    if (typeof parsed !== "object" || parsed === null) {
      this.sendWs(ws, { type: "error", code: "invalid_message" });
      return;
    }

    const frame = parsed as Record<string, unknown>;

    if (frame.type === "sync_ping") {
      const clientSendMs =
        typeof frame.clientSendMs === "number" && Number.isFinite(frame.clientSendMs)
          ? frame.clientSendMs
          : 0;
      this.sendWs(ws, {
        type: "sync_pong",
        clientSendMs,
        serverNowMs: nowMs,
      });
      return;
    }

    if (frame.type === "auth") {
      const attachment = this.readAttachment(ws);
      if (!attachment || attachment.role !== "controller") {
        this.sendWs(ws, { type: "error", code: "forbidden" });
        return;
      }
      if (typeof frame.token !== "string" || frame.token.length < 32 || frame.token.length > 128) {
        ws.close(4001, "unauthorized");
        return;
      }
      const row = await this.readLiveRoomOrNull(nowMs);
      if (!row) {
        ws.close(4004, "room_expired");
        return;
      }
      const hash = await sha256Hex(frame.token);
      if (!timingSafeEqualHex(hash, row.control_token_hash)) {
        ws.close(4001, "unauthorized");
        return;
      }
      ws.serializeAttachment({
        ...attachment,
        authed: true,
      } satisfies SocketAttachment);
      const presence = this.getPresence();
      this.sendWs(ws, {
        type: "auth_ok",
        displays: presence.displays,
        controllers: presence.controllers,
      });
      this.broadcastPresenceToControllers();
      return;
    }

    this.sendWs(ws, { type: "error", code: "unsupported_message" });
  }

  async webSocketClose(
    ws: WebSocket,
    code: number,
    reason: string,
  ): Promise<void> {
    const attachment = this.readAttachment(ws);
    safeCloseWebSocket(ws, code, reason);
    if (attachment?.role === "controller" && !attachment.authed) {
      return;
    }
    this.broadcastPresenceToControllers(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    const attachment = this.readAttachment(ws);
    safeCloseWebSocket(ws, 1000, "closed");
    if (attachment?.role === "controller" && !attachment.authed) {
      return;
    }
    this.broadcastPresenceToControllers(ws);
  }

  async alarm(): Promise<void> {
    const nowMs = this.now();
    const row = this.readRoomRow();
    if (!row) {
      return;
    }
    if (nowMs < row.expires_at) {
      await this.ctx.storage.setAlarm(row.expires_at);
      this.lastScheduledAlarmMs = row.expires_at;
      return;
    }
    await this.expireRoom();
  }
}
