import { buildCorsHeaders, isAllowedOrigin, jsonResponse } from "./cors";
import { generateControlToken, generateRoomId, sha256Hex } from "./crypto";
import {
  isValidRoomId,
  MAX_REQUEST_BODY_BYTES,
  parseCreateRoomPayload,
} from "./protocol";
import { normalizeClientIpKey, type RateLimitBinding } from "./rate-limit";
import { SyncRoomDO } from "./room-do";

export { SyncRoomDO };

export interface SyncWorkerEnv {
  SYNC_ROOMS: DurableObjectNamespace;
  ROOM_CREATE_LIMITER?: RateLimitBinding;
  ALLOW_DEV_ORIGINS?: string;
}

const ROOM_SNAPSHOT_PATH = /^\/api\/rooms\/([A-Za-z0-9_-]+)$/;
const ROOM_COMMAND_PATH = /^\/api\/rooms\/([A-Za-z0-9_-]+)\/command$/;
const ROOM_WS_PATH = /^\/api\/rooms\/([A-Za-z0-9_-]+)\/ws$/;

function isDevOriginAllowed(env: SyncWorkerEnv): boolean {
  return env.ALLOW_DEV_ORIGINS === "true";
}

function withCorsHeaders(
  response: Response,
  origin: string | null,
  allowDevOrigins: boolean,
): Response {
  const headers = buildCorsHeaders(origin, allowDevOrigins);
  response.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "content-type" ||
      lower === "retry-after"
    ) {
      headers.set(key, value);
    }
  });
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function readLimitedText(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false }> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { ok: false };
    }
  }
  if (!request.body) {
    return { ok: true, text: "" };
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value) {
        continue;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(merged) };
}

