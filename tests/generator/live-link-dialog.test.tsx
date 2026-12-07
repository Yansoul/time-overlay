// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/"}
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LiveLinkDialog } from "@/components/generator/live-link-dialog";
import { createGeneratorSettings } from "@/lib/generator/defaults";
import type { GeneratorSettings } from "@/lib/generator/types";

let root: Root;
let container: HTMLDivElement;
const onClose = vi.fn();
const onUnlockPro = vi.fn();
const writeText = vi.fn();

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function renderDialog({
  open = true,
  settings = createGeneratorSettings(),
  isPro = false,
  locale = "en",
}: {
  open?: boolean;
  settings?: GeneratorSettings;
  isPro?: boolean;
  locale?: string;
} = {}) {
  await act(async () => {
    root.render(
      <LiveLinkDialog
        open={open}
        settings={settings}
        isPro={isPro}
        locale={locale}
        onClose={onClose}
        onUnlockPro={onUnlockPro}
      />,
    );
  });
}

function button(label: string): HTMLButtonElement {
  const match = [...container.querySelectorAll("button")].find(
    (element) => element.textContent?.trim() === label,
  );
  if (!match) {
    throw new Error(`Button not found: ${label}`);
  }
  return match;
}

function linkInput(): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>("input[readonly]");
  if (!input) {
    throw new Error("Link input not found");
  }
  return input;
}

