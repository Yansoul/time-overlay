import type {
  CommandResponse,
  CreateRoomRequest,
  CreateRoomResponse,
  RoomCommandPayload,
  SnapshotResponse,
} from "./types";

const DEFAULT_SYNC_API_ORIGIN = "https://sync.timeoverlay.co";
const COMMAND_TIMEOUT_MS = 8_000;
const CONTROL_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/;
const MAX_RATE_LIMIT_RETRIES = 3;
const MAX_RETRY_AFTER_MS = 2_000;

function waitForRetryAfter(header: string | null): Promise<void> {
  const seconds = Number(header);
  const delayMs =
    Number.isFinite(seconds) && seconds > 0
      ? Math.min(MAX_RETRY_AFTER_MS, seconds * 1000)
      : 1_000;
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

export class SyncApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "SyncApiError";
  }
}

export function getSyncApiOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SYNC_API_ORIGIN?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return DEFAULT_SYNC_API_ORIGIN;
}

export function getSyncWsOrigin(): string {
  const origin = getSyncApiOrigin();
  if (origin.startsWith("https://")) {
    return `wss://${origin.slice("https://".length)}`;
  }
  if (origin.startsWith("http://")) {
    return `ws://${origin.slice("http://".length)}`;
  }
  return origin;
}

export function generateCommandId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "");
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function buildDisplayUrl(origin: string, roomId: string): string {
  return `${origin.replace(/\/+$/, "")}/sync/display/${encodeURIComponent(roomId)}`;
}

export function buildObsDisplayUrl(origin: string, roomId: string): string {
  return `${buildDisplayUrl(origin, roomId)}?mode=transparent`;
}

export function buildControlUrl(
  origin: string,
  roomId: string,
  controlToken: string,
): string {
  return `${origin.replace(/\/+$/, "")}/sync/control/${encodeURIComponent(roomId)}#${controlToken}`;
}

/**
 * Masked representation safe to render in visible DOM inside Clarity-tracked
 * landing pages. Never contains the plaintext controlToken.
 */
export function maskControlUrlForDisplay(origin: string, roomId: string): string {
  const prefix = roomId.slice(0, 8);
  return `${origin.replace(/\/+$/, "")}/sync/control/${prefix}...#••••••••`;
}

export function readControlTokenFromHash(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1).trim() : hash.trim();
  if (!raw) {
    return null;
  }
  const candidate = raw.startsWith("token=") ? raw.slice("token=".length) : raw;
  return CONTROL_TOKEN_PATTERN.test(candidate) ? candidate : null;
}

async function parseError(response: Response): Promise<SyncApiError> {
  const fallback = `Request failed (${response.status})`;
  try {
    const body = (await response.json()) as { error?: string };
    const code = typeof body.error === "string" ? body.error : "request_failed";
    return new SyncApiError(code, response.status, code);
  } catch {
    return new SyncApiError(fallback, response.status, "request_failed");
  }
}

export async function createSyncRoom(
  input: CreateRoomRequest,
  signal?: AbortSignal,
): Promise<{ data: CreateRoomResponse; requestStartPerfMs: number; responsePerfMs: number }> {
  const requestStartPerfMs = performance.now();
  const response = await fetch(`${getSyncApiOrigin()}/api/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
    signal: signal ?? AbortSignal.timeout(COMMAND_TIMEOUT_MS),
  });
  const responsePerfMs = performance.now();
  if (!response.ok) {
    throw await parseError(response);
  }
  const data = (await response.json()) as CreateRoomResponse;
  return { data, requestStartPerfMs, responsePerfMs };
}

export async function fetchSyncSnapshot(
  roomId: string,
  signal?: AbortSignal,
): Promise<{ data: SnapshotResponse; requestStartPerfMs: number; responsePerfMs: number }> {
  const requestStartPerfMs = performance.now();
  const response = await fetch(
    `${getSyncApiOrigin()}/api/rooms/${encodeURIComponent(roomId)}`,
    {
      method: "GET",
      cache: "no-store",
      signal: signal ?? AbortSignal.timeout(COMMAND_TIMEOUT_MS),
    },
  );
  const responsePerfMs = performance.now();
  if (!response.ok) {
    throw await parseError(response);
  }
  const data = (await response.json()) as SnapshotResponse;
  return { data, requestStartPerfMs, responsePerfMs };
}

/**
 * Sends a control command over short HTTP POST with Authorization: Bearer.
 * Uses a stable commandId and performs 1 automatic retry on transient network
 * errors so mobile sleep/wake taps apply at most once and never get lost.
 */
export async function sendSyncCommand(
  roomId: string,
  controlToken: string,
  command: RoomCommandPayload,
): Promise<{ data: CommandResponse; requestStartPerfMs: number; responsePerfMs: number }> {
  const payload: RoomCommandPayload = {
    ...command,
    commandId: command.commandId ?? generateCommandId(),
  };

  let lastError: unknown;
  let rateLimitRetries = 0;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const requestStartPerfMs = performance.now();
    try {
      const response = await fetch(
        `${getSyncApiOrigin()}/api/rooms/${encodeURIComponent(roomId)}/command`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${controlToken}`,
          },
          body: JSON.stringify(payload),
          cache: "no-store",
          signal: AbortSignal.timeout(COMMAND_TIMEOUT_MS),
        },
      );
      const responsePerfMs = performance.now();
      if (!response.ok) {
        const error = await parseError(response);
        // The room's command bucket rejected this request before applying it,
        // so waiting and resending the same commandId cannot double-apply.
        // Rapid moderator taps must not be dropped on a short burst.
        if (response.status === 429 && rateLimitRetries < MAX_RATE_LIMIT_RETRIES) {
          rateLimitRetries += 1;
          attempt -= 1;
          await waitForRetryAfter(response.headers.get("Retry-After"));
          continue;
        }
        // Never retry deterministic 4xx failures.
        if (response.status >= 400 && response.status < 500) {
          throw error;
        }
        lastError = error;
        continue;
      }
      const data = (await response.json()) as CommandResponse;
      return { data, requestStartPerfMs, responsePerfMs };
    } catch (error) {
      if (error instanceof SyncApiError && error.status >= 400 && error.status < 500) {
        throw error;
      }
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new SyncApiError("network_error", 0, "network_error");
}