export async function handleWorkerRequest(
  request: Request,
  env: SyncWorkerEnv,
  nowFn: () => number = () => Date.now(),
): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const allowDev = isDevOriginAllowed(env);

  if (request.method === "OPTIONS") {
    if (origin && !isAllowedOrigin(origin, allowDev)) {
      return jsonResponse({ error: "forbidden_origin" }, 403, null, allowDev);
    }
    return new Response(null, {
      status: 204,
      headers: buildCorsHeaders(origin, allowDev),
    });
  }

  if (request.method === "GET" && url.pathname === "/health") {
    return jsonResponse(
      {
        ok: true,
        service: "time-overlay-sync",
        serverNowMs: nowFn(),
      },
      200,
      origin,
      allowDev,
    );
  }

  // POST /api/rooms -> create room
  if (request.method === "POST" && url.pathname === "/api/rooms") {
    if (origin && !isAllowedOrigin(origin, allowDev)) {
      return jsonResponse({ error: "forbidden_origin" }, 403, null, allowDev);
    }

    if (env.ROOM_CREATE_LIMITER) {
      const ipKey = normalizeClientIpKey(request.headers.get("cf-connecting-ip"));
      const outcome = await env.ROOM_CREATE_LIMITER.limit({ key: ipKey });
      if (!outcome.success) {
        return jsonResponse(
          { error: "rate_limited" },
          429,
          origin,
          allowDev,
          { "Retry-After": "60" },
        );
      }
    }

    const limited = await readLimitedText(request, MAX_REQUEST_BODY_BYTES);
    if (!limited.ok) {
      return jsonResponse({ error: "payload_too_large" }, 413, origin, allowDev);
    }

    let rawConfig: unknown = undefined;
    if (limited.text.trim().length > 0) {
      try {
        rawConfig = JSON.parse(limited.text);
      } catch {
        return jsonResponse({ error: "invalid_json" }, 400, origin, allowDev);
      }
    }

    const parsedConfig = parseCreateRoomPayload(rawConfig);
    if (!parsedConfig.ok) {
      return jsonResponse({ error: parsedConfig.error }, 400, origin, allowDev);
    }

    const roomId = generateRoomId();
    const controlToken = generateControlToken();
    const controlTokenHash = await sha256Hex(controlToken);

    const stub = env.SYNC_ROOMS.get(env.SYNC_ROOMS.idFromName(roomId));
    const initResponse = await stub.fetch("https://sync-do.internal/internal/init", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId,
        controlTokenHash,
        config: parsedConfig.data,
      }),
    });

    if (!initResponse.ok) {
      return withCorsHeaders(initResponse, origin, allowDev);
    }

    const initBody = (await initResponse.json()) as {
      state: unknown;
      serverNowMs: number;
    };

    return jsonResponse(
      {
        roomId,
        controlToken,
        state: initBody.state,
        serverNowMs: initBody.serverNowMs,
      },
      201,
      origin,
      allowDev,
    );
  }

  // GET /api/rooms/:roomId -> public read-only snapshot
  const snapshotMatch = url.pathname.match(ROOM_SNAPSHOT_PATH);
  if (request.method === "GET" && snapshotMatch) {
    const roomId = snapshotMatch[1];
    if (!isValidRoomId(roomId)) {
      return jsonResponse({ error: "room_not_found" }, 404, origin, allowDev);
    }
    const stub = env.SYNC_ROOMS.get(env.SYNC_ROOMS.idFromName(roomId));
    const doResponse = await stub.fetch("https://sync-do.internal/internal/snapshot");
    return withCorsHeaders(doResponse, origin, allowDev);
  }

  // POST /api/rooms/:roomId/command -> authenticated control command
  const commandMatch = url.pathname.match(ROOM_COMMAND_PATH);
  if (request.method === "POST" && commandMatch) {
    if (origin && !isAllowedOrigin(origin, allowDev)) {
      return jsonResponse({ error: "forbidden_origin" }, 403, null, allowDev);
    }
    const roomId = commandMatch[1];
    if (!isValidRoomId(roomId)) {
      return jsonResponse({ error: "room_not_found" }, 404, origin, allowDev);
    }

    const limited = await readLimitedText(request, MAX_REQUEST_BODY_BYTES);
    if (!limited.ok) {
      return jsonResponse({ error: "payload_too_large" }, 413, origin, allowDev);
    }

    const stub = env.SYNC_ROOMS.get(env.SYNC_ROOMS.idFromName(roomId));
    const forwardHeaders = new Headers({
      "Content-Type": "application/json",
    });
    const authHeader = request.headers.get("Authorization");
    if (authHeader) {
      forwardHeaders.set("Authorization", authHeader);
    }

    const doResponse = await stub.fetch("https://sync-do.internal/internal/command", {
      method: "POST",
      headers: forwardHeaders,
      body: limited.text,
    });
    return withCorsHeaders(doResponse, origin, allowDev);
  }

  // GET /api/rooms/:roomId/ws -> WebSocket upgrade
  const wsMatch = url.pathname.match(ROOM_WS_PATH);
  if (request.method === "GET" && wsMatch) {
    // Reject cross-origin WebSocket upgrades from untrusted origins.
    if (origin && !isAllowedOrigin(origin, allowDev)) {
      return jsonResponse({ error: "forbidden_origin" }, 403, null, allowDev);
    }
    const roomId = wsMatch[1];
    if (!isValidRoomId(roomId)) {
      return jsonResponse({ error: "room_not_found" }, 404, origin, allowDev);
    }
    const role = url.searchParams.get("role") === "controller" ? "controller" : "display";
    const stub = env.SYNC_ROOMS.get(env.SYNC_ROOMS.idFromName(roomId));
    const doUrl = new URL("https://sync-do.internal/internal/ws");
    doUrl.searchParams.set("role", role);
    const doResponse = await stub.fetch(
      new Request(doUrl.toString(), {
        method: "GET",
        headers: request.headers,
      }),
    );
    if (doResponse.status === 101) {
      return doResponse;
    }
    return withCorsHeaders(doResponse, origin, allowDev);
  }

  return jsonResponse({ error: "not_found" }, 404, origin, allowDev);
}

const worker: ExportedHandler<SyncWorkerEnv> = {
  fetch(request, env) {
    return handleWorkerRequest(request, env);
  },
};

export default worker;
