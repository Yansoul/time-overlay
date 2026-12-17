import { fetchSyncSnapshot, getSyncWsOrigin, SyncApiError } from "./api";
import type { RoomPresence, RoomSnapshot } from "./types";

export type SyncConnectionState = "connecting" | "live" | "reconnecting" | "offline";

export type SyncRttMeasurement = {
  requestStartPerfMs: number;
  responsePerfMs: number;
};

export type SyncWsClientCallbacks = {
  onSnapshot: (
    state: RoomSnapshot,
    serverNowMs: number,
    rtt: SyncRttMeasurement | null,
  ) => void;
  onPresence?: (presence: RoomPresence) => void;
  onConnectionChange: (state: SyncConnectionState) => void;
  onClockSample: (
    serverNowMs: number,
    requestStartPerfMs: number,
    responsePerfMs: number,
  ) => void;
  onRoomNotFound: () => void;
  onUnauthorized?: () => void;
};

export type SyncWsClientOptions = {
  roomId: string;
  role: "display" | "controller";
  controlToken?: string | null;
  callbacks: SyncWsClientCallbacks;
};

const KEEPALIVE_INTERVAL_MS = 25_000;
const STALE_PONG_THRESHOLD_MS = 45_000;
const BACKOFF_STEPS_MS = [1_000, 2_000, 4_000, 8_000, 15_000] as const;

