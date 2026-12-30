// @vitest-environment jsdom
/** TM-15: what the homepage entries do inside the real editor. */
import React, { act, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import en from "@/content/root/en";

const { trackEvent, launch, prewarm, focusFloating, popup } = vi.hoisted(() => ({
  focusFloating: vi.fn(),
  popup: { activeRenderMode: null as string | null },
  prewarm: vi.fn(),
  trackEvent: vi.fn(),
  launch: vi.fn(async () => null),
}));
vi.mock("@/lib/analytics/events", () => ({ trackEvent, trackPvuvOnlyEvent: vi.fn() }));
vi.mock("@/components/popup-timer/use-popup-timer-host", () => ({
  usePopupTimerHost: () => ({
    activeRenderMode: popup.activeRenderMode,
    popupBlocked: false,
    launch,
    focusFloating,
    prewarmVideoPipNow: prewarm,
    clearPopupBlocked: () => undefined,
  }),
}));

// jsdom has no export support, which would disable the export button.
vi.mock("@/lib/generator/feature-detection", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/generator/feature-detection")>();
  const support = {
    hasWorkerSupport: true,
    supportsPngSequence: true,
    supportsWebm: true,
    supportsWebmAudio: true,
    supportsVp9Alpha: true,
    supportsHevcAlpha: true,
    supportsMp4: true,
    supportsStreamingMp4: false,
  };
  return {
    ...actual,
    getInitialLocalExportSupport: () => support,
    getLocalExportSupport: () => support,
    probeAlphaExportSupport: async () => ({ supportsVp9Alpha: true, supportsHevcAlpha: true }),
    probeMp4ExportSupport: async () => true,
  };
});

import {
  GeneratorShell,
  type GeneratorShellActions,
} from "@/components/generator/generator-shell";

const writeText = vi.fn(async () => undefined);
const scrollIntoView = vi.fn();
const actions = createRef<GeneratorShellActions>();
let root: Root;
let container: HTMLDivElement;

const events = () => trackEvent.mock.calls.map(([name]) => name);

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  Element.prototype.scrollIntoView = scrollIntoView;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
      <GeneratorShell hero={en.generatorHero} ui={en.generatorUi} embedded actionsRef={actions} />,
    );
  });
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.clearAllMocks();
});

it("live shows the copy button and leaves copying to the visitor", async () => {
  await act(async () => actions.current!.live());
  const copy = container.querySelector<HTMLButtonElement>("[data-live-copy-button]");
  expect(copy).not.toBeNull();
  expect(copy!.disabled).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
  expect(events()).not.toContain("live_link_copied");

  await act(async () => copy!.click());
  expect(events().filter((name) => name === "live_link_copied")).toHaveLength(1);
});

it.each([
  ["the entry", 160, true],
  ["the entry", 700, false],
  ["the Live Link button", 160, false],
])("a click on the backdrop after opening from %s, %i ms later", async (opener, delay, staysOpen) => {
  let now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  // The other opener first, so its setting cannot leak into this one.
  const byButton = () => container.querySelector<HTMLButtonElement>("[data-live-link-opener]")!.click();
  const byEntry = () => actions.current!.live();
  const dialog = () => container.querySelector<HTMLElement>('[role="dialog"]');
  const [first, second] = opener === "the entry" ? [byButton, byEntry] : [byEntry, byButton];
  await act(async () => first());
  now += 5000;
  await act(async () => dialog()!.click());
  expect(dialog()).toBeNull();

  await act(async () => second());
  now += delay;
  await act(async () => dialog()!.click());
  expect(dialog() !== null).toBe(staysOpen);
  vi.mocked(performance.now).mockRestore();
});

it("edit brings the export button into view and leaves exporting to the visitor", async () => {
  const start = container.querySelector<HTMLButtonElement>('[data-export-action="start"]')!;
  const exportClicked = vi.fn();
  start.addEventListener("click", exportClicked);
  await act(async () => actions.current!.edit());
  expect(exportClicked).not.toHaveBeenCalled();
  expect(scrollIntoView.mock.contexts).toEqual([start]);
  expect(document.activeElement).toBe(start);

  // The Enter key that pressed the entry may still be held down.
  const press = (repeat: boolean) => {
    const event = new KeyboardEvent("keydown", { key: "Enter", repeat, bubbles: true, cancelable: true });
    start.dispatchEvent(event);
    return event.defaultPrevented;
  };
  expect(press(true)).toBe(true);
  start.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true }));
  expect(press(false)).toBe(false);
  expect(press(true)).toBe(false);
  expect(events()).not.toContain("export_started");
});

it("popup launches in the same call with the existing home properties", () => {
  actions.current!.popup();
  expect(launch).toHaveBeenCalledTimes(1);
  expect(launch).toHaveBeenCalledWith(
    expect.objectContaining({ trigger: "quick_button", sourcePage: "home" }),
  );
});

it("popup can be prepared before the click", () => {
  actions.current!.prewarmPopup();
  expect(prewarm).toHaveBeenCalledTimes(1);
  expect(launch).not.toHaveBeenCalled();
});

it("live stops at an unconfirmed duration above the free limit, like the Live Link button", async () => {
  const input = container.querySelector<HTMLInputElement>('[data-testid="duration-input"]')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "900");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => actions.current!.live());
  expect(container.querySelector("[data-live-copy-button]")).toBeNull();
});

it("edit does not put focus on Cancel while an export runs", async () => {
  const button = container.querySelector<HTMLButtonElement>("[data-export-action]")!;
  button.dataset.exportAction = "cancel";
  await act(async () => actions.current!.edit());
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
  expect(document.activeElement).not.toBe(button);
});

it("popup brings an open floating timer forward instead of starting another", async () => {
  popup.activeRenderMode = "video_pip";
  await act(async () => {
    root.render(
      <GeneratorShell hero={en.generatorHero} ui={en.generatorUi} embedded actionsRef={actions} />,
    );
  });
  popup.activeRenderMode = null;
  actions.current!.popup();
  expect(focusFloating).toHaveBeenCalledTimes(1);
  expect(launch).not.toHaveBeenCalled();
});
