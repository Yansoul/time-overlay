// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/sync/control/k9M2xP7qR4sT8vW1yZ3aBc"}
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SyncControllerScreen } from "@/components/sync/sync-controller-screen";
import type { RoomSnapshot } from "@/lib/sync/types";

const ROOM_ID = "k9M2xP7qR4sT8vW1yZ3aBc";
const TOKEN = "T".repeat(43);
const HOUR = 3_600_000;
const NOW = 1_750_000_000_000;

type Body = {
  type: string;
  deltaSeconds?: number;
  capSeconds?: number | null;
  durationSeconds?: number;
  commandId?: string;
};

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function flush() {
  for (let i = 0; i < 25; i += 1) {
    await Promise.resolve();
  }
}

describe("TM-12 mod remote drafts survive other moderators' updates", () => {
  let container: HTMLDivElement;
  let root: Root;
  let serverState: RoomSnapshot;
  let nextResponse: { deduped?: boolean; capHit?: boolean } = {};
  const originalFetch = globalThis.fetch;
  const originalWs = globalThis.WebSocket;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    window.location.hash = `#${TOKEN}`;
    serverState = {
      roomId: ROOM_ID,
      roomMode: "subathon",
      status: "idle",
      durationMs: 4 * HOUR,
      capMs: 48 * HOUR,
      anchorServerMs: NOW,
      remainingMsAtAnchor: 4 * HOUR,
      warningSeconds: 0,
      overtimeEnabled: false,
      theme: "stage-dark",
      message: "",
      messageVisible: false,
      messageUpdatedAt: NOW,
      revision: 2,
      createdAt: NOW,
      lastActivityAt: NOW,
      expiresAt: NOW + 7 * 24 * HOUR,
    };
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith(`/api/rooms/${ROOM_ID}`)) {
        return Response.json({ state: serverState, presence: { displays: 1, controllers: 2 }, serverNowMs: NOW });
      }
      const body = JSON.parse(String(init?.body)) as Body;
      const reply = nextResponse;
      nextResponse = {};
      if (!reply.deduped) {
        if (body.type === "adjust_time" && body.deltaSeconds) {
          const durationMs = serverState.durationMs + body.deltaSeconds * 1000;
          serverState = { ...serverState, durationMs, remainingMsAtAnchor: durationMs };
        }
        if (body.type === "update_settings" && body.capSeconds !== undefined) {
          serverState = { ...serverState, capMs: body.capSeconds === null ? null : body.capSeconds * 1000 };
        }
        if (body.type === "set_duration" && body.durationSeconds) {
          serverState = {
            ...serverState,
            durationMs: body.durationSeconds * 1000,
            remainingMsAtAnchor: body.durationSeconds * 1000,
          };
        }
        serverState = { ...serverState, revision: serverState.revision + 1 };
      }
      return Response.json({
        state: serverState,
        presence: { displays: 1, controllers: 2 },
        serverNowMs: NOW,
        deduped: Boolean(reply.deduped),
        ...(reply.capHit ? { capHit: true } : {}),
      });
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
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    globalThis.fetch = originalFetch;
    globalThis.WebSocket = originalWs;
    window.location.hash = "";
  });

  const q = <T extends Element>(id: string) =>
    container.querySelector<T>(`[data-testid="${id}"]`);

  it("keeps an unsaved cap and base time while another moderator taps +5m, then syncs after save", async () => {
    await act(async () => {
      root.render(React.createElement(SyncControllerScreen, { roomId: ROOM_ID }));
      await flush();
    });
    await act(async () => {
      q<HTMLButtonElement>("subathon-settings-toggle")!.click();
      await flush();
    });
    expect(q<HTMLInputElement>("controller-cap-hours-input")!.value).toBe("48");
    expect(q<HTMLInputElement>("controller-base-hours-input")!.value).toBe("4");

    // Moderator A is mid-edit on the cap and the base time
    await act(async () => {
      setInputValue(q<HTMLInputElement>("controller-cap-hours-input")!, "100");
      setInputValue(q<HTMLInputElement>("controller-base-hours-input")!, "10");
      await flush();
    });

    // Another update arrives (a +5m tap changes the idle duration)
    await act(async () => {
      q<HTMLButtonElement>("subathon-add-+5m")!.click();
      await flush();
    });
    expect(q("controller-mirror-digits")?.textContent).toBe("04:05:00");
    expect(q<HTMLInputElement>("controller-cap-toggle")!.checked).toBe(true);
    expect(q<HTMLInputElement>("controller-cap-hours-input")!.value).toBe("100");
    expect(q<HTMLInputElement>("controller-base-hours-input")!.value).toBe("10");

    // Saving the cap clears its dirty flag; later server changes sync again
    await act(async () => {
      q<HTMLButtonElement>("controller-save-cap-btn")!.click();
      await flush();
    });
    expect(q("subathon-cap-badge")?.textContent).toBe("Cap 100:00:00");
    serverState = { ...serverState, capMs: 72 * HOUR };
    await act(async () => {
      q<HTMLButtonElement>("subathon-add-+1m")!.click();
      await flush();
    });
    expect(q<HTMLInputElement>("controller-cap-hours-input")!.value).toBe("72");
    // The base time draft is still unsaved and still untouched
    expect(q<HTMLInputElement>("controller-base-hours-input")!.value).toBe("10");
  });

  it("keeps the Cap reached banner when a replayed (deduped) command returns", async () => {
    await act(async () => {
      root.render(React.createElement(SyncControllerScreen, { roomId: ROOM_ID }));
      await flush();
    });
    nextResponse = { capHit: true };
    await act(async () => {
      q<HTMLButtonElement>("subathon-add-+1h")!.click();
      await flush();
    });
    expect(q("subathon-cap-hit-banner")?.textContent).toContain("Cap reached");

    nextResponse = { deduped: true };
    await act(async () => {
      q<HTMLButtonElement>("subathon-add-+1m")!.click();
      await flush();
    });
    expect(q("subathon-cap-hit-banner")?.textContent).toContain("Cap reached");

    // A normal non-capped change does clear it
    await act(async () => {
      q<HTMLButtonElement>("subathon-add-+1m")!.click();
      await flush();
    });
    expect(q("subathon-cap-hit-banner")).toBeNull();
  });
});

