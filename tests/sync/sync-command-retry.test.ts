import { afterEach, describe, expect, it, vi } from "vitest";

import { SyncApiError, sendSyncCommand } from "@/lib/sync/api";

const TOKEN = "a".repeat(43);

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

describe("sendSyncCommand rate-limit handling (TM-12 rapid mod taps)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("waits for Retry-After and resends the same commandId after a 429", async () => {
    vi.useFakeTimers();
    const bodies: Array<{ commandId?: string }> = [];
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      if (bodies.length === 1) {
        return jsonResponse(429, { error: "rate_limited" }, { "Retry-After": "1" });
      }
      return jsonResponse(200, { state: {}, presence: {}, serverNowMs: 1 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const pending = sendSyncCommand("room_abcdefghijklmnop", TOKEN, {
      type: "adjust_time",
      deltaSeconds: 60,
    });
    await vi.advanceTimersByTimeAsync(1_000);
    await expect(pending).resolves.toMatchObject({ data: { serverNowMs: 1 } });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(bodies[0].commandId).toBeTruthy();
    expect(bodies[1].commandId).toBe(bodies[0].commandId);
  });

  it("gives up after 3 rate-limit retries and never retries other 4xx", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () =>
      jsonResponse(429, { error: "rate_limited" }, { "Retry-After": "1" }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const pending = sendSyncCommand("room_abcdefghijklmnop", TOKEN, { type: "start" });
    const assertion = expect(pending).rejects.toBeInstanceOf(SyncApiError);
    await vi.advanceTimersByTimeAsync(5_000);
    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(4);

    const unauthorized = vi.fn(async () => jsonResponse(401, { error: "unauthorized" }));
    vi.stubGlobal("fetch", unauthorized);
    await expect(
      sendSyncCommand("room_abcdefghijklmnop", TOKEN, { type: "start" }),
    ).rejects.toMatchObject({ status: 401 });
    expect(unauthorized).toHaveBeenCalledTimes(1);
  });
});
