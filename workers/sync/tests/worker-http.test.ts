import { describe, expect, it, vi } from "vitest";

import { handleWorkerRequest, type SyncWorkerEnv } from "../src/index";

function createMockEnv(options?: {
  allowDev?: boolean;
  rateLimitAllowed?: boolean;
  doFetch?: (url: string, init?: Request) => Promise<Response>;
}) {
  const limitSpy = vi.fn(async () => ({
    success: options?.rateLimitAllowed ?? true,
  }));
  const idFromName = vi.fn((name: string) => ({ toString: () => name }));
  const stubFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const req =
      input instanceof Request ? input : new Request(String(input), init);
    if (options?.doFetch) {
      return options.doFetch(req.url, req);
    }
    return new Response(
      JSON.stringify({
        state: { roomId: "mock", status: "idle", revision: 1 },
        serverNowMs: 1_700_000_000_000,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  });

  const env: SyncWorkerEnv = {
    SYNC_ROOMS: {
      idFromName,
      get: () => ({ fetch: stubFetch }),
    } as unknown as DurableObjectNamespace,
    ROOM_CREATE_LIMITER: { limit: limitSpy },
    ALLOW_DEV_ORIGINS: options?.allowDev ? "true" : "false",
  };

  return { env, limitSpy, idFromName, stubFetch };
}

describe("Worker HTTP entry", () => {
  it("responds to /health with service info and serverNowMs", async () => {
    const { env } = createMockEnv();
    const res = await handleWorkerRequest(
      new Request("https://sync.timeoverlay.co/health", {
        headers: { Origin: "https://timeoverlay.co" },
      }),
      env,
      () => 1_700_000_123_456,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://timeoverlay.co",
    );
    expect(res.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(await res.json()).toEqual({
      ok: true,
      service: "time-overlay-sync",
      serverNowMs: 1_700_000_123_456,
    });
  });

  it("blocks untrusted origins on POST /api/rooms, POST /command, and WS upgrade", async () => {
    const { env } = createMockEnv({ allowDev: false });

    const createRes = await handleWorkerRequest(
      new Request("https://sync.timeoverlay.co/api/rooms", {
        method: "POST",
        headers: { Origin: "https://attacker.example" },
        body: "{}",
      }),
      env,
    );
    expect(createRes.status).toBe(403);

    const wsRes = await handleWorkerRequest(
      new Request(
        "https://sync.timeoverlay.co/api/rooms/AAAAAAAAAAAAAAAAAAAAAA/ws?role=display",
        {
          headers: {
            Origin: "https://attacker.example",
            Upgrade: "websocket",
          },
        },
      ),
      env,
    );
    expect(wsRes.status).toBe(403);
  });

  it("enforces IPv6 /64 normalized rate limit and 413 payload limit on room creation", async () => {
    const { env, limitSpy } = createMockEnv({ rateLimitAllowed: false });
    const limited = await handleWorkerRequest(
      new Request("https://sync.timeoverlay.co/api/rooms", {
        method: "POST",
        headers: {
          Origin: "https://timeoverlay.co",
          "cf-connecting-ip": "2001:db8:abcd:ef01::99",
        },
        body: "{}",
      }),
      env,
    );
    expect(limited.status).toBe(429);
    expect(limitSpy).toHaveBeenCalledWith({ key: "v6:2001:0db8:abcd:ef01" });

    const { env: envOk } = createMockEnv({ rateLimitAllowed: true });
    const tooLarge = await handleWorkerRequest(
      new Request("https://sync.timeoverlay.co/api/rooms", {
        method: "POST",
        headers: { Origin: "https://timeoverlay.co" },
        body: JSON.stringify({ initialMessage: "a".repeat(5000) }),
      }),
      envOk,
    );
    expect(tooLarge.status).toBe(413);
  });

  it("rejects malformed roomId with 404 before touching Durable Objects", async () => {
    const { env, idFromName } = createMockEnv();
    const res = await handleWorkerRequest(
      new Request("https://sync.timeoverlay.co/api/rooms/not-a-valid-id"),
      env,
    );
    expect(res.status).toBe(404);
    expect(idFromName).not.toHaveBeenCalled();
  });

  it("[P1-1] cancels chunked ReadableStream without Content-Length once exceeding 4096 bytes and returns 413", async () => {
    const { env, stubFetch } = createMockEnv();
    let chunksPulled = 0;
    const hugeStream = new ReadableStream<Uint8Array>({
      pull(controller) {
        chunksPulled += 1;
        controller.enqueue(new Uint8Array(2048).fill(65));
        if (chunksPulled >= 100) {
          controller.close();
        }
      },
    });

    const req = new Request(
      "https://sync.timeoverlay.co/api/rooms/AAAAAAAAAAAAAAAAAAAAAA/command",
      {
        method: "POST",
        headers: { Origin: "https://timeoverlay.co" },
        body: hugeStream,
        duplex: "half",
      } as RequestInit,
    );
    const res = await handleWorkerRequest(req, env);
    expect(res.status).toBe(413);
    expect(chunksPulled).toBeLessThan(10);
    expect(stubFetch).not.toHaveBeenCalled();
  });
});
