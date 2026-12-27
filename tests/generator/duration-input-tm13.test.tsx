// @vitest-environment jsdom
/**
 * TM-13: the duration field must not rewrite what the user types, must not
 * report duration_limit_hit or open the paywall mid-edit, and must validate
 * once on commit (blur, Enter, or an action that reads the duration).
 */
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import en from "@/content/root/en";
import { getLiveLinkCopy } from "@/content/live-link";
import { getRootPageContent } from "@/content/root";
import { enabledLocales } from "@/lib/i18n";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/analytics/events", () => ({ trackEvent }));

const FULL_SUPPORT = {
  hasWorkerSupport: true,
  supportsPngSequence: true,
  supportsWebm: true,
  supportsWebmAudio: true,
  supportsVp9Alpha: true,
  supportsHevcAlpha: true,
  supportsMp4: true,
  supportsStreamingMp4: false,
};

vi.mock("@/lib/generator/feature-detection", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/generator/feature-detection")>();
  return {
    ...actual,
    getInitialLocalExportSupport: () => FULL_SUPPORT,
    getLocalExportSupport: () => FULL_SUPPORT,
    probeAlphaExportSupport: async () => ({
      supportsVp9Alpha: true,
      supportsHevcAlpha: true,
    }),
    probeMp4ExportSupport: async () => true,
  };
});

// jsdom has no Document Picture-in-Picture or popup windows; capture the
// launch config the Pop Out button hands to the popup host instead.
const { popupLaunch } = vi.hoisted(() => ({ popupLaunch: vi.fn(async () => {}) }));
vi.mock("@/components/popup-timer/use-popup-timer-host", () => ({
  usePopupTimerHost: () => ({
    activeRenderMode: null,
    popupBlocked: false,
    launch: popupLaunch,
    focusFloating: () => undefined,
    prewarmVideoPipNow: () => undefined,
    clearPopupBlocked: () => undefined,
  }),
}));

function popOutButton() {
  return container.querySelector<HTMLButtonElement>(
    'button[data-testid^="quick-pop-out-"]',
  )!;
}

function popOutDurations() {
  return popupLaunch.mock.calls.map(
    (call) =>
      (call as unknown as [{ configOverride: { durationSec: number } }])[0]
        .configOverride.durationSec,
  );
}

const PRO_STORAGE_KEY = "timeoverlay.pro.v1";

let root: Root;
let container: HTMLDivElement;

type ShellVariant = {
  name: string;
  props: Record<string, unknown>;
};

// The home page (all 17 locales) and /stopwatch-overlay share GeneratorShell;
// the stopwatch page only adds the direction toggle and starts in countup.
const VARIANTS: ShellVariant[] = [
  { name: "home", props: {} },
  {
    name: "stopwatch-overlay",
    props: {
      showDirectionToggle: true,
      initialDirection: "countup",
      popOutSourcePage: "stopwatch-overlay",
    },
  },
];

/**
 * The paywall auto-open and pro_upsell_viewed flags live at module scope, so
 * each case imports a fresh shell.
 */
async function mountShell(
  props: Record<string, unknown> = {},
  { pro = false }: { pro?: boolean } = {},
) {
  vi.resetModules();
  if (pro) {
    window.localStorage.setItem(
      PRO_STORAGE_KEY,
      JSON.stringify({ token: "test-token", savedAt: Date.now() }),
    );
  }
  const { GeneratorShell } = await import(
    "@/components/generator/generator-shell"
  );
  await act(async () => {
    root.render(
      React.createElement(GeneratorShell, {
        hero: en.generatorHero,
        ui: en.generatorUi,
        ...props,
      }),
    );
  });
}

function input() {
  return container.querySelector<HTMLInputElement>(
    '[data-testid="duration-input"]',
  )!;
}

function setRaw(value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input(), value);
  input().dispatchEvent(new Event("input", { bubbles: true }));
}

/** One keystroke; asserts the field shows exactly what was typed. */
async function key(next: string) {
  await act(async () => setRaw(next));
  expect(input().value).toBe(next);
}

async function focus() {
  await act(async () => input().focus());
}

async function backspaceToEmpty() {
  while (input().value !== "") {
    await key(input().value.slice(0, -1));
  }
}