describe("LiveLinkDialog", () => {
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    delete window.gtag;
    delete window.pvuv;
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  /** Turns on pvuv as on the production site and records what it is sent. */
  function recordPvuv() {
    vi.stubEnv("NODE_ENV", "production");
    window.pvuv = vi.fn<(...args: unknown[]) => void>();
  }

  function pvuvEvents(name: string) {
    return vi
      .mocked(window.pvuv!)
      .mock.calls.filter(([kind, event]) => kind === "event" && event === name)
      .map(([, , properties]) => properties);
  }

  it("renders nothing while closed", async () => {
    await renderDialog({ open: false });

    expect(container.innerHTML).toBe("");
  });

  it("opens on countdown with the generator duration in the link", async () => {
    await renderDialog({
      settings: createGeneratorSettings({ timer: { durationSeconds: 45 } }),
    });

    expect(linkInput().value).toContain("/live?v=1&mode=countdown&duration=45&");
    expect(container.textContent).toContain("Live timer for OBS");
  });

  it("blocks an until time in the past and disables copy", async () => {
    await renderDialog();

    await act(async () => button("Count down to a time").click());
    const until = container.querySelector<HTMLInputElement>(
      'input[type="datetime-local"]',
    );
    if (!until) {
      throw new Error("Until input not found");
    }
    await act(async () => setInputValue(until, "2020-01-01T00:00"));

    expect(container.textContent).toContain("Pick a time in the future.");
    expect(button("Copy").disabled).toBe(true);
    expect(button("Preview in a new tab").disabled).toBe(true);
  });

  it("resets an ending message to hold when switching to count up", async () => {
    await renderDialog();

    const endSelect = container.querySelector<HTMLSelectElement>("select");
    if (!endSelect) {
      throw new Error("End behavior select not found");
    }
    await act(async () => {
      endSelect.value = "message";
      endSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => button("Count up").click());

    expect(new URL(linkInput().value).searchParams.get("end")).toBe("hold");
    expect(new URL(linkInput().value).searchParams.get("message")).toBeNull();
  });

  it("locks a Pro template for a free user and calls onUnlockPro", async () => {
    await renderDialog({
      settings: createGeneratorSettings({
        templateId: "editor-amber-timecode",
      }),
      isPro: false,
    });

    expect(container.textContent).toContain("is a Pro template");
    expect(container.querySelector("input[readonly]")).toBeNull();
    await act(async () => button("Unlock Pro").click());
    expect(onUnlockPro).toHaveBeenCalledTimes(1);
  });

  it("adds the license for a Pro user with a stored token", async () => {
    window.localStorage.setItem(
      "timeoverlay.pro.v1",
      JSON.stringify({ token: "v1.test.token", savedAt: Date.now() }),
    );
    await renderDialog({
      settings: createGeneratorSettings({
        templateId: "editor-amber-timecode",
      }),
      isPro: true,
    });

    expect(linkInput().value).toContain("license=v1.test.token");
  });

  it("uses the Simplified Chinese copy for zh-hans", async () => {
    await renderDialog({ locale: "zh-hans" });

    expect(container.textContent).toContain("OBS 实时计时器");
    expect(container.textContent).toContain("你的链接");
    expect(container.textContent).toContain("复制");
  });

  it("copies the link and shows the copied state", async () => {
    await renderDialog();

    await act(async () => button("Copy").click());

    expect(writeText).toHaveBeenCalledWith(linkInput().value);
    expect(container.textContent).toContain("Copied");
  });

  function copiedLinkIds() {
    return writeText.mock.calls.map(([link]) =>
      new URL(link as string).searchParams.get("lid"),
    );
  }

  it("keeps one link number across repeat copies, new settings and reopening", async () => {
    await renderDialog();
    await act(async () => button("Copy").click());
    await act(async () => button("Count up").click());
    await act(async () => button("Copied").click());
    await renderDialog({ open: false });
    await renderDialog();
    await act(async () => button("Copy").click());

    const ids = copiedLinkIds();
    expect(ids).toHaveLength(3);
    expect(ids[0]).toMatch(/^[0-9a-f]{32}$/);
    expect(new Set(ids).size).toBe(1);
  });

  it("never sends the link number or link itself to gtag", async () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    await renderDialog({
      settings: createGeneratorSettings({ timer: { durationSeconds: 45 } }),
    });
    await act(async () => button("Copy").click());

    expect(gtag).toHaveBeenCalledWith("event", "live_link_copied", {
      mode: "countdown",
      durationSeconds: 45,
      templateId: expect.any(String),
      endBehavior: "hold",
      resolution: expect.any(String),
      isPro: false,
      proTemplate: false,
    });
    expect(JSON.stringify(gtag.mock.calls)).not.toContain(copiedLinkIds()[0]);
  });

  it("sends the link number to pvuv with every copy, and never the link", async () => {
    recordPvuv();
    const gtag = vi.fn();
    window.gtag = gtag;
    await renderDialog({
      settings: createGeneratorSettings({ timer: { durationSeconds: 45 } }),
    });
    await act(async () => button("Copy").click());
    await act(async () => button("Count up").click());
    await act(async () => button("Copied").click());

    const [linkId] = copiedLinkIds();
    expect(pvuvEvents("live_link_copied")).toEqual([
      {
        mode: "countdown",
        durationSeconds: 45,
        templateId: expect.any(String),
        endBehavior: "hold",
        resolution: expect.any(String),
        isPro: false,
        proTemplate: false,
        linkId,
      },
      expect.objectContaining({ mode: "countup", durationSeconds: undefined, linkId }),
    ]);
    const everything = JSON.stringify(vi.mocked(window.pvuv!).mock.calls);
    expect(everything).not.toContain("/live");
    expect(everything).not.toContain("http");
    expect(JSON.stringify(gtag.mock.calls)).not.toContain(linkId!);
  });

  it("still copies when analytics throws", async () => {
    window.gtag = vi.fn(() => {
      throw new Error("analytics broken");
    });
    await renderDialog();
    await act(async () => button("Copy").click());

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("Copied");
  });

  describe("question card after copying", () => {
    const send = vi.fn<typeof fetch>();
    const sent = () => send.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    const card = () => container.querySelector<HTMLElement>("[data-live-feedback-card]");
    const dialog = () => container.querySelector('[role="dialog"]');
    const wait = (ms: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
      });
    const copyLink = async () => {
      await act(async () => button("Copy").click());
      await wait(400);
    };
    const type = async (selector: string, value: string) => {
      const field = container.querySelector<HTMLTextAreaElement | HTMLInputElement>(selector)!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set?.call(
          field,
          value,
        );
        field.dispatchEvent(new Event("input", { bubbles: true }));
      });
      return field;
    };
    const escape = (target: EventTarget, init: KeyboardEventInit = {}) =>
      act(async () => {
        target.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true, ...init }),
        );
      });
    const closeCard = () =>
      act(async () => card()!.querySelector<HTMLButtonElement>("[data-live-feedback-close]")!.click());
    const contactSelector = 'input[placeholder^="Email"]';

    function setWide(wide: boolean) {
      vi.stubGlobal(
        "matchMedia",
        vi.fn(() => ({
          matches: wide,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      );
    }

    const shownCount = () => pvuvEvents("live_link_question_shown").length;

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      vi.resetModules();
      send.mockResolvedValue(new Response("{}"));
      vi.stubGlobal("fetch", send);
      setWide(true);
      recordPvuv();
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      send.mockReset();
    });

    // The "done" memory lives in the module, so each page load is a fresh copy.
    async function open(locale = "en") {
      const fresh = await import("@/components/generator/live-link-dialog");
      const render = (isOpen: boolean) =>
        act(async () =>
          root.render(
            <fresh.LiveLinkDialog
              isPro={false}
              locale={locale}
              onClose={onClose}
              onUnlockPro={onUnlockPro}
              open={isOpen}
              settings={createGeneratorSettings({ timer: { durationSeconds: 45 } })}
            />,
          ),
        );
      await render(true);
      return render;
    }

    async function reload() {
      await act(async () => root.unmount());
      root = createRoot(container);
      vi.resetModules();
    }

    it("appears beside the dialog 0.4 seconds after a copy, without taking focus", async () => {
      await open();
      button("Copy").focus();
      await act(async () => button("Copy").click());
      expect(dialog()!.querySelector('[role="status"]')?.textContent).toBe(
        "Copied. There's one optional question in the corner of the page.",
      );
      await wait(399);
      expect(card()).toBeNull();
      expect(shownCount()).toBe(0);
      await wait(1);

      // Inside the dialog element, so aria-modal and the focus loop include it.
      expect(dialog()!.contains(card())).toBe(true);
      expect(card()!.dataset.clarityMask).toBe("true");
      const name = document.getElementById(card()!.getAttribute("aria-labelledby")!);
      expect(name?.textContent).toBe("What's this timer for?");
      const group = card()!.querySelector('[role="group"]')!;
      expect([...group.querySelectorAll("button")].map((item) => item.textContent)).toEqual([
        "Before going live",
        "Break",
        "Game or challenge",
        "Talk or event",
        "Other",
      ]);
      expect(card()!.querySelector("[data-live-feedback-close]")?.getAttribute("aria-label")).toBe(
        "Close",
      );
      expect(document.activeElement).toBe(button("Copied"));
      expect(pvuvEvents("live_link_question_shown")).toEqual([{ linkId: copiedLinkIds()[0] }]);
    });

    it("stays away when the copy has to be done by hand", async () => {
      writeText.mockRejectedValueOnce(new Error("denied"));
      await open();
      await act(async () => button("Copy").click());
      await wait(1000);
      expect(card()).toBeNull();
      expect(shownCount()).toBe(0);
    });

    it("stays on the page after the dialog closes, even if it closed before the card appeared", async () => {
      const render = await open();
      await act(async () => button("Copy").click());
      await render(false);
      await wait(400);
      expect(dialog()).toBeNull();
      expect(card()?.textContent).toContain("What's this timer for?");
      expect(shownCount()).toBe(1);
    });

    it("counts the card as shown only once the tab is visible", async () => {
      let visibility: DocumentVisibilityState = "hidden";
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => visibility,
      });
      try {
        await open();
        await copyLink();
        expect(card()).not.toBeNull();
        expect(shownCount()).toBe(0);

        visibility = "visible";
        await act(async () => {
          document.dispatchEvent(new Event("visibilitychange"));
        });
        expect(shownCount()).toBe(1);
      } finally {
        delete (document as { visibilityState?: unknown }).visibilityState;
      }
    });

    it("saves the choice with the copied settings, then sends the optional answers", async () => {
      const gtag = vi.fn();
      window.gtag = gtag;
      const render = await open();
      await copyLink();
      await act(async () => button("Count up").click());
      await render(false);
      await act(async () => button("Break").click());
      expect(pvuvEvents("live_link_use_case_answered")).toEqual([
        { useCase: "intermission", linkId: copiedLinkIds()[0] },
      ]);
      expect(gtag).toHaveBeenCalledWith("event", "live_link_use_case_answered", {
        useCase: "intermission",
      });

      const painPoint = container.querySelector("textarea");
      expect(document.activeElement).toBe(painPoint);
      expect(painPoint?.dataset.clarityMask).toBe("true");
      expect(painPoint?.className).toContain("ph-no-capture");
      expect(document.getElementById(painPoint!.id)).toBe(painPoint);
      expect(container.querySelector(`label[for="${painPoint!.id}"]`)?.textContent).toBe(
        "What should we add or change?",
      );
      expect(sent()[0]).toMatchObject({
        kind: "use_case",
        useCase: "intermission",
        context: { timerMode: "countdown", durationSeconds: 45, uiLocale: "en" },
      });
      expect(container.querySelector('a[href="/privacy"]')?.getAttribute("target")).toBe(
        "_blank",
      );

      const field = await type("textarea", "Too small");
      await type(contactSelector, "me@example.test");
      await act(async () => {
        field.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true }),
        );
      });
      expect(sent()[1]).toMatchObject({
        kind: "feedback",
        painPoint: "Too small",
        contact: "me@example.test",
        company: "",
      });
      expect(card()?.textContent).toContain("Thank you!");
      expect(document.activeElement).toBe(card());
      expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/Too small|example\.test/);
      expect(JSON.stringify(vi.mocked(window.pvuv!).mock.calls)).not.toMatch(
        /Too small|example\.test/,
      );
      expect(pvuvEvents("live_link_question_skipped")).toEqual([]);

      await wait(3000);
      expect(card()).toBeNull();
    });

    it("keeps the thanks while the pointer rests on it", async () => {
      await open();
      await copyLink();
      await act(async () => button("Other").click());
      await type("textarea", "x");
      await act(async () => button("Send").click());
      await act(async () => {
        card()!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      });
      await wait(5000);
      expect(card()).not.toBeNull();
      await act(async () => {
        card()!.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
      });
      await wait(3000);
      expect(card()).toBeNull();
    });

    it("moves on without an error when saving fails", async () => {
      send.mockRejectedValue(new Error("offline"));
      await open();
      await copyLink();
      await act(async () => button("Other").click());
      await type("textarea", "x");
      await act(async () => button("Send").click());
      await wait(0);
      expect(card()?.textContent).toContain("Thank you!");
      expect(container.querySelector('[role="alert"]')).toBeNull();
    });

    it("treats an empty send as closing, and returns focus to Copy", async () => {
      await open();
      await copyLink();
      await act(async () => button("Other").click());
      await act(async () => button("Send").click());

      expect(sent()).toHaveLength(1);
      expect(card()).toBeNull();
      expect(document.activeElement).toBe(button("Copied"));
      expect(pvuvEvents("live_link_question_skipped")).toEqual([
        { step: "feedback", linkId: copiedLinkIds()[0] },
      ]);
    });

    it("never asks again after the card is closed", async () => {
      const render = await open();
      await copyLink();
      await closeCard();
      expect(card()).toBeNull();
      expect(pvuvEvents("live_link_question_skipped")).toEqual([
        { step: "use_case", linkId: copiedLinkIds()[0] },
      ]);

      await render(false);
      await render(true);
      await copyLink();
      expect(card()).toBeNull();

      await reload();
      await open();
      await copyLink();
      expect(card()).toBeNull();
      expect(send).not.toHaveBeenCalled();
    });

    it("shows once per page, and at most on two page loads when ignored", async () => {
      await open();
      await copyLink();
      await wait(2000);
      await copyLink();
      expect(container.querySelectorAll("[data-live-feedback-card]")).toHaveLength(1);
      expect(shownCount()).toBe(1);

      await reload();
      await open();
      await copyLink();
      expect(card()).not.toBeNull();
      expect(shownCount()).toBe(2);

      await reload();
      await open();
      await copyLink();
      expect(card()).toBeNull();
      expect(shownCount()).toBe(2);
    });

    it("lets Escape close only what has focus", async () => {
      await open();
      await copyLink();
      const firstOption = card()!.querySelector<HTMLButtonElement>('[role="group"] button')!;
      firstOption.focus();
      await escape(firstOption, { isComposing: true });
      await escape(firstOption, { keyCode: 229 } as KeyboardEventInit);
      expect(card()).not.toBeNull();
      await escape(firstOption);
      expect(card()).toBeNull();
      expect(onClose).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(button("Copied"));

      await escape(document);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("loops Tab from the end of the card back to the dialog", async () => {
      await open();
      await copyLink();
      const options = card()!.querySelectorAll<HTMLButtonElement>('[role="group"] button');
      options[options.length - 1].focus();
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
      });
      expect(document.activeElement).toBe(dialog()!.querySelector("button"));

      await act(async () => {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }),
        );
      });
      expect(document.activeElement).toBe(options[options.length - 1]);
    });

    it("waits for the dialog to close in a narrow window", async () => {
      setWide(false);
      const render = await open();
      await act(async () => button("Copy").click());
      expect(dialog()!.querySelector('[role="status"]')?.textContent).toBe("");
      await wait(400);
      expect(card()).toBeNull();
      expect(shownCount()).toBe(0);

      await render(false);
      expect(card()).not.toBeNull();
      expect(shownCount()).toBe(1);
      await wait(100);
      expect(card()!.querySelector('[role="status"]')?.textContent).toBe(
        "What's this timer for?",
      );

      // Reopening hides it again and keeps what was chosen.
      await act(async () => button("Break").click());
      await type("textarea", "Bigger digits");
      await render(true);
      expect(card()).toBeNull();
      await render(false);
      expect(container.querySelector("textarea")?.value).toBe("Bigger digits");
      expect(shownCount()).toBe(1);
    });

    it("uses the Chinese copy and privacy page", async () => {
      await open("zh-hans");
      await act(async () => button("复制").click());
      expect(dialog()!.querySelector('[role="status"]')?.textContent).toBe(
        "已复制。页面角落有一个选填的问题。",
      );
      await wait(400);
      expect(card()?.textContent).toContain("这个计时器用在什么场合？");
      await act(async () => button("开播前等待").click());
      expect(card()?.textContent).toContain("还想要什么功能，或有什么建议？");
      expect(card()?.textContent).toContain("愿意和我们聊聊吗？留个联系方式");
      expect(container.querySelector('input[placeholder="邮箱、微信、Discord 都行"]')).not.toBeNull();
      expect(container.querySelector('a[href="/zh-hans/privacy"]')?.textContent).toBe(
        "隐私政策",
      );
    });
  });
});
