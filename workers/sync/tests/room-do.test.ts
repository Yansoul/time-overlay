import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { generateControlToken, generateRoomId, sha256Hex } from "../src/crypto";
import {
  INACTIVITY_TTL_MS,
  MAX_CONTROLLER_SOCKETS,
  MAX_DISPLAY_SOCKETS,
  MAX_LIFETIME_MS,
  type RoomSnapshot,
} from "../src/protocol";
import { SyncRoomDO } from "../src/room-do";

class FakeWebSocket {
  sent: string[] = [];
  closed: { code?: number; reason?: string } | null = null;
  readyState = 1; // WebSocket.OPEN
  private attachment: unknown = null;
  acceptCalled = false;

  accept(): void {
    this.acceptCalled = true;
  }

  send(data: string): void {
    if (this.closed || this.readyState !== 1) {
      throw new Error("closed");
    }
    this.sent.push(data);
  }

  close(code?: number, reason?: string): void {
    // Mirror real workerd: reserved close codes like 1005/1006 throw.
    if (code !== undefined && code !== 1000 && (code < 3000 || code > 4999)) {
      throw new RangeError(`Invalid close code ${code}`);
    }
    this.readyState = 3;
    this.closed = { code, reason };
  }

  serializeAttachment(value: unknown): void {
    this.attachment = structuredClone(value);
  }

  deserializeAttachment(): unknown {
    return structuredClone(this.attachment);
  }
}

class FakeWebSocketPair {
  0: FakeWebSocket;
  1: FakeWebSocket;

  constructor() {
    this[0] = new FakeWebSocket();
    this[1] = new FakeWebSocket();
  }
}

class FakeWebSocketRequestResponsePair {
  constructor(
    public readonly request: string,
    public readonly response: string,
  ) {}
}

function createFakeDoState() {
  let tableCreated = false;
  let tableColumns = new Set<string>();
  let storedRow: Record<string, unknown> | null = null;
  let alarmAt: number | null = null;
  let writeCount = 0;
  let deleteAllCalls = 0;
  let autoResponsePair: FakeWebSocketRequestResponsePair | null = null;

  const sockets: Array<{ ws: FakeWebSocket; tags: string[] }> = [];

  const sql = {
    exec(query: string, ...bindings: unknown[]) {
      const normalized = query.trim().toUpperCase();
      if (normalized.startsWith("SELECT NAME FROM SQLITE_MASTER")) {
        return {
          toArray: () => (tableCreated ? [{ name: "room_state" }] : []),
        };
      }
      if (normalized.startsWith("PRAGMA TABLE_INFO")) {
        return {
          toArray: () => Array.from(tableColumns, (name) => ({ name })),
        };
      }
      if (normalized.startsWith("ALTER TABLE ROOM_STATE ADD COLUMN ROOM_MODE")) {
        tableColumns.add("room_mode");
        writeCount += 1;
        return { toArray: () => [] };
      }
      if (normalized.startsWith("ALTER TABLE ROOM_STATE ADD COLUMN CAP_MS")) {
        tableColumns.add("cap_ms");
        writeCount += 1;
        return { toArray: () => [] };
      }
      if (normalized.startsWith("CREATE TABLE")) {
        if (!tableCreated) {
          tableCreated = true;
          tableColumns = new Set([
            "id",
            "room_id",
            "control_token_hash",
            "room_mode",
            "status",
            "duration_ms",
            "cap_ms",
            "anchor_server_ms",
            "remaining_ms_at_anchor",
            "warning_seconds",
            "overtime_enabled",
            "theme",
            "message",
            "message_visible",
            "message_updated_at",
            "revision",
            "created_at",
            "last_activity_at",
            "expires_at",
          ]);
        }
        writeCount += 1;
        return { toArray: () => [] };
      }
      if (normalized.startsWith("SELECT * FROM ROOM_STATE")) {
        return {
          toArray: () => (storedRow ? [{ ...storedRow }] : []),
        };
      }
      if (normalized.startsWith("INSERT INTO ROOM_STATE")) {
        writeCount += 1;
        storedRow = {
          id: 1,
          room_id: bindings[0],
          control_token_hash: bindings[1],
          room_mode: bindings[2],
          status: bindings[3],
          duration_ms: bindings[4],
          cap_ms: bindings[5],
          anchor_server_ms: bindings[6],
          remaining_ms_at_anchor: bindings[7],
          warning_seconds: bindings[8],
          overtime_enabled: bindings[9],
          theme: bindings[10],
          message: bindings[11],
          message_visible: bindings[12],
          message_updated_at: bindings[13],
          revision: bindings[14],
          created_at: bindings[15],
          last_activity_at: bindings[16],
          expires_at: bindings[17],
        };
        return { toArray: () => [] };
      }
      throw new Error(`Unexpected SQL in test harness: ${query}`);
    },
  };

  const ctx = {
    storage: {
      sql,
      async setAlarm(scheduledTime: number) {
        alarmAt = scheduledTime;
      },
      async deleteAll() {
        deleteAllCalls += 1;
        tableCreated = false;
        storedRow = null;
        alarmAt = null;
      },
    },
    acceptWebSocket(ws: FakeWebSocket, tags: string[] = []) {
      sockets.push({ ws, tags });
    },
    getWebSockets(tag?: string) {
      return sockets
        .filter((entry) => !entry.ws.closed && (!tag || entry.tags.includes(tag)))
        .map((entry) => entry.ws);
    },
    setWebSocketAutoResponse(pair: FakeWebSocketRequestResponsePair) {
      autoResponsePair = pair;
    },
  };

  return {
    ctx: ctx as unknown as DurableObjectState,
    seedLegacyRow(row: Record<string, unknown>) {
      tableCreated = true;
      tableColumns = new Set(Object.keys(row));
      storedRow = { ...row };
    },
    getStoredRow: () => storedRow,
    getAlarmAt: () => alarmAt,
    getWriteCount: () => writeCount,
    getDeleteAllCalls: () => deleteAllCalls,
    getAutoResponsePair: () => autoResponsePair,
    getAcceptedSockets: () => sockets,
  };
}

