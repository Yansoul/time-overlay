import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  assignHomeEntryVariant,
  isHomeEntryEnabled,
  resetHomeEntryFailureLog,
  resolveHomeEntry,
} from "@/lib/experiments/home-entry-server";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const env = { GLOBAL_CONFIG: "https://global-config.vercel.com/ecfg_test?token=secret" };
const NOW = new Date("2027-01-02T12:00:00Z");

function answer(value: unknown, status = 200) {
  return vi.fn(async () => Response.json(value, { status })) as unknown as typeof fetch;
}
function request(overrides: Record<string, string> = {}) {
  return new Headers({
    "user-agent": CHROME,
    "x-real-ip": "203.0.113.7",
    "x-vercel-ip-country": "US",
    ...overrides,
  });
}
function resolve(
  overrides: Record<string, string> = {},
  extra: { storedVariant?: string; forcedVariant?: string } = {},
  fetchImpl = answer(true),
) {
  vi.stubGlobal("fetch", fetchImpl);
  return resolveHomeEntry(
    { headers: request(overrides), ...extra },
    { env, now: () => NOW },
  );
}
const logged = () => vi.mocked(console.error).mock.calls.map((call) => call.join(" "));

beforeEach(() => {
  resetHomeEntryFailureLog();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("TM-15 group split", () => {
  it("splits visitors about evenly", () => {
    let entry = 0;
    const total = 10_000;
    for (let index = 0; index < total; index += 1) {
      const ip = `10.${index >> 16}.${(index >> 8) & 255}.${index & 255}`;
      if (assignHomeEntryVariant(request({ "x-real-ip": ip }), NOW) === "use_case_entry") {
        entry += 1;
      }
    }
    // Five standard deviations either side of half.
    expect(entry / total).toBeGreaterThan(0.475);
    expect(entry / total).toBeLessThan(0.525);
  });

  it("also splits visitors whose address is missing", () => {
    const headers = new Headers({ "user-agent": CHROME });
    const seen = new Set(
      Array.from({ length: 60 }, () => assignHomeEntryVariant(headers, NOW)),
    );
    expect(seen.size).toBe(2);
  });

  it("keeps a visitor without storage in one group all day", async () => {
    for (let index = 1; index <= 20; index += 1) {
      const ip = { "x-real-ip": `198.51.100.${index}`, "x-vercel-ip-country": "DE" };
      const morning = assignHomeEntryVariant(request(ip), new Date("2027-01-02T00:01:00Z"));
      const night = assignHomeEntryVariant(request(ip), new Date("2027-01-02T23:59:00Z"));
      expect(night).toBe(morning);
      expect((await resolve(ip))?.variant).toBe(morning);
    }
  });

  it("keeps the stored group on later days and from other addresses", async () => {
    for (const storedVariant of ["control", "use_case_entry"]) {
      for (let index = 1; index <= 10; index += 1) {
        const result = await resolve({ "x-real-ip": `198.51.100.${index}` }, { storedVariant });
        expect(result?.variant).toBe(storedVariant);
      }
    }
  });

  it("ignores a stored value that is not a group", async () => {
    expect((await resolve({}, { storedVariant: "winner" }))?.variant).toBe(
      assignHomeEntryVariant(request(), NOW),
    );
  });

  it("uses each of the day, the address and the browser", () => {
    const groups = (vary: (index: number) => [Headers, Date]) =>
      new Set(Array.from({ length: 40 }, (_, index) => assignHomeEntryVariant(...vary(index)))).size;
    expect(groups(() => [request(), NOW])).toBe(1);
    expect(groups((index) => [request({ "x-real-ip": `198.51.100.${index}` }), NOW])).toBe(2);
    expect(groups((index) => [request(), new Date(NOW.getTime() + index * 86_400_000)])).toBe(2);
    expect(groups((index) => [request({ "user-agent": CHROME.replace("143", String(100 + index)) }), NOW])).toBe(2);
  });

  it.each([
    ["Firefox", (index: number) => `Mozilla/5.0 (Windows NT 10.0; rv:145.0) Gecko/20100101 Firefox/145.${index}`],
    ["Safari", (index: number) => `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.${index} Safari/605.1.15`],
    ["Chrome", () => CHROME],
  ])("gives %s visitors both versions", (_name, ua) => {
    const entry = Array.from({ length: 400 }, (_, index) =>
      assignHomeEntryVariant(
        request({ "user-agent": ua(index % 5), "x-real-ip": `10.1.${index >> 8}.${index & 255}` }),
        NOW,
      ),
    ).filter((variant) => variant === "use_case_entry").length;
    expect(entry).toBeGreaterThan(150);
    expect(entry).toBeLessThan(250);
  });

  it.each([
    // The 27 EU members
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
    "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    // EU regions with their own code, and Svalbard
    "GF", "GP", "MQ", "MF", "RE", "YT", "AX", "SJ",
    // The rest of the EEA, the UK and Switzerland
    "IS", "LI", "NO", "GB", "CH",
    "de",
  ])(
    "does not let the browser store a group in %s",
    async (country) => {
      const result = await resolve({ "x-vercel-ip-country": country });
      expect(result).toMatchObject({ mayStore: false, forced: false });
    },
  );

  it("does not let the browser store a group when the country is unknown", async () => {
    expect((await resolve({ "x-vercel-ip-country": "" }))?.mayStore).toBe(false);
    expect((await resolve({ "x-vercel-ip-country": "XX" }))?.mayStore).toBe(false);
  });

  it("lets the browser store a group elsewhere", async () => {
    expect((await resolve())?.mayStore).toBe(true);
    expect((await resolve({ "x-vercel-ip-country": "JP" }))?.mayStore).toBe(true);
  });
});

describe("TM-15 audience", () => {
  it.each([
    ["iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"],
    ["Android phone", "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36"],
    ["Android tablet", "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"],
    ["iPad", "Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1"],
    ["Googlebot", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/143.0.0.0 Safari/537.36"],
    ["Bingbot", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/143.0.0.0 Safari/537.36"],
    ["AhrefsBot", "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)"],
    ["ChatGPT-User", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot"],
    ["Meta crawler", "meta-externalagent/1.1 Chrome/143.0.0.0 Safari/537.36"],
    ["GoogleOther", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GoogleOther) Chrome/143.0.0.0 Safari/537.36"],
    ["WebPageTest", `${CHROME} PTST/250101.000000`],
    ["Lighthouse", `${CHROME} Chrome-Lighthouse`],
    ["headless Chrome", CHROME.replace("Chrome/", "HeadlessChrome/")],
    ["curl", "curl/8.7.1"],
    ["no user agent", ""],
  ])("leaves out %s, even with a stored or forced group", async (_name, ua) => {
    const fetchImpl = answer(true);
    for (const extra of [{}, { storedVariant: "use_case_entry" }, { forcedVariant: "use_case_entry" }]) {
      expect(await resolve({ "user-agent": ua }, extra, fetchImpl)).toBeNull();
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("leaves out a phone that asks for the desktop site", async () => {
    expect(await resolve({ "sec-ch-ua-mobile": "?1" })).toBeNull();
  });

  it.each([
    ["Edge", `${CHROME} Edg/143.0.0.0`],
    ["Firefox", "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0"],
    ["Safari", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15"],
    ["Linux Chrome", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"],
  ])("includes desktop %s", async (_name, ua) => {
    expect(await resolve({ "user-agent": ua })).not.toBeNull();
  });
});

describe("TM-15 switch", () => {
  const enabled = (value: typeof fetch, environment: Record<string, string> = env) => {
    vi.stubGlobal("fetch", value);
    return isHomeEntryEnabled(environment);
  };

  it("reads one item with the store's token and never from a cache", async () => {
    const read = answer(true);
    expect(await enabled(read)).toBe(true);
    const [url, init] = vi.mocked(read).mock.calls[0];
    expect(url).toBe(
      "https://global-config.vercel.com/ecfg_test/item/home_use_case_entry?version=1",
    );
    expect(init?.cache).toBe("no-store");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer secret");
    expect(logged()).toEqual([]);
  });

  it("accepts the older EDGE_CONFIG variable", async () => {
    expect(await enabled(answer(true), { EDGE_CONFIG: env.GLOBAL_CONFIG })).toBe(true);
  });

  it("does not fall back to an earlier true when a later read fails", async () => {
    const tagged = vi.fn(async () =>
      Response.json(true, { headers: { etag: '"1"' } }),
    ) as unknown as typeof fetch;
    const store = { GLOBAL_CONFIG: "https://global-config.vercel.com/ecfg_stale?token=t" };
    expect(await enabled(tagged, store)).toBe(true);
    expect(await enabled(answer(true, 503), store)).toBe(false);
    expect(
      await enabled(vi.fn(async () => { throw new TypeError("fetch failed"); }) as unknown as typeof fetch, store),
    ).toBe(false);
  });

  it.each([
    ["false", answer(false)],
    ["the text true", answer("true")],
    ["null", answer(null)],
    ["an object", answer({ enabled: true })],
    ["a missing item", answer({ error: "not found" }, 404)],
    ["a rejected token", answer(true, 401)],
    ["a server error", answer(true, 500)],
    ["a network error", vi.fn(async () => { throw new TypeError("fetch failed"); }) as unknown as typeof fetch],
    ["a broken body", vi.fn(async () => new Response("<html>")) as unknown as typeof fetch],
  ])("shows everyone the current homepage on %s", async (_name, fetchImpl) => {
    expect(await resolve({}, {}, fetchImpl)).toBeNull();
    expect(await resolve({}, { storedVariant: "use_case_entry" }, fetchImpl)).toBeNull();
  });

  it("waits 300 ms for the switch and no longer", async () => {
    vi.useFakeTimers();
    let result: unknown = "waiting";
    const hanging = vi.fn(() => new Promise<Response>(() => undefined)) as unknown as typeof fetch;
    void resolve({}, {}, hanging).then((value) => { result = value; });
    await vi.advanceTimersByTimeAsync(299);
    expect(result).toBe("waiting");
    await vi.advanceTimersByTimeAsync(1);
    expect(result).toBeNull();
    expect(logged()).toEqual([expect.stringContaining("TimeoutError")]);
  });

  it("is off without a store or with an unreadable connection string", async () => {
    const read = answer(true);
    expect(await enabled(read, {})).toBe(false);
    expect(await enabled(read, { GLOBAL_CONFIG: "nonsense" })).toBe(false);
    expect(read).not.toHaveBeenCalled();
    expect(logged()).toHaveLength(2);
  });

  it("logs a failure once per ten minutes without the visitor or the token", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const failing = vi.fn(async () => {
      throw new TypeError("fetch https://global-config.vercel.com/?token=secret failed");
    }) as unknown as typeof fetch;
    for (let index = 0; index < 5; index += 1) await resolve({}, {}, failing);
    expect(logged()).toEqual(["[home-entry] switch unavailable, test is off: TypeError"]);

    await resolve({}, {}, answer(true, 401));
    expect(logged()).toHaveLength(2);
    expect(logged()[1]).toContain("Unauthorized");

    vi.setSystemTime(Date.now() + 10 * 60_000);
    await resolve({}, {}, failing);
    expect(logged()).toHaveLength(3);
    expect(logged().join()).not.toMatch(/secret|203\.0\.113|Mozilla/);
  });

  it("logs a missing or mistyped item, and nothing when the test is simply off", async () => {
    await enabled(answer(false));
    expect(logged()).toEqual([]);
    await enabled(answer("true"));
    expect(logged()).toEqual([expect.stringContaining("item missing or not true/false")]);
  });
});

describe("TM-15 forced groups", () => {
  it.each(["control", "use_case_entry"])("shows %s without the switch and stores nothing", async (forcedVariant) => {
    expect(await resolve({}, { forcedVariant }, answer(false))).toEqual({
      variant: forcedVariant,
      forced: true,
      mayStore: false,
    });
  });

  it("ignores anything else in the parameter", async () => {
    expect(await resolve({}, { forcedVariant: "b" }, answer(false))).toBeNull();
    expect((await resolve({}, { forcedVariant: "b" }))?.forced).toBe(false);
  });
});
