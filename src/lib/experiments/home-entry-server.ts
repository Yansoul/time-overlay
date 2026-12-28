import { createHash, randomUUID } from "node:crypto";

import { createClient } from "@vercel/global-config";

import { parseUserAgent } from "@/lib/analytics/environment";
import {
  extractCrawlerClientIp,
  isKnownCrawlerUserAgent,
} from "@/lib/analytics/pvuv-crawler";
import {
  HOME_ENTRY_EXPERIMENT,
  parseHomeEntryVariant,
  type HomeEntryAssignment,
  type HomeEntryVariant,
} from "./home-entry";

const SWITCH_TIMEOUT_MS = 300;

const AUTOMATED_USER_AGENT =
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|inspectiontool|googleother|ptst|facebookexternalhit|preview|phantom|puppeteer|playwright|selenium/i;

// Where PVUV stores nothing without consent: the EU and its outermost regions,
// the rest of the EEA, the UK and Switzerland.
const COOKIELESS_COUNTRIES = new Set(
  (
    "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " +
    "GF GP MQ MF RE YT AX IS LI NO SJ GB CH"
  ).split(" "),
);

export type HomeEntryRequest = {
  headers: Headers;
  /** The `to_home_entry` cookie from an earlier visit. */
  storedVariant?: string;
  /** The `home_entry` query parameter, for testing only. */
  forcedVariant?: string | string[];
};

type ResolveOptions = {
  env?: Record<string, string | undefined>;
  now?: () => Date;
};

export function isHomeEntryAudience(headers: Headers): boolean {
  const ua = headers.get("user-agent") ?? "";
  if (AUTOMATED_USER_AGENT.test(ua) || isKnownCrawlerUserAgent(ua)) {
    return false;
  }
  if (headers.get("sec-ch-ua-mobile") === "?1") {
    return false;
  }
  const { browser, deviceType } = parseUserAgent(ua);
  return deviceType === "desktop" && browser !== "unknown";
}

const FAILURE_LOG_INTERVAL_MS = 10 * 60_000;
const failureLoggedAt = new Map<string, number>();

/** Test hook: a new server process. */
export function resetHomeEntryFailureLog(): void {
  failureLoggedAt.clear();
}

/** One line per reason every ten minutes and server process, nothing about the visitor. */
function logSwitchFailure(reason: string): void {
  const now = Date.now();
  const last = failureLoggedAt.get(reason);
  if (last !== undefined && now - last < FAILURE_LOG_INTERVAL_MS) {
    return;
  }
  failureLoggedAt.set(reason, now);
  console.error("[home-entry] switch unavailable, test is off:", reason);
}

/** SDK messages are fixed texts. Others may quote an address, so only the type is kept. */
function describeFailure(error: unknown): string {
  if (!(error instanceof Error)) {
    return "unknown";
  }
  return error.message.startsWith("@vercel/global-config:")
    ? error.message
    : error.name;
}

/**
 * The switch is the item `home_use_case_entry` in the project's Vercel Global
 * Config (formerly Edge Config) store. Only a literal `true` turns the test on.
 * No store, no item, a slow answer or any error means off.
 */
export async function isHomeEntryEnabled(
  env: Record<string, string | undefined> = process.env,
): Promise<boolean> {
  const connection = env.GLOBAL_CONFIG ?? env.EDGE_CONFIG;
  if (!connection) {
    logSwitchFailure("no store connected");
    return false;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // By default the SDK answers with a value up to a week old when a read
    // fails. An old `true` must not outlive an outage, so that is turned off.
    const client = createClient(connection, {
      staleIfError: false,
      cache: "no-store",
    });
    const value = await Promise.race([
      client.get(HOME_ENTRY_EXPERIMENT),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new DOMException("", "TimeoutError")),
          SWITCH_TIMEOUT_MS,
        );
      }),
    ]);
    if (typeof value !== "boolean") {
      logSwitchFailure("item missing or not true/false");
    }
    return value === true;
  } catch (error) {
    logSwitchFailure(describeFailure(error));
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A visitor without a stored group gets one from a hash of the day, address and
 * browser. PVUV recognises cookieless visitors in Europe the same way, so one
 * PVUV visitor keeps one group for the day with nothing stored on the device.
 * The hash is not kept, logged or sent anywhere.
 */
export function assignHomeEntryVariant(
  headers: Headers,
  now: Date,
): HomeEntryVariant {
  const visitor =
    extractCrawlerClientIp(headers) ?? `no-address-${randomUUID()}`;
  const digest = createHash("sha256")
    .update(
      JSON.stringify([
        HOME_ENTRY_EXPERIMENT,
        now.toISOString().slice(0, 10),
        visitor,
        headers.get("user-agent"),
      ]),
    )
    .digest();
  return digest[0] % 2 === 0 ? "control" : "use_case_entry";
}

/** `null` means the visitor is not in the test and gets the current homepage. */
export async function resolveHomeEntry(
  { headers, storedVariant, forcedVariant }: HomeEntryRequest,
  options: ResolveOptions = {},
): Promise<HomeEntryAssignment | null> {
  if (!isHomeEntryAudience(headers)) {
    return null;
  }
  const forced = parseHomeEntryVariant(forcedVariant);
  if (forced) {
    return { variant: forced, forced: true, mayStore: false };
  }
  if (!(await isHomeEntryEnabled(options.env))) {
    return null;
  }
  const country = headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  return {
    variant:
      parseHomeEntryVariant(storedVariant) ??
      assignHomeEntryVariant(headers, (options.now ?? (() => new Date()))()),
    forced: false,
    mayStore:
      /^[A-Z]{2}$/.test(country ?? "") &&
      country !== "XX" &&
      !COOKIELESS_COUNTRIES.has(country as string),
  };
}