describe("SyncRoomDO", () => {
  const originalWsPair = (globalThis as Record<string, unknown>).WebSocketPair;
  const originalAutoPair = (globalThis as Record<string, unknown>)
    .WebSocketRequestResponsePair;
  const originalResponse = globalThis.Response;

  beforeEach(() => {
    (globalThis as Record<string, unknown>).WebSocketPair = FakeWebSocketPair;
    (globalThis as Record<string, unknown>).WebSocketRequestResponsePair =
      FakeWebSocketRequestResponsePair;
    // Node's native Response rejects status 101; allow 101 for Workers WS upgrade tests.
    class WorkersResponse extends originalResponse {
      readonly webSocket: WebSocket | null = null;
      constructor(
        body?: BodyInit | null,
        init?: ResponseInit & { webSocket?: WebSocket | null },
      ) {
        if (init?.status === 101) {
          super(null, { status: 200 });
          Object.defineProperty(this, "status", { value: 101 });
          this.webSocket = init.webSocket ?? null;
          return;
        }
        super(body, init);
      }
    }
    globalThis.Response = WorkersResponse as typeof Response;
  });

  afterEach(() => {
    (globalThis as Record<string, unknown>).WebSocketPair = originalWsPair;
    (globalThis as Record<string, unknown>).WebSocketRequestResponsePair =
      originalAutoPair;
    globalThis.Response = originalResponse;
    vi.restoreAllMocks();
  });

  async function initRoom(
    clock: { now: number },
    config: Record<string, unknown> = {},
  ) {
    const fake = createFakeDoState();
    const roomId = generateRoomId();
    const token = generateControlToken();
    const tokenHash = await sha256Hex(token);
    const room = new SyncRoomDO(fake.ctx, {}, () => clock.now);
    const res = await room.fetch(
      new Request("https://sync-do.internal/internal/init", {
        method: "POST",
        body: JSON.stringify({ roomId, controlTokenHash: tokenHash, config }),
      }),
    );
    expect(res.status).toBe(201);
    return { fake, room, roomId, token, tokenHash };
  }

  it("configures WebSocket Hibernation auto-response ping -> pong and never writes on 404 snapshot", async () => {
    const fake = createFakeDoState();
    const room = new SyncRoomDO(fake.ctx, {}, () => 1_700_000_000_000);
    expect(fake.getAutoResponsePair()).toEqual({
      request: "ping",
      response: "pong",
    });

    const missing = await room.fetch(
      new Request("https://sync-do.internal/internal/snapshot"),
    );
    expect(missing.status).toBe(404);
    expect(fake.getWriteCount()).toBe(0);
    expect(fake.getAlarmAt()).toBeNull();
  });

  it("stores only controlToken SHA-256 hash and enforces auth on commands", async () => {
    const clock = { now: 1_700_000_000_000 };
    const { fake, room, token, tokenHash } = await initRoom(clock);

    expect(fake.getStoredRow()?.control_token_hash).toBe(tokenHash);
    expect(JSON.stringify(fake.getStoredRow())).not.toContain(token);

    const noAuth = await room.fetch(
      new Request("https://sync-do.internal/internal/command", {
        method: "POST",
        body: JSON.stringify({ type: "start" }),
      }),
    );
    expect(noAuth.status).toBe(401);

    const badAuth = await room.fetch(
      new Request("https://sync-do.internal/internal/command", {
        method: "POST",
        headers: { Authorization: `Bearer ${generateControlToken()}` },
        body: JSON.stringify({ type: "start" }),
      }),
    );
    expect(badAuth.status).toBe(401);
  });

  it("executes full state machine: start, adjust_time while running, overtime, pause, set_message, reset clearing message", async () => {
    const clock = { now: 1_000_000 };
    const { room, token } = await initRoom(clock, {
      durationSeconds: 60,
      warningSeconds: 20,
      overtimeEnabled: true,
      initialMessage: "Get ready",
    });

    const sendCmd = async (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );

    // Start at t = 1_000_000
    let res = await sendCmd({ type: "start" });
    let body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.status).toBe("running");
    expect(body.state.revision).toBe(2);

    // Advance 30s, then +60s while still running
    clock.now += 30_000;
    res = await sendCmd({
      type: "adjust_time",
      deltaSeconds: 60,
      commandId: "cmd_1234567890abcdef",
    });
    body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.status).toBe("running");
    expect(body.state.remainingMsAtAnchor).toBe(90_000);
    expect(body.state.revision).toBe(3);

    // Duplicate commandId must NOT add another 60s
    const dupRes = await sendCmd({
      type: "adjust_time",
      deltaSeconds: 60,
      commandId: "cmd_1234567890abcdef",
    });
    const dupBody = (await dupRes.json()) as {
      state: RoomSnapshot;
      deduped: boolean;
    };
    expect(dupBody.deduped).toBe(true);
    expect(dupBody.state.remainingMsAtAnchor).toBe(90_000);
    expect(dupBody.state.revision).toBe(3);

    // Optimistic concurrency conflict returns 409
    const conflict = await sendCmd({
      type: "set_message",
      text: "Wrap up",
      expectedRevision: 1,
    });
    expect(conflict.status).toBe(409);

    // Advance 100s (10s overtime), pause freezes -10_000ms
    clock.now += 100_000;
    res = await sendCmd({ type: "pause" });
    body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.status).toBe("paused");
    expect(body.state.remainingMsAtAnchor).toBe(-10_000);

    // Send message then reset (default clears message)
    await sendCmd({ type: "set_message", text: "2 min to Q&A" });
    res = await sendCmd({ type: "reset" });
    body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.status).toBe("idle");
    expect(body.state.remainingMsAtAnchor).toBe(60_000);
    expect(body.state.message).toBe("");
    expect(body.state.messageVisible).toBe(false);

    // Reset with clearMessage: false keeps cue
    await sendCmd({ type: "set_message", text: "Keep this cue" });
    res = await sendCmd({ type: "reset", clearMessage: false });
    body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.message).toBe("Keep this cue");
    expect(body.state.messageVisible).toBe(true);
  });

  it("uses ctx.acceptWebSocket (never server.accept), enforces 32 display + 8 controller caps, and broadcasts presence only to authed controllers", async () => {
    const clock = { now: 5_000_000 };
    const { fake, room, token } = await initRoom(clock);

    const connectWs = (role: "display" | "controller") =>
      room.fetch(
        new Request(`https://sync-do.internal/internal/ws?role=${role}`, {
          headers: { Upgrade: "websocket" },
        }),
      );

    // Connect 1 controller and authenticate over WSS frame
    const ctrlRes = await connectWs("controller");
    expect(ctrlRes.status).toBe(101);
    const ctrlServer = fake.getAcceptedSockets()[0].ws;
    expect(ctrlServer.acceptCalled).toBe(false);

    // Reject oversized frame
    await room.webSocketMessage(ctrlServer as unknown as WebSocket, "x".repeat(3000));
    expect(ctrlServer.sent.at(-1)).toContain("frame_too_large");

    // Authenticate controller
    await room.webSocketMessage(
      ctrlServer as unknown as WebSocket,
      JSON.stringify({ type: "auth", token }),
    );
    expect(ctrlServer.sent.some((m) => m.includes('"type":"auth_ok"'))).toBe(true);

    // Connect 32 displays -> all succeed, 33rd returns 429
    for (let i = 0; i < MAX_DISPLAY_SOCKETS; i += 1) {
      const res = await connectWs("display");
      expect(res.status).toBe(101);
    }
    const overflowDisplay = await connectWs("display");
    expect(overflowDisplay.status).toBe(429);

    // Controllers still have reserved slots (7 more authenticated up to 8 total)
    for (let i = 1; i < MAX_CONTROLLER_SOCKETS; i += 1) {
      const res = await connectWs("controller");
      expect(res.status).toBe(101);
      const ctrlWs = fake.getAcceptedSockets().at(-1)!.ws;
      await room.webSocketMessage(
        ctrlWs as unknown as WebSocket,
        JSON.stringify({ type: "auth", token }),
      );
    }
    const overflowCtrl = await connectWs("controller");
    expect(overflowCtrl.status).toBe(429);

    // Display sockets never receive presence spam
    const firstDisplay = fake.getAcceptedSockets()[1].ws;
    expect(firstDisplay.sent.some((m) => m.includes('"type":"presence"'))).toBe(false);
    // Authed controller received presence updates with displays=32
    expect(ctrlServer.sent.at(-1)).toContain('"displays":32');

    // Closing a display updates controller presence to 31
    await room.webSocketClose(firstDisplay as unknown as WebSocket, 1000, "done");
    expect(ctrlServer.sent.at(-1)).toContain('"displays":31');
  });

  it("[P0-1] prevents TOCTOU lost updates under concurrent Promise.all commands (+1m/+1m and start/set_message)", async () => {
    const clock = { now: 2_000_000 };
    const { room, token } = await initRoom(clock, { durationSeconds: 60 });

    const cmd = (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );

    // Concurrent +1m and +1m must accumulate to +120s (180s total) across two revisions
    const [r1, r2] = await Promise.all([
      cmd({ type: "adjust_time", deltaSeconds: 60 }),
      cmd({ type: "adjust_time", deltaSeconds: 60 }),
    ]);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    const snapAfterAdjust = (await (
      await room.fetch(new Request("https://sync-do.internal/internal/snapshot"))
    ).json()) as { state: RoomSnapshot };
    expect(snapAfterAdjust.state.remainingMsAtAnchor).toBe(180_000);
    expect(snapAfterAdjust.state.revision).toBe(3);

    // Concurrent start + set_message must keep status="running" AND preserve message
    const [r3, r4] = await Promise.all([
      cmd({ type: "start" }),
      cmd({ type: "set_message", text: "Speak louder" }),
    ]);
    expect(r3.status).toBe(200);
    expect(r4.status).toBe(200);
    const snapAfterStartMsg = (await (
      await room.fetch(new Request("https://sync-do.internal/internal/snapshot"))
    ).json()) as { state: RoomSnapshot };
    expect(snapAfterStartMsg.state.status).toBe("running");
    expect(snapAfterStartMsg.state.message).toBe("Speak louder");
    expect(snapAfterStartMsg.state.revision).toBe(5);
  });

  it("[P1-2] evicts unauthenticated controller sockets when full so a legitimate controller can connect and auth", async () => {
    const clock = { now: 3_000_000 };
    const { fake, room, token } = await initRoom(clock);

    // Fill all 8 controller slots with unauthenticated sockets
    for (let i = 0; i < MAX_CONTROLLER_SOCKETS; i += 1) {
      clock.now += 1000;
      const res = await room.fetch(
        new Request("https://sync-do.internal/internal/ws?role=controller", {
          headers: { Upgrade: "websocket" },
        }),
      );
      expect(res.status).toBe(101);
    }

    // 9th legitimate controller evicts oldest unauthed socket and authenticates cleanly
    clock.now += 15_000;
    const ninth = await room.fetch(
      new Request("https://sync-do.internal/internal/ws?role=controller", {
        headers: { Upgrade: "websocket" },
      }),
    );
    expect(ninth.status).toBe(101);
    expect(fake.getAcceptedSockets()[0].ws.closed).toEqual({
      code: 4001,
      reason: "auth_timeout",
    });

    const ninthServer = fake.getAcceptedSockets().at(-1)!.ws;
    await room.webSocketMessage(
      ninthServer as unknown as WebSocket,
      JSON.stringify({ type: "auth", token }),
    );
    expect(ninthServer.sent.some((m) => m.includes('"type":"auth_ok"'))).toBe(true);
  });

  it("[P1-3] handles reserved close code 1006 and CLOSING readyState accurately when computing presence", async () => {
    const clock = { now: 4_000_000 };
    const { fake, room, token } = await initRoom(clock);

    await room.fetch(
      new Request("https://sync-do.internal/internal/ws?role=controller", {
        headers: { Upgrade: "websocket" },
      }),
    );
    const ctrlWs = fake.getAcceptedSockets()[0].ws;
    await room.webSocketMessage(
      ctrlWs as unknown as WebSocket,
      JSON.stringify({ type: "auth", token }),
    );

    await room.fetch(
      new Request("https://sync-do.internal/internal/ws?role=display", {
        headers: { Upgrade: "websocket" },
      }),
    );
    const displayWs = fake.getAcceptedSockets()[1].ws;
    expect(ctrlWs.sent.at(-1)).toContain('"displays":1');

    // Simulate abnormal network drop: readyState=CLOSING (2) + reserved close code 1006
    displayWs.readyState = 2;
    await room.webSocketClose(displayWs as unknown as WebSocket, 1006, "abnormal");
    expect(displayWs.closed).toEqual({ code: 1000, reason: "closed" });
    expect(ctrlWs.sent.at(-1)).toContain('"displays":0');
  });

  it("[P2-3] re-anchors at 00:00 when enabling overtime after running past zero with overtime disabled", async () => {
    const clock = { now: 6_000_000 };
    const { room, token } = await initRoom(clock, {
      durationSeconds: 30,
      overtimeEnabled: false,
    });
    const cmd = (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );

    await cmd({ type: "start" });
    // Advance 5 minutes past zero while overtimeEnabled is false
    clock.now += 330_000;
    const res = await cmd({ type: "update_settings", overtimeEnabled: true });
    const body = (await res.json()) as { state: RoomSnapshot };
    expect(body.state.overtimeEnabled).toBe(true);
    expect(body.state.remainingMsAtAnchor).toBe(0);
    expect(body.state.anchorServerMs).toBe(clock.now);
  });

  it("enforces 7-day sliding TTL + 30-day absolute cap and deletes storage on alarm()", async () => {
    const day = 24 * 60 * 60 * 1000;
    const start = 10_000_000;
    const clock = { now: start };
    const { fake, room, token } = await initRoom(clock);

    expect(fake.getAlarmAt()).toBe(start + INACTIVITY_TTL_MS);

    // Keep room active every 5 days until day 25, where 25 + 7 > 30 so it caps at day 30
    for (const activeDay of [5, 10, 15, 20, 25]) {
      clock.now = start + activeDay * day;
      const cmdRes = await room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ type: "set_message", text: `Day ${activeDay}` }),
        }),
      );
      expect(cmdRes.status).toBe(200);
    }
    expect(fake.getAlarmAt()).toBe(start + MAX_LIFETIME_MS);

    // Firing alarm early reschedules without deleting
    clock.now = start + 29 * day;
    await room.alarm();
    expect(fake.getDeleteAllCalls()).toBe(0);

    // Firing alarm at expiry deletes all storage and room returns 404
    clock.now = start + MAX_LIFETIME_MS;
    await room.alarm();
    expect(fake.getDeleteAllCalls()).toBe(1);

    const after = await room.fetch(
      new Request("https://sync-do.internal/internal/snapshot"),
    );
    expect(after.status).toBe(404);
  });

  it("supports subathon >24h accumulation (36h, 100h, 720h), rapid add/subtract, and optional cap enforcement", async () => {
    const clock = { now: 20_000_000 };
    const { room, token } = await initRoom(clock, {
      roomMode: "subathon",
      durationSeconds: 24 * 3600, // 24:00:00
      capSeconds: 36 * 3600, // 36:00:00 cap
      overtimeEnabled: false,
      warningSeconds: 0,
    });
    const cmd = (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );

    await cmd({ type: "start" });

    // Rapid mod additions: +1h, +30m, +10m, +5m, +1m = +1h 46m -> 25:46:00
    for (const delta of [3600, 1800, 600, 300, 60]) {
      const res = await cmd({ type: "adjust_time", deltaSeconds: delta });
      expect(res.status).toBe(200);
    }
    const snap1 = (await (
      await room.fetch(new Request("https://sync-do.internal/internal/snapshot"))
    ).json()) as { state: RoomSnapshot };
    expect(snap1.state.roomMode).toBe("subathon");
    expect(snap1.state.remainingMsAtAnchor).toBe((25 * 3600 + 46 * 60) * 1000);

    // Subtract 16 minutes -> 25:30:00
    const subRes = await cmd({ type: "adjust_time", deltaSeconds: -960 });
    const subBody = (await subRes.json()) as {
      state: RoomSnapshot;
      capHit?: boolean;
    };
    expect(subBody.capHit).toBeUndefined();
    expect(subBody.state.remainingMsAtAnchor).toBe((25 * 3600 + 30 * 60) * 1000);

    // Adding +12h exceeds 36h cap -> truncates to 36:00:00 and reports capHit: true
    const cappedRes = await cmd({ type: "adjust_time", deltaSeconds: 12 * 3600 });
    const cappedBody = (await cappedRes.json()) as {
      state: RoomSnapshot;
      capHit?: boolean;
    };
    expect(cappedBody.capHit).toBe(true);
    expect(cappedBody.state.remainingMsAtAnchor).toBe(36 * 3600 * 1000);

    // Remove cap (capSeconds: null) and set the 720h maximum
    const uncapRes = await cmd({ type: "update_settings", capSeconds: null });
    const uncapBody = (await uncapRes.json()) as { state: RoomSnapshot };
    expect(uncapBody.state.capMs).toBeNull();

    const set720h = await cmd({
      type: "set_duration",
      durationSeconds: 720 * 3600,
      restart: true,
    });
    const set720hBody = (await set720h.json()) as { state: RoomSnapshot };
    expect(set720hBody.state.remainingMsAtAnchor).toBe(720 * 3600 * 1000);

    // Above 720h is rejected with 400, never clamped
    const tooLong = await cmd({ type: "set_duration", durationSeconds: 721 * 3600 });
    expect(tooLong.status).toBe(400);
    expect(((await tooLong.json()) as { error: string }).error).toBe("invalid_duration");

    // Setting a lower cap live clamps remaining time immediately
    const lowerCapRes = await cmd({
      type: "update_settings",
      capSeconds: 100 * 3600,
    });
    const lowerCapBody = (await lowerCapRes.json()) as {
      state: RoomSnapshot;
      capHit?: boolean;
    };
    expect(lowerCapBody.capHit).toBe(true);
    expect(lowerCapBody.state.capMs).toBe(100 * 3600 * 1000);
    expect(lowerCapBody.state.remainingMsAtAnchor).toBe(100 * 3600 * 1000);
  });

  it("keeps stage command limits strict: adjust over 1h and duration over 24h return 400", async () => {
    const clock = { now: 25_000_000 };
    const { room, token } = await initRoom(clock, { durationSeconds: 600 });
    const cmd = (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );
    const bigAdjust = await cmd({ type: "adjust_time", deltaSeconds: 3601 });
    expect(bigAdjust.status).toBe(400);
    expect(((await bigAdjust.json()) as { error: string }).error).toBe("invalid_delta_seconds");
    const longDuration = await cmd({ type: "set_duration", durationSeconds: 86_401 });
    expect(longDuration.status).toBe(400);
    expect(((await longDuration.json()) as { error: string }).error).toBe("invalid_duration");
    const ok = await cmd({ type: "adjust_time", deltaSeconds: 3600 });
    expect(ok.status).toBe(200);
    expect(((await ok.json()) as { state: RoomSnapshot }).state.remainingMsAtAnchor).toBe(
      (600 + 3600) * 1000,
    );
  });

  it("keeps a long running subathon alive past 7 idle days until its end plus 24h, at most 45 days", async () => {
    const DAY = 86_400_000;
    const clock = { now: 40_000_000 };
    const createdAt = clock.now;
    const { room, token } = await initRoom(clock, {
      roomMode: "subathon",
      durationSeconds: 300 * 3600,
    });
    const startRes = await room.fetch(
      new Request("https://sync-do.internal/internal/command", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "start" }),
      }),
    );
    const started = ((await startRes.json()) as { state: RoomSnapshot }).state;
    expect(started.expiresAt).toBe(createdAt + 300 * 3_600_000 + DAY);

    // Day 8 with no commands: alarm fires, room is not deleted
    clock.now = createdAt + 8 * DAY;
    await room.alarm();
    const day8 = await room.fetch(new Request("https://sync-do.internal/internal/snapshot"));
    expect(day8.status).toBe(200);

    // Day 8: switch to a 720h marathon and start it again
    const send = (payload: Record<string, unknown>) =>
      room.fetch(
        new Request("https://sync-do.internal/internal/command", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }),
      );
    const idleRes = await send({ type: "set_duration", durationSeconds: 720 * 3600, restart: true });
    // Restart leaves the clock idle: plain 7-day idle rule
    expect(((await idleRes.json()) as { state: RoomSnapshot }).state.expiresAt).toBe(
      clock.now + 7 * DAY,
    );
    const restarted = ((await (await send({ type: "start" })).json()) as { state: RoomSnapshot }).state;
    expect(restarted.expiresAt).toBe(clock.now + 30 * DAY + DAY);

    // Day 20: mods add 10 x 24h, so the projected end passes day 45; expiry is capped
    clock.now = createdAt + 20 * DAY;
    let latest = restarted;
    for (let i = 0; i < 10; i += 1) {
      const res = await send({ type: "adjust_time", deltaSeconds: 86_400 });
      expect(res.status).toBe(200);
      latest = ((await res.json()) as { state: RoomSnapshot }).state;
    }
    expect(latest.expiresAt).toBe(createdAt + 45 * DAY);

    // After day 45 the room expires
    clock.now = createdAt + 45 * DAY;
    await room.alarm();
    const gone = await room.fetch(new Request("https://sync-do.internal/internal/snapshot"));
    expect(gone.status).toBe(404);
  });

  it("maintains 100% backward compatibility with legacy pre-TM-12 stage room rows", async () => {
    const clock = { now: 30_000_000 };
    const fake = createFakeDoState();
    const token = generateControlToken();
    const tokenHash = await sha256Hex(token);
    const roomId = generateRoomId();

    // Seed a legacy row WITHOUT room_mode or cap_ms columns
    fake.seedLegacyRow({
      id: 1,
      room_id: roomId,
      control_token_hash: tokenHash,
      status: "idle",
      duration_ms: 900_000,
      anchor_server_ms: clock.now,
      remaining_ms_at_anchor: 900_000,
      warning_seconds: 120,
      overtime_enabled: 1,
      theme: "stage-dark",
      message: "Legacy cue",
      message_visible: 1,
      message_updated_at: clock.now,
      revision: 3,
      created_at: clock.now,
      last_activity_at: clock.now,
      expires_at: clock.now + INACTIVITY_TTL_MS,
    });

    const room = new SyncRoomDO(fake.ctx, {}, () => clock.now);
    const snapRes = await room.fetch(
      new Request("https://sync-do.internal/internal/snapshot"),
    );
    expect(snapRes.status).toBe(200);
    // GET snapshot on legacy row still performs ZERO SQL writes
    expect(fake.getWriteCount()).toBe(0);
    const snapBody = (await snapRes.json()) as { state: RoomSnapshot };
    expect(snapBody.state.roomMode).toBe("stage");
    expect(snapBody.state.capMs).toBeNull();
    expect(snapBody.state.message).toBe("Legacy cue");

    // Sending a command migrates schema smoothly and starts the legacy room
    const startRes = await room.fetch(
      new Request("https://sync-do.internal/internal/command", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "start" }),
      }),
    );
    expect(startRes.status).toBe(200);
    const startBody = (await startRes.json()) as { state: RoomSnapshot };
    expect(startBody.state.status).toBe("running");
    expect(startBody.state.roomMode).toBe("stage");
    expect(startBody.state.capMs).toBeNull();
  });
});