async function typeDigits(digits: string, { selectAll = false } = {}) {
  let current = selectAll ? "" : input().value;
  for (const digit of digits) {
    current += digit;
    await key(current);
  }
}

async function blur() {
  await act(async () => input().blur());
}

async function pressEnter() {
  await act(async () => {
    input().dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
  });
}

function eventsNamed(name: string) {
  return trackEvent.mock.calls
    .filter(([eventName]) => eventName === name)
    .map(([, payload]) => payload as Record<string, unknown>);
}

function paywallOpen() {
  return container.ownerDocument.querySelector('[role="dialog"]') !== null;
}

function minNotice() {
  return (
    container.querySelector('[data-testid="duration-min-notice"]')
      ?.textContent ?? ""
  );
}

function buttonWithText(text: string) {
  return [...container.ownerDocument.querySelectorAll("button")].find(
    (button) => button.textContent?.trim() === text,
  );
}

/**
 * jsdom has no canvas, so the export itself fails right after it starts; the
 * first export_* event still carries the duration the export was started with.
 */
function exportAttempts() {
  return trackEvent.mock.calls
    .filter(
      ([name, payload]) =>
        typeof name === "string" &&
        name.startsWith("export_") &&
        typeof (payload as { durationSeconds?: unknown })?.durationSeconds ===
          "number",
    )
    .map(([, payload]) => (payload as { durationSeconds: number }).durationSeconds);
}

function exportButton() {
  return buttonWithText(en.generatorUi.exportPanel.exportButtonIdle)!;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
    true;
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  window.localStorage.clear();
  trackEvent.mockReset();
  popupLaunch.mockClear();
});

