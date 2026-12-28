// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/"}
import React, { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import en from "@/content/root/en";
import {
  resetHomeEntryExposure,
  type HomeEntryAssignment,
  type HomeEntryVariant,
} from "@/lib/experiments/home-entry";

const shell = vi.hoisted(() => ({
  loaded: false,
  receiveProps: vi.fn<(props: object) => void>(),
  actions: { live: vi.fn(), edit: vi.fn(), popup: vi.fn(), prewarmPopup: vi.fn() },
}));

vi.mock("next/dynamic", async () => {
  const { createElement, useImperativeHandle } = await import("react");
  function MockShell(props: { actionsRef?: React.Ref<unknown> }) {
    shell.receiveProps(props);
    useImperativeHandle(props.actionsRef, () => shell.actions);
    return createElement("div", null, "interactive-generator-shell");
  }
  return {
    default: (_loader: unknown, options: { loading: () => React.ReactElement }) =>
      function MockDynamic(props: object) {
        return shell.loaded ? createElement(MockShell, props) : options.loading();
      },
  };
});

import { HomeEntryExposure } from "@/components/site/home-entry-exposure";
import { LazyGeneratorShell } from "@/components/site/lazy-generator-shell";
import { RootPage } from "@/components/site/root-page";

const VARIANTS: HomeEntryVariant[] = ["control", "use_case_entry"];
let root: Root;
let container: HTMLDivElement;
let pvuv: ReturnType<typeof vi.fn<(...args: unknown[]) => void>>;

function assignment(
  variant: HomeEntryVariant,
  overrides: Partial<HomeEntryAssignment> = {},
): HomeEntryAssignment {
  return { variant, forced: false, mayStore: true, ...overrides };
}
function sent(name: string) {
  return pvuv.mock.calls.filter(([, event]) => event === name).map((call) => call[2]);
}
function setVisibility(value: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => value });
}
function setTouch({ coarse = false, ios = false }) {
  window.matchMedia = ((query: string) => ({
    matches: query === "(pointer: coarse)" && coarse,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal("CSS", { supports: (name: string) => ios && name === "-webkit-touch-callout" });
}
function setReadyState(value: DocumentReadyState) {
  Object.defineProperty(document, "readyState", { configurable: true, get: () => value });
}
function allowPvuvStorage() {
  document.cookie = "_pv_id=visitor-1; Path=/; Secure";
}
const cookieWrites: string[] = [];
const cookieProperty = Object.getOwnPropertyDescriptor(Document.prototype, "cookie")!;

async function render(node: React.ReactNode) {
  await act(async () => root.render(node));
}
async function newPageLoad() {
  await act(async () => root.unmount());
  resetHomeEntryExposure();
  root = createRoot(container);
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubEnv("NODE_ENV", "production");
  pvuv = vi.fn<(...args: unknown[]) => void>();
  window.pvuv = pvuv;
  shell.loaded = false;
  resetHomeEntryExposure();
  setVisibility("visible");
  setReadyState("complete");
  setTouch({});
  for (const name of ["_pv_id", "to_home_entry"]) {
    document.cookie = `${name}=; Max-Age=0; Path=/; Secure`;
  }
  cookieWrites.length = 0;
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => cookieProperty.get!.call(document),
    set: (value: string) => {
      cookieWrites.push(value);
      cookieProperty.set!.call(document, value);
    },
  });
  localStorage.clear();
  sessionStorage.clear();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  delete window.pvuv;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("TM-15 exposure", () => {
  it.each(VARIANTS)("reports %s exactly once per page load", async (variant) => {
    await render(<StrictMode><HomeEntryExposure {...assignment(variant)} /></StrictMode>);
    await render(<StrictMode><HomeEntryExposure {...assignment(variant, { mayStore: false })} /></StrictMode>);
    await render(null);
    await render(<HomeEntryExposure {...assignment(variant)} />);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(sent("exposure")).toEqual([{ experiment: "home_use_case_entry", variant }]);
  });

  it.each(VARIANTS)("waits until a background tab shows %s", async (variant) => {
    setVisibility("hidden");
    await render(<HomeEntryExposure {...assignment(variant)} />);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(sent("exposure")).toEqual([]);
    setVisibility("visible");
    document.dispatchEvent(new Event("visibilitychange"));
    document.dispatchEvent(new Event("visibilitychange"));
    expect(sent("exposure")).toHaveLength(1);
  });

  it.each(VARIANTS)("leaves out touch tablets with a desktop user agent, %s", async (variant) => {
    document.cookie = "_pv_id=visitor-1; Path=/; Secure";
    for (const touch of [{ coarse: true }, { ios: true }]) {
      setTouch(touch);
      await newPageLoad();
      await render(<HomeEntryExposure {...assignment(variant)} />);
    }
    expect(sent("exposure")).toEqual([]);
    expect(document.cookie).not.toContain("to_home_entry");
  });

  it.each(VARIANTS)("reports and stores nothing on a forced visit, %s", async (variant) => {
    document.cookie = "_pv_id=visitor-1; Path=/; Secure";
    await render(<HomeEntryExposure {...assignment(variant, { forced: true })} />);
    expect(pvuv).not.toHaveBeenCalled();
    expect(document.cookie).not.toContain("to_home_entry");
  });

  it("comes from the homepage itself for both groups and for nobody else", async () => {
    for (const variant of VARIANTS) {
      await newPageLoad();
      await render(<RootPage locale="en" content={en} homeEntry={assignment(variant)} />);
    }
    await newPageLoad();
    await render(<RootPage locale="en" content={en} homeEntry={null} />);
    expect(sent("exposure").map((props) => (props as { variant: string }).variant)).toEqual(VARIANTS);
  });
});

describe("TM-15 storage", () => {
  const writes = () => cookieWrites.filter((value) => value.startsWith("to_home_entry="));

  it.each(VARIANTS)("keeps %s for 30 days, site wide, on HTTPS", async (variant) => {
    allowPvuvStorage();
    await render(<HomeEntryExposure {...assignment(variant)} />);
    expect(document.cookie).toContain(`to_home_entry=${variant}`);
    expect(writes()).toEqual([
      `to_home_entry=${variant}; Max-Age=2592000; Path=/; SameSite=Lax; Secure`,
    ]);
  });

  it("writes the same group again on the next visit, which renews it", async () => {
    allowPvuvStorage();
    await render(<HomeEntryExposure {...assignment("control")} />);
    await newPageLoad();
    await render(<HomeEntryExposure {...assignment("control")} />);
    expect(writes()).toHaveLength(2);
    expect(writes()[1]).toContain("Max-Age=2592000");
  });

  it.each(["DOMContentLoaded", "load"])("waits for PVUV's decision and writes at %s", async (moment) => {
    setReadyState("interactive");
    delete window.pvuv;
    document.cookie = "_pv_id=visitor-1; Path=/; Secure";
    await render(<HomeEntryExposure {...assignment("control")} />);
    // The exposure is queued. PVUV has not run, so an old identifier is no answer yet.
    expect((window as Window).pvuv?.q).toHaveLength(1);
    expect(writes()).toEqual([]);

    window.pvuv = pvuv;
    if (moment === "load") setReadyState("complete");
    (moment === "load" ? window : document).dispatchEvent(new Event(moment));
    expect(writes()).toHaveLength(1);
    window.dispatchEvent(new Event("load"));
    expect(writes()).toHaveLength(1);
  });

  it("does not wait for load once PVUV has decided", async () => {
    setReadyState("interactive");
    allowPvuvStorage();
    await render(<HomeEntryExposure {...assignment("control")} />);
    expect(sent("exposure")).toHaveLength(1);
    expect(writes()).toHaveLength(1);
  });

  it("writes nothing until a background tab is shown", async () => {
    allowPvuvStorage();
    setVisibility("hidden");
    await render(<HomeEntryExposure {...assignment("control")} />);
    window.dispatchEvent(new Event("load"));
    expect(writes()).toEqual([]);
    setVisibility("visible");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(writes()).toHaveLength(1);
  });

  it.each([
    ["the visitor is in Europe", true, false],
    ["PVUV stored nothing", false, true],
  ])("writes nothing and removes an earlier group when %s", async (_name, pvuvId, mayStore) => {
    if (pvuvId) allowPvuvStorage();
    const cookieBefore = document.cookie;
    await render(<HomeEntryExposure {...assignment("use_case_entry", { mayStore })} />);
    expect(document.cookie).toBe(cookieBefore);

    document.cookie = "to_home_entry=control; Path=/; Secure";
    await newPageLoad();
    await render(<HomeEntryExposure {...assignment("control", { mayStore })} />);
    expect(document.cookie).toBe(cookieBefore);
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });
});

describe("TM-15 homepage versions", () => {
  it("renders the control group exactly like the current homepage", () => {
    const current = renderToStaticMarkup(<RootPage locale="en" content={en} />);
    const control = renderToStaticMarkup(
      <RootPage locale="en" content={en} homeEntry={assignment("control")} />,
    );
    expect(control).toBe(current);
    expect(current).not.toContain("data-home-entry");
  });

  it("puts the three entries in the server HTML and changes nothing else", () => {
    const current = renderToStaticMarkup(<RootPage locale="en" content={en} />);
    const entry = renderToStaticMarkup(
      <RootPage locale="en" content={en} homeEntry={assignment("use_case_entry")} />,
    );
    const page = document.createElement("div");
    page.innerHTML = entry;
    const row = page.querySelector('[data-testid="home-use-case-entry"]')!;
    expect(row.querySelectorAll("button[data-home-entry]")).toHaveLength(3);
    expect(row.textContent).not.toMatch(/[\u2012-\u2015]|-/);
    expect(row.className).toContain("pointer-coarse:hidden");
    expect(row.className).toContain("supports-[-webkit-touch-callout:none]:hidden");
    row.remove();
    const before = document.createElement("div");
    before.innerHTML = current;
    expect(page.innerHTML).toBe(before.innerHTML);
  });
});

describe("TM-15 entries", () => {
  const shellNode = (report = true) => (
    <LazyGeneratorShell hero={en.generatorHero} ui={en.generatorUi} useCaseEntry={{ report }} />
  );
  const button = (entry: string) =>
    container.querySelector<HTMLButtonElement>(`[data-home-entry="${entry}"]`)!;

  it.each(["live", "edit", "popup"] as const)("%s runs its action inside the click and is reported", async (entry) => {
    shell.loaded = true;
    await render(shellNode());
    button(entry).click();
    // No waiting: the browser only accepts a floating window from the click itself.
    expect(shell.actions[entry]).toHaveBeenCalledTimes(1);
    expect(sent("home_entry_clicked")).toEqual([{ entry }]);
    for (const other of ["live", "edit", "popup"] as const) {
      if (other !== entry) expect(shell.actions[other]).not.toHaveBeenCalled();
    }
  });

  it("shows that the entries are not ready yet, then finishes an early click once", async () => {
    const states = () =>
      ["live", "edit", "popup"].map((entry) => button(entry).dataset.state);
    const hint = (entry: string) =>
      [...button(entry).querySelectorAll("span.col-start-1")]
        .filter((node) => !node.classList.contains("invisible"))
        .map((node) => node.textContent);
    await render(shellNode());
    expect(states()).toEqual(["loading", "loading", "loading"]);
    expect(hint("live")).toEqual(["Getting ready"]);
    expect(button("popup").disabled).toBe(true);

    await act(async () => { for (let index = 0; index < 3; index += 1) button("live").click(); });
    await act(async () => button("live").click());
    expect(states()).toEqual(["opening", "loading", "loading"]);
    expect(hint("live")).toEqual(["Opening soon"]);
    expect(shell.actions.live).not.toHaveBeenCalled();
    expect(sent("home_entry_clicked")).toEqual([{ entry: "live" }]);

    shell.loaded = true;
    await render(shellNode());
    expect(shell.actions.live).toHaveBeenCalledTimes(1);
    expect(states()).toEqual(["ready", "ready", "ready"]);
    expect(hint("live")).toEqual(["Copy a link for OBS"]);
    expect(button("popup").disabled).toBe(false);
    await render(shellNode());
    expect(shell.actions.live).toHaveBeenCalledTimes(1);
    expect(sent("home_entry_clicked")).toEqual([{ entry: "live" }]);
  });

  it("opens the last of two different early clicks and reports both", async () => {
    await render(shellNode());
    await act(async () => { button("live").click(); button("edit").click(); });
    shell.loaded = true;
    await render(shellNode());
    expect(shell.actions.live).not.toHaveBeenCalled();
    expect(shell.actions.edit).toHaveBeenCalledTimes(1);
    expect(sent("home_entry_clicked")).toEqual([{ entry: "live" }, { entry: "edit" }]);
  });

  it.each([[true, 0], [false, 1]])("on the homepage, a forced visit (%s) reports %i clicks", async (forced, reports) => {
    shell.loaded = true;
    await render(
      <RootPage locale="en" content={en} homeEntry={assignment("use_case_entry", { forced })} />,
    );
    button("edit").click();
    expect(shell.actions.edit).toHaveBeenCalledTimes(1);
    expect(sent("home_entry_clicked")).toHaveLength(reports);
  });

  it("passes the editor nothing new without the entries", async () => {
    shell.loaded = true;
    await render(<LazyGeneratorShell hero={en.generatorHero} ui={en.generatorUi} />);
    expect(Object.keys(shell.receiveProps.mock.lastCall![0]).sort()).toEqual(["embedded", "hero", "ui"]);
  });
});
