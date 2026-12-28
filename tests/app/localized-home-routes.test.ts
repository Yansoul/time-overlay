import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";

import Home from "@/app/(default)/page";
import LocalizedHomePage, { generateStaticParams } from "@/app/(localized)/[locale]/page";
import { notFound } from "next/navigation";
import { getRootPageContent } from "@/content/root";
import { RootPage } from "@/components/site/root-page";
import { defaultLocale } from "@/lib/i18n";
import type { RootPageContent } from "@/content/root/types";

const mockContent = {
  metadata: {
    title: "Mocked Title",
    description: "Mock description",
  },
} as RootPageContent;

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
}));

const DESKTOP_CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers({ "user-agent": DESKTOP_CHROME, "x-real-ip": "203.0.113.7" }),
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined,
  }),
}));

vi.mock("@/content/root", () => ({
  getRootPageContent: vi.fn(async () => mockContent),
}));

describe("localized root routes", () => {
  const mockedGetRootPageContent = vi.mocked(getRootPageContent);
  const mockedNotFound = vi.mocked(notFound);

  beforeEach(() => {
    vi.clearAllMocks();
    cookieJar.clear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function turnHomeEntryOn() {
    const read = vi.fn(async () => Response.json(true));
    vi.stubEnv("GLOBAL_CONFIG", "https://global-config.vercel.com/ecfg_test?token=t");
    vi.stubGlobal("fetch", read);
    return read;
  }

  it("statically generates every non-default locale", async () => {
    expect(await generateStaticParams()).toEqual([
      { locale: "es" },
      { locale: "pt" },
      { locale: "ru" },
      { locale: "fr" },
      { locale: "de" },
      { locale: "ko" },
      { locale: "ja" },
      { locale: "fi" },
      { locale: "zh-hans" },
      { locale: "zh-hant" },
      { locale: "ar" },
      { locale: "th" },
      { locale: "cs" },
      { locale: "hi" },
      { locale: "nl" },
      { locale: "sv" },
    ]);
  });

  it("routes for an unsupported locale hit notFound", async () => {
    await expect(
      LocalizedHomePage({ params: Promise.resolve({ locale: "xx" }) }),
    ).rejects.toThrow("notFound");

    expect(mockedNotFound).toHaveBeenCalledTimes(1);
    expect(mockedGetRootPageContent).not.toHaveBeenCalled();
  });

  it("default locale under the prefixed route hits notFound", async () => {
    await expect(
      LocalizedHomePage({ params: Promise.resolve({ locale: defaultLocale }) }),
    ).rejects.toThrow("notFound");

    expect(mockedNotFound).toHaveBeenCalledTimes(1);
    expect(mockedGetRootPageContent).not.toHaveBeenCalled();
  });

  it("valid locale loads content and delegates to RootPage", async () => {
    const element = await LocalizedHomePage({ params: Promise.resolve({ locale: "es" }) });

    expect(mockedGetRootPageContent).toHaveBeenCalledWith("es");
    expect(mockedNotFound).not.toHaveBeenCalled();
    expect(element.type).toBe(RootPage);
    expect(element.props).toEqual({ locale: "es", content: mockContent });
  });

  it("never puts another locale in the TM-15 test", async () => {
    const read = turnHomeEntryOn();
    cookieJar.set("to_home_entry", "use_case_entry");
    const element = await LocalizedHomePage({ params: Promise.resolve({ locale: "es" }) });

    expect(element.props).toEqual({ locale: "es", content: mockContent });
    expect(read).not.toHaveBeenCalled();
  });

  it("root route loads the default locale and delegates to RootPage", async () => {
    const element = await Home({ searchParams: Promise.resolve({}) });

    expect(mockedGetRootPageContent).toHaveBeenCalledWith(defaultLocale);
    expect(element.type).toBe(RootPage);
    expect(element.props).toEqual({
      locale: defaultLocale,
      content: mockContent,
      homeEntry: null,
    });
  });

  it("root route passes the TM-15 group from the cookie or the test parameter", async () => {
    turnHomeEntryOn();
    for (const variant of ["control", "use_case_entry"]) {
      cookieJar.set("to_home_entry", variant);
      const stored = await Home({ searchParams: Promise.resolve({}) });
      expect(stored.props.homeEntry).toMatchObject({ variant, forced: false });

      cookieJar.clear();
      const forced = await Home({ searchParams: Promise.resolve({ home_entry: variant }) });
      expect(forced.props.homeEntry).toMatchObject({ variant, forced: true });
    }
  });
});
