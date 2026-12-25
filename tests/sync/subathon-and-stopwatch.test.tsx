// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/stopwatch-overlay"}
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GeneratorShell } from "@/components/generator/generator-shell";
import { SubathonShareModal } from "@/components/subathon/subathon-share-modal";
import { StageTimerDisplayView } from "@/components/sync/stage-timer-display-view";
import { SyncControllerScreen } from "@/components/sync/sync-controller-screen";
import enRootPageContent from "@/content/root/en";
import { getTimerDisplaySeconds } from "@/lib/generator/time";
import { formatSubathonCountdown } from "@/lib/sync/clock";
import type { RoomSnapshot } from "@/lib/sync/types";

describe("TM-12 Subathon display (>24h / >999h), ShareModal, and Mod Remote", () => {
  const ROOM_ID = "k9M2xP7qR4sT8vW1yZ3aBc";
  const SECRET_TOKEN = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-abcde";

  it("formats continuous HH:MM:SS beyond 24h, 100h, and >999h without wrapping", () => {
    expect(formatSubathonCountdown(0)).toBe("00:00:00");
    expect(formatSubathonCountdown(4 * 3_600_000)).toBe("04:00:00");
    expect(formatSubathonCountdown(24 * 3_600_000)).toBe("24:00:00");
    expect(formatSubathonCountdown((36 * 3600 + 15 * 60) * 1000)).toBe(
      "36:15:00",
    );
    expect(formatSubathonCountdown(100 * 3_600_000)).toBe("100:00:00");
    expect(formatSubathonCountdown(1000 * 3_600_000)).toBe("1000:00:00");
  });

  it("renders OBS transparent Subathon display past 100h with tabular-nums and transparent background", () => {
    const html = renderToStaticMarkup(
      React.createElement(StageTimerDisplayView, {
        remainingMs: 100 * 3_600_000,
        durationMs: 24 * 3_600_000,
        warningSeconds: 0,
        overtimeEnabled: false,
        theme: "stage-dark",
        message: "",
        messageVisible: false,
        status: "running",
        variant: "transparent",
        roomMode: "subathon",
      }),
    );

    expect(html).toContain("100:00:00");
    expect(html).toContain("tabular-nums");
    expect(html).toContain("whitespace-nowrap");
    expect(html).toContain("background-color:transparent");
    expect(html).toContain('data-room-mode="subathon"');
  });

  it("renders SubathonShareModal with OBS transparent URL first and masks controlToken from DOM", () => {
    const html = renderToStaticMarkup(
      React.createElement(SubathonShareModal, {
        open: true,
        origin: "https://timeoverlay.co",
        roomId: ROOM_ID,
        controlToken: SECRET_TOKEN,
        onClose: () => undefined,
      }),
    );

    expect(html).toContain(`/sync/display/${ROOM_ID}?mode=transparent`);
    expect(html).not.toContain(SECRET_TOKEN);
    expect(html).toContain('data-clarity-mask="true"');
    expect(html).toContain("Never paste this control link into OBS or public stream chat");
  });

  it("renders Subathon Mod Remote, queues rapid add taps without drops, shows Cap banner, and keeps analytics redacted", async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.stubEnv("NODE_ENV", "production");

    const pvuvSpy = vi.fn();
    window.pvuv = pvuvSpy;
    window.location.hash = `#${SECRET_TOKEN}`;

    const baseNow = 1_750_000_000_000;
    let serverState: RoomSnapshot = {
      roomId: ROOM_ID,
      roomMode: "subathon",
      status: "running",
      durationMs: 24 * 3_600_000,
      capMs: 26 * 3_600_000, // 26h cap
      anchorServerMs: baseNow,
      remainingMsAtAnchor: 25 * 3_600_000, // 25:00:00
      warningSeconds: 0,
      overtimeEnabled: false,
      theme: "stage-dark",
      message: "",
      messageVisible: false,
      messageUpdatedAt: baseNow,
      revision: 2,
      createdAt: baseNow,
      lastActivityAt: baseNow,
      expiresAt: baseNow + 7 * 86_400_000,
    };

    const originalFetch = globalThis.fetch;
    const originalWs = globalThis.WebSocket;
    const postedDeltas: number[] = [];

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith(`/api/rooms/${ROOM_ID}`)) {
        return new Response(
          JSON.stringify({
            state: serverState,
            presence: { displays: 1, controllers: 1 },
            serverNowMs: baseNow,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith(`/api/rooms/${ROOM_ID}/command`)) {
        const body = JSON.parse(String(init?.body)) as {
          type: string;
          deltaSeconds?: number;
        };
        let capHit = false;
        if (body.type === "adjust_time" && typeof body.deltaSeconds === "number") {
          postedDeltas.push(body.deltaSeconds);
          const rawNext =
            serverState.remainingMsAtAnchor + body.deltaSeconds * 1000;
          const cap = serverState.capMs ?? Number.POSITIVE_INFINITY;
          if (body.deltaSeconds > 0 && rawNext > cap) {
            capHit = true;
          }
          serverState = {
            ...serverState,
            remainingMsAtAnchor: Math.max(0, Math.min(cap, rawNext)),
            revision: serverState.revision + 1,
          };
        }
        return new Response(
          JSON.stringify({
            state: serverState,
            presence: { displays: 1, controllers: 1 },
            serverNowMs: baseNow,
            deduped: false,
            ...(capHit ? { capHit: true } : {}),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("{}", { status: 404 });
    }) as typeof fetch;

    class StubWs {
      static OPEN = 1;
      readyState = 1;
      onopen: (() => void) | null = null;
      onmessage: (() => void) | null = null;
      onclose: (() => void) | null = null;
      onerror: (() => void) | null = null;
      send() {}
      close() {}
    }
    globalThis.WebSocket = StubWs as unknown as typeof WebSocket;

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root: Root = createRoot(container);

    try {
      await act(async () => {
        root.render(React.createElement(SyncControllerScreen, { roomId: ROOM_ID }));
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(
        container.querySelector('[data-testid="subathon-controller-screen"]'),
      ).not.toBeNull();
      expect(
        container.querySelector('[data-testid="controller-mirror-digits"]')
          ?.textContent,
      ).toBe("25:00:00");
      expect(
        container.querySelector('[data-testid="subathon-cap-badge"]')?.textContent,
      ).toBe("Cap 26:00:00");

      // Rapidly click +1m, +5m, +10m, +30m, +1h (total +1h46m, hits 26h cap!)
      const btn1m = container.querySelector<HTMLButtonElement>('[data-testid="subathon-add-+1m"]')!;
      const btn5m = container.querySelector<HTMLButtonElement>('[data-testid="subathon-add-+5m"]')!;
      const btn10m = container.querySelector<HTMLButtonElement>('[data-testid="subathon-add-+10m"]')!;
      const btn30m = container.querySelector<HTMLButtonElement>('[data-testid="subathon-add-+30m"]')!;
      const btn1h = container.querySelector<HTMLButtonElement>('[data-testid="subathon-add-+1h"]')!;

      await act(async () => {
        btn1m.click();
        btn5m.click();
        btn10m.click();
        btn30m.click();
        btn1h.click();
        // Flush FIFO queue microtasks
        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });

      // Every single rapid click was delivered in order with zero drops!
      expect(postedDeltas).toEqual([60, 300, 600, 1800, 3600]);
      // Capped at 26:00:00 and cap-hit banner displayed!
      expect(
        container.querySelector('[data-testid="controller-mirror-digits"]')
          ?.textContent,
      ).toBe("26:00:00");
      expect(
        container.querySelector('[data-testid="subathon-cap-hit-banner"]')
          ?.textContent,
      ).toContain("26:00:00");

      // Verify analytics payloads carry syncSourcePage='subathon-timer', syncDeltaSec, syncCapHit, and ZERO roomId/token
      const controlEvents = pvuvSpy.mock.calls.filter(
        ([, name]) => name === "sync_control_action",
      );
      expect(controlEvents.length).toBe(5);
      const lastPayload = controlEvents.at(-1)?.[2] as Record<string, unknown>;
      expect(lastPayload.syncSourcePage).toBe("subathon-timer");
      expect(lastPayload.syncAction).toBe("add_time");
      expect(lastPayload.syncDeltaSec).toBe(3600);
      expect(lastPayload.syncCapHit).toBe(true);
      const serializedAll = JSON.stringify(pvuvSpy.mock.calls);
      expect(serializedAll).not.toContain(ROOM_ID);
      expect(serializedAll).not.toContain(SECRET_TOKEN);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
      globalThis.fetch = originalFetch;
      globalThis.WebSocket = originalWs;
      window.location.hash = "";
      delete window.pvuv;
      vi.unstubAllEnvs();
    }
  });
});

describe("TM-12 Stopwatch Overlay count-up mode and sourcePath isolation", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    delete window.pvuv;
  });

  it("computes count-up seconds from 00:00 upward up to durationSeconds", () => {
    expect(getTimerDisplaySeconds(60, 0, "countup")).toBe(0);
    expect(getTimerDisplaySeconds(60, 12.9, "countup")).toBe(12);
    expect(getTimerDisplaySeconds(60, 75, "countup")).toBe(60);
    // Default countdown unchanged
    expect(getTimerDisplaySeconds(60, 0, "countdown")).toBe(60);
    expect(getTimerDisplaySeconds(60, 12.2, "countdown")).toBe(48);
  });

  it("starts GeneratorShell in Stopwatch count-up mode with 00:00 readout and reports sourcePath='/stopwatch-overlay'", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const pvuvSpy = vi.fn();
    window.pvuv = pvuvSpy;

    await act(async () => {
      root.render(
        React.createElement(GeneratorShell, {
          hero: enRootPageContent.generatorHero,
          ui: enRootPageContent.generatorUi,
          initialDirection: "countup",
          initialTemplateId: "center-mono",
          initialDurationSeconds: 60,
          sourcePath: "/stopwatch-overlay",
          showDirectionToggle: true,
          popOutSourcePage: "stopwatch-overlay",
        }),
      );
      await Promise.resolve();
    });

    // Starts in Stopwatch count-up mode (00:00 readout and direction toggle active)
    const countupBtn = container.querySelector<HTMLButtonElement>(
      '[data-testid="direction-toggle-countup"]',
    );
    expect(countupBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain("00:00");

    // editor_viewed includes sourcePath='/stopwatch-overlay'
    expect(pvuvSpy).toHaveBeenCalledWith("event", "editor_viewed", {
      sourcePath: "/stopwatch-overlay",
    });

    // Opening Live Link dialog starts in countup mode and reports sourcePath
    const liveLinkBtn = container.querySelector<HTMLButtonElement>(
      "[data-live-link-opener]",
    );
    expect(liveLinkBtn).not.toBeNull();
    await act(async () => {
      liveLinkBtn!.click();
    });

    const liveInput = document.querySelector<HTMLInputElement>(
      '[role="dialog"] input[readonly]',
    );
    expect(liveInput?.value).toContain("mode=countup");
    expect(pvuvSpy).toHaveBeenCalledWith(
      "event",
      "live_link_dialog_opened",
      expect.objectContaining({
        sourcePath: "/stopwatch-overlay",
      }),
    );
  });
});