export function createSyncWsClient(options: SyncWsClientOptions): {
  start: () => void;
  resyncNow: () => void;
  stop: () => void;
} {
  let disposed = false;
  let ws: WebSocket | null = null;
  let reconnectTimer: number | null = null;
  let keepaliveTimer: number | null = null;
  let attempt = 0;
  let lastPongAt = 0;
  let highestRevision = 0;
  let snapshotInFlight = false;

  const { roomId, role, controlToken, callbacks } = options;

  const clearTimers = () => {
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (keepaliveTimer !== null) {
      window.clearInterval(keepaliveTimer);
      keepaliveTimer = null;
    }
  };

  const applySnapshot = (
    state: RoomSnapshot,
    serverNowMs: number,
    rtt: SyncRttMeasurement | null,
  ) => {
    if (state.revision < highestRevision) {
      return;
    }
    highestRevision = state.revision;
    callbacks.onSnapshot(state, serverNowMs, rtt);
  };

  const pullSnapshot = async () => {
    if (disposed || snapshotInFlight) {
      return;
    }
    snapshotInFlight = true;
    try {
      const { data, requestStartPerfMs, responsePerfMs } = await fetchSyncSnapshot(roomId);
      if (disposed) {
        return;
      }
      applySnapshot(data.state, data.serverNowMs, {
        requestStartPerfMs,
        responsePerfMs,
      });
      callbacks.onPresence?.(data.presence);
    } catch (error) {
      if (disposed) {
        return;
      }
      if (error instanceof SyncApiError && error.status === 404) {
        stop();
        callbacks.onRoomNotFound();
      }
    } finally {
      snapshotInFlight = false;
    }
  };

  const scheduleReconnect = () => {
    if (disposed) {
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      callbacks.onConnectionChange("offline");
      return;
    }
    callbacks.onConnectionChange("reconnecting");
    const baseDelay =
      BACKOFF_STEPS_MS[Math.min(attempt, BACKOFF_STEPS_MS.length - 1)];
    const jitter = Math.round(Math.random() * 400);
    attempt += 1;
    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = null;
      connectWs();
    }, baseDelay + jitter);
  };

  const closeCurrentSocket = () => {
    if (!ws) {
      return;
    }
    const current = ws;
    ws = null;
    current.onopen = null;
    current.onmessage = null;
    current.onclose = null;
    current.onerror = null;
    try {
      current.close(1000, "reconnect");
    } catch {
      // Ignore.
    }
  };

  const connectWs = () => {
    if (disposed) {
      return;
    }
    clearTimers();
    closeCurrentSocket();

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      callbacks.onConnectionChange("offline");
      return;
    }

    const wsUrl = `${getSyncWsOrigin()}/api/rooms/${encodeURIComponent(roomId)}/ws?role=${role}`;
    let socket: WebSocket;
    try {
      socket = new WebSocket(wsUrl);
    } catch {
      scheduleReconnect();
      return;
    }
    ws = socket;

    socket.onopen = () => {
      if (disposed || ws !== socket) {
        return;
      }
      attempt = 0;
      lastPongAt = performance.now();
      callbacks.onConnectionChange("live");

      // Authenticate controller over encrypted WSS frame (never in URL).
      if (role === "controller" && controlToken) {
        socket.send(JSON.stringify({ type: "auth", token: controlToken }));
      }
      // Single clock calibration probe on connect.
      socket.send(
        JSON.stringify({ type: "sync_ping", clientSendMs: performance.now() }),
      );

      // Zero-wake edge auto-response keepalive ("ping" -> "pong").
      keepaliveTimer = window.setInterval(() => {
        if (disposed || ws !== socket || socket.readyState !== WebSocket.OPEN) {
          return;
        }
        if (performance.now() - lastPongAt > STALE_PONG_THRESHOLD_MS) {
          connectWs();
          return;
        }
        try {
          socket.send("ping");
        } catch {
          connectWs();
        }
      }, KEEPALIVE_INTERVAL_MS);
    };

    socket.onmessage = (event) => {
      if (disposed || ws !== socket) {
        return;
      }
      const receivedPerfMs = performance.now();
      if (event.data === "pong") {
        lastPongAt = receivedPerfMs;
        return;
      }
      if (typeof event.data !== "string") {
        return;
      }
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(event.data) as Record<string, unknown>;
      } catch {
        return;
      }

      if (msg.type === "snapshot" || msg.type === "state") {
        const state = msg.state as RoomSnapshot;
        const serverNowMs = Number(msg.serverNowMs);
        if (state && Number.isFinite(serverNowMs)) {
          // Unidirectional WS pushes carry no RTT measurement; pass null so
          // SyncClock only seeds if unanchored and never poisons bestRttMs.
          applySnapshot(state, serverNowMs, null);
        }
        return;
      }

      if (msg.type === "sync_pong") {
        const clientSendMs = Number(msg.clientSendMs);
        const serverNowMs = Number(msg.serverNowMs);
        if (Number.isFinite(clientSendMs) && Number.isFinite(serverNowMs)) {
          lastPongAt = receivedPerfMs;
          callbacks.onClockSample(serverNowMs, clientSendMs, receivedPerfMs);
          callbacks.onConnectionChange("live");
        }
        return;
      }

      if (msg.type === "presence" || msg.type === "auth_ok") {
        const displays = Number(msg.displays);
        const controllers = Number(msg.controllers);
        if (Number.isFinite(displays) && Number.isFinite(controllers)) {
          callbacks.onPresence?.({ displays, controllers });
        }
      }
    };

    socket.onclose = (event) => {
      if (disposed || ws !== socket) {
        return;
      }
      clearTimers();
      ws = null;
      if (event.code === 4004) {
        stop();
        callbacks.onRoomNotFound();
        return;
      }
      if (event.code === 4001) {
        stop();
        callbacks.onUnauthorized?.();
        return;
      }
      scheduleReconnect();
    };

    socket.onerror = () => {
      // onclose handles reconnect.
    };
  };

  const resyncNow = () => {
    if (disposed) {
      return;
    }
    void pullSnapshot();
    const isStale =
      !ws ||
      ws.readyState !== WebSocket.OPEN ||
      performance.now() - lastPongAt > STALE_PONG_THRESHOLD_MS;
    if (!ws || isStale) {
      attempt = 0;
      connectWs();
    } else {
      try {
        ws.send(
          JSON.stringify({ type: "sync_ping", clientSendMs: performance.now() }),
        );
      } catch {
        connectWs();
      }
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      resyncNow();
    }
  };

  const handlePageShow = (event: PageTransitionEvent) => {
    if (event.persisted) {
      resyncNow();
    }
  };

  const handleOnline = () => {
    if (disposed) {
      return;
    }
    // Always re-establish WebSocket after an offline event so zombie TCP
    // sockets do not linger and connection state returns to "live" promptly.
    attempt = 0;
    void pullSnapshot();
    connectWs();
  };

  const handleOffline = () => {
    callbacks.onConnectionChange("offline");
  };

  const start = () => {
    if (disposed) {
      return;
    }
    callbacks.onConnectionChange("connecting");
    // Parallel HTTP snapshot + WS connect so first arrival paints (~120-250ms in OBS).
    void pullSnapshot();
    connectWs();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
  };

  const stop = () => {
    if (disposed) {
      return;
    }
    disposed = true;
    clearTimers();
    closeCurrentSocket();
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("pageshow", handlePageShow);
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };

  return { start, resyncNow, stop };
}