describe.each(VARIANTS)("TM-13 duration field ($name)", ({ props }) => {
  it("starts from the default 30s in a text field with a numeric keypad", async () => {
    await mountShell(props);
    expect(input().value).toBe("30");
    expect(input().type).toBe("text");
    expect(input().inputMode).toBe("numeric");
  });

  it("backspace to empty, type 10, blur: 10 with no paywall or limit hit", async () => {
    await mountShell(props);
    await focus();
    await backspaceToEmpty();
    await typeDigits("10");
    expect(paywallOpen()).toBe(false);
    await blur();
    expect(input().value).toBe("10");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
    expect(minNotice()).toBe("");
  });

  it("select all, type 10, blur: 10", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("10", { selectAll: true });
    await blur();
    expect(input().value).toBe("10");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("backspace to empty, type 60, blur: 60", async () => {
    await mountShell(props);
    await focus();
    await backspaceToEmpty();
    await typeDigits("60");
    await blur();
    expect(input().value).toBe("60");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("select all or backspace, type 120, commit: 120", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    await blur();
    expect(input().value).toBe("120");

    await focus();
    await backspaceToEmpty();
    await typeDigits("120");
    await pressEnter();
    expect(input().value).toBe("120");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("select all, type 600, blur: clamps to 300, one limit hit, one paywall", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("600", { selectAll: true });
    // Nothing happens while typing, even past the cap.
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);

    await blur();
    expect(input().value).toBe("300");
    expect(eventsNamed("duration_limit_hit")).toEqual([
      { requestedSeconds: 600 },
    ]);
    expect(eventsNamed("pro_upsell_viewed")).toEqual([
      { trigger: "duration", source: "auto" },
    ]);
    expect(paywallOpen()).toBe(true);
    expect(container.textContent).toContain(
      en.generatorUi.pro?.durationUpsellHint ?? "",
    );
  });

  it("600 + Enter, then the blur the paywall causes: still one limit hit", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("600", { selectAll: true });
    await pressEnter();
    expect(input().value).toBe("300");
    expect(paywallOpen()).toBe(true);
    // The paywall moves focus to its own buttons; make sure the field blurs.
    await blur();
    await blur();
    expect(eventsNamed("duration_limit_hit")).toEqual([
      { requestedSeconds: 600 },
    ]);
    expect(eventsNamed("pro_upsell_viewed")).toHaveLength(1);
  });

  it.each(["0", "1", "2"])(
    "typing %s raises to 3 with a polite notice that clears on a valid edit",
    async (digits) => {
      await mountShell(props);
      await focus();
      await typeDigits(digits, { selectAll: true });
      expect(minNotice()).toBe("");
      await blur();
      expect(input().value).toBe("3");
      expect(minNotice()).toBe(
        "Minimum duration is 3 seconds. Adjusted to 3s.",
      );
      const notice = container.querySelector(
        '[data-testid="duration-min-notice"]',
      )!;
      expect(notice.getAttribute("aria-live")).toBe("polite");
      expect(input().getAttribute("aria-describedby")).toBe(notice.id);

      await focus();
      await typeDigits("15", { selectAll: true });
      expect(minNotice()).toBe("");
      await blur();
      expect(input().value).toBe("15");
      expect(minNotice()).toBe("");
      expect(eventsNamed("duration_limit_hit")).toEqual([]);
    },
  );

  it("clearing the field and leaving restores the previous duration", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("60", { selectAll: true });
    await blur();
    expect(input().value).toBe("60");

    await focus();
    await backspaceToEmpty();
    expect(input().value).toBe("");
    await blur();
    expect(input().value).toBe("60");
    expect(minNotice()).toBe("");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("accepts full-width and Arabic-Indic digits, typed or pasted", async () => {
    await mountShell(props);
    await focus();
    // A CJK input method commits each full-width digit as it is typed.
    await act(async () => setRaw("\uFF11"));
    expect(input().value).toBe("1");
    await act(async () => setRaw("1\uFF12"));
    expect(input().value).toBe("12");
    await act(async () => setRaw("12\uFF10"));
    expect(input().value).toBe("120");
    await blur();
    expect(input().value).toBe("120");

    await focus();
    await act(async () => setRaw(" \uFF19\uFF10 "));
    expect(input().value).toBe("90");
    await blur();
    expect(input().value).toBe("90");

    await focus();
    await act(async () => setRaw("\u0664\u0665"));
    expect(input().value).toBe("45");
    await act(async () => setRaw("\u06F6\u06F0"));
    expect(input().value).toBe("60");
    await blur();
    expect(input().value).toBe("60");
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("blur and an Export click in the same task export the new 120", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    // No re-render between the blur commit and the click: the click handler
    // still closes over the 30s settings.
    await act(async () => {
      input().blur();
      exportButton().click();
    });
    expect(exportAttempts()[0]).toBe(120);
    expect(input().value).toBe("120");
  });

  it("blur and a Pop Out click in the same task launch with the new 120", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    await act(async () => {
      input().blur();
      popOutButton().click();
    });
    expect(popOutDurations()).toEqual([120]);
  });

  it("blur and an Export click in the same task with 600 stop the export", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("600", { selectAll: true });
    await act(async () => {
      window.dispatchEvent(new Event("pointerdown"));
      input().blur();
      exportButton().click();
    });
    expect(exportAttempts()).toEqual([]);
    expect(input().value).toBe("300");
    expect(eventsNamed("duration_limit_hit")).toHaveLength(1);
  });

  it("Pop Out without leaving the field uses 120 and stops on 600", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    await act(async () => popOutButton().click());
    expect(popOutDurations()).toEqual([120]);

    await focus();
    await typeDigits("600", { selectAll: true });
    await act(async () => popOutButton().click());
    expect(popOutDurations()).toEqual([120]);
    expect(input().value).toBe("300");
    expect(eventsNamed("duration_limit_hit")).toHaveLength(1);
  });

  it("ignores letters, signs and decimals but accepts a pasted number", async () => {
    await mountShell(props);
    await focus();
    await act(async () => setRaw("12a"));
    expect(input().value).toBe("30");
    await act(async () => setRaw("-5"));
    expect(input().value).toBe("30");
    await act(async () => setRaw("1.5"));
    expect(input().value).toBe("30");
    await act(async () => setRaw(" 120 "));
    expect(input().value).toBe("120");
    await blur();
    expect(input().value).toBe("120");
  });

  it("arrow keys step within the allowed range without crossing the cap", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("299", { selectAll: true });
    for (let i = 0; i < 3; i += 1) {
      await act(async () => {
        input().dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
        );
      });
    }
    expect(input().value).toBe("300");
    await blur();
    expect(input().value).toBe("300");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("export without leaving the field uses the typed 120", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    // Click without a blur (some browsers keep focus on the field).
    await act(async () => exportButton().click());
    expect(exportAttempts()[0]).toBe(120);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("export without leaving the field with 600 clamps, stops and shows the paywall", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("600", { selectAll: true });
    await act(async () => exportButton().click());
    expect(exportAttempts()).toEqual([]);
    expect(input().value).toBe("300");
    expect(eventsNamed("duration_limit_hit")).toEqual([
      { requestedSeconds: 600 },
    ]);
    expect(paywallOpen()).toBe(true);
  });

  it("export click that blurs the field with 600 is stopped once, then works", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("600", { selectAll: true });
    // Real browser order: pointerdown, blur (commit), click.
    await act(async () => {
      window.dispatchEvent(new Event("pointerdown"));
      input().blur();
    });
    await act(async () => exportButton().click());
    expect(exportAttempts()).toEqual([]);
    expect(eventsNamed("duration_limit_hit")).toHaveLength(1);

    // A new gesture with the clamped 300 exports normally.
    await act(async () => {
      window.dispatchEvent(new Event("pointerdown"));
      exportButton().click();
    });
    expect(exportAttempts()[0]).toBe(300);
    expect(eventsNamed("duration_limit_hit")).toHaveLength(1);
  });

  it("opening the live link without leaving the field uses the typed 120", async () => {
    await mountShell(props);
    await focus();
    await typeDigits("120", { selectAll: true });
    const liveLink = container.querySelector<HTMLButtonElement>(
      "[data-live-link-opener]",
    );
    expect(liveLink?.textContent).toContain(
      getLiveLinkCopy("en").liveLinkButton,
    );
    await act(async () => liveLink!.click());
    const dialog = container.ownerDocument.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    // The stopwatch page opens the dialog in countup mode, which has no
    // duration fields; the countdown tab shows the duration it received.
    const countdownTab = dialog!.querySelector<HTMLButtonElement>(
      "[data-live-mode]",
    );
    await act(async () => countdownTab!.click());
    const numbers = [
      ...dialog!.querySelectorAll<HTMLInputElement>('input[type="number"]'),
    ].map((field) => field.value);
    // 120 seconds is shown as 2 minutes 0 seconds.
    expect(numbers.slice(0, 2)).toEqual(["2", "0"]);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("a Pro session keeps 600 with no paywall or limit hit", async () => {
    await mountShell(props, { pro: true });
    await focus();
    await typeDigits("600", { selectAll: true });
    await blur();
    expect(input().value).toBe("600");
    expect(paywallOpen()).toBe(false);
    expect(eventsNamed("duration_limit_hit")).toEqual([]);
  });

  it("the field follows the committed duration when it changes elsewhere", async () => {
    await mountShell(props, { pro: true });
    await focus();
    await typeDigits("600", { selectAll: true });
    await blur();
    expect(input().value).toBe("600");
    // Leave an unconfirmed draft, then lose Pro: the duration is re-clamped
    // to 300 and the stale draft is dropped.
    await focus();
    await typeDigits("900", { selectAll: true });
    const { clearProToken } = await import("@/lib/pro/client");
    await act(async () => clearProToken());
    expect(input().value).toBe("300");
    await blur();
    expect(input().value).toBe("300");
  });
});

describe("TM-13 mode and template switches keep the field in sync", () => {
  it("switching Stopwatch and Countdown keeps the committed duration", async () => {
    await mountShell(VARIANTS[1].props);
    await focus();
    await typeDigits("45", { selectAll: true });
    await blur();
    const countdown = container.querySelector<HTMLButtonElement>(
      '[data-testid="direction-toggle-countdown"]',
    )!;
    await act(async () => countdown.click());
    expect(countdown.getAttribute("aria-pressed")).toBe("true");
    expect(input().value).toBe("45");
    const countup = container.querySelector<HTMLButtonElement>(
      '[data-testid="direction-toggle-countup"]',
    )!;
    await act(async () => countup.click());
    expect(input().value).toBe("45");
  });
});

describe("TM-13 minimum notice copy", () => {
  it.each(enabledLocales)("%s has a notice with the minimum and no dashes", async (locale) => {
    const notice = (await getRootPageContent(locale)).generatorUi.controlPanel
      .durationMinNotice;
    expect(notice.length).toBeGreaterThan(10);
    expect(notice).toContain("{min}");
    expect(notice).not.toMatch(/[\u2014\u2013]/);
  });

  it("covers all 17 locales", () => {
    expect(enabledLocales).toHaveLength(17);
  });
});