describe("TM-12 zero regression for stage display sizes and stopwatch export attribution", () => {
  it("renders stage rooms with the exact pre-TM-12 digit size classes", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { StageTimerDisplayView } = await import("@/components/sync/stage-timer-display-view");
    const render = (variant: "preview" | "fullscreen" | "transparent", message: string) =>
      renderToStaticMarkup(
        React.createElement(StageTimerDisplayView, {
          remainingMs: 25 * HOUR + 1_000,
          durationMs: 30 * HOUR,
          warningSeconds: 0,
          overtimeEnabled: true,
          theme: "stage-dark",
          message,
          messageVisible: message.length > 0,
          status: "running",
          variant,
        }),
      );
    expect(render("preview", "")).toContain("text-[clamp(3.25rem,8.4vw,6.25rem)]");
    expect(render("preview", "Wrap up")).toContain("text-[clamp(2.75rem,7.2vw,5.25rem)]");
    expect(render("fullscreen", "")).toContain("text-[clamp(4.5rem,22vw,22rem)]");
    expect(render("transparent", "Wrap up")).toContain("text-[clamp(3.75rem,17vw,16.5rem)]");
    expect(render("fullscreen", "")).not.toContain("whitespace-nowrap");
  });

  it("passes sourcePath through every export funnel payload", async () => {
    const { buildExportFunnelTelemetry } = await import("@/lib/generator/export/telemetry");
    const { DEFAULT_GENERATOR_SETTINGS } = await import("@/lib/generator/defaults");
    const payload = buildExportFunnelTelemetry({
      settings: DEFAULT_GENERATOR_SETTINGS,
      environment: { deviceType: "desktop", sourcePath: "/stopwatch-overlay" },
      template: { templateId: "center-mono" },
    });
    expect(payload.sourcePath).toBe("/stopwatch-overlay");
  });
});
