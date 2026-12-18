import { redactSecrets } from "./redact-secrets";
import { PVUV_API_ORIGIN } from "./pvuv-config";

/**
 * A live link is the settings plus, for Pro, the license, and f.js reports the
 * page address, the referrer and error file names as they are. On the live
 * page every request to pvuv is cleaned here, at the last step before it
 * leaves the browser, so it does not matter which field or which moment the
 * script read the address from.
 *
 * f.js sends JSON text with `navigator.sendBeacon` or `fetch`. Anything else
 * bound for pvuv (a body that is not text, invalid JSON, a query string on the
 * request itself, an XMLHttpRequest) is dropped: losing an event beats leaking
 * a license.
 */

const URL_START = /^https?:\/\//i;
// A URL inside other text, such as an error message.
const EMBEDDED_URL_QUERY = /(https?:\/\/[^\s?#"'<>]*)[?#][^\s"'<>)]*/gi;
// f.js reports the last path segment of an error's file. For an inline script
// that is the page itself: "live?v=1&..." or "<roomId>#<controlToken>".
const LIVE_SEGMENT_QUERY = /\blive[?#][^\s"'<>)]*/g;
const SYNC_ROOM_PATH = /^(\/sync\/(?:control|display))\/[^/]+/;
const SYNC_API_ROOM_PATH = /^(\/api\/rooms)\/[^/]+/;
const SYNC_INLINE_SEGMENT = /\b(control|display)\/[^\s"'<>?#)]*(?:[?#][^\s"'<>)]*)?/g;
const HASH_SECRET_SEGMENT = /\b[A-Za-z0-9_-]{16,}[?#][^\s"'<>)]*/g;

function normalizePathname(pathname: string): string {
  if (SYNC_ROOM_PATH.test(pathname)) {
    return pathname.replace(SYNC_ROOM_PATH, "$1/:room");
  }
  if (SYNC_API_ROOM_PATH.test(pathname)) {
    return pathname.replace(SYNC_API_ROOM_PATH, "$1/:room");
  }
  return pathname;
}

/** A URL keeps only its origin and redacted path. Other text loses link queries and secrets. */
export function redactPvuvText(text: string): string {
  if (URL_START.test(text)) {
    try {
      const url = new URL(text);
      return redactSecrets(url.origin + normalizePathname(url.pathname));
    } catch {
      // Not a URL after all; clean it as text.
    }
  }
  return redactSecrets(
    text
      .replace(EMBEDDED_URL_QUERY, "$1")
      .replace(LIVE_SEGMENT_QUERY, "live")
      .replace(SYNC_INLINE_SEGMENT, "$1/:room")
      .replace(HASH_SECRET_SEGMENT, ":room"),
  );
}

function redactValue(value: unknown): unknown {
  if (typeof value === "string") {
    return redactPvuvText(value);
  }
  if (Array.isArray(value)) {
    return value.map(redactValue);
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [redactPvuvText(key), redactValue(entry)]),
    );
  }
  return value;
}

export type PvuvRedactionOptions = {
  /**
   * Drop automatic `pageview` entries while keeping explicit custom events.
   */
  dropPageviews?: boolean;
  /**
   * Strict allowlist mode: keep ONLY events whose `e` name starts with this
   * prefix (e.g. `"popup_"` on `/popup-timer/window`), automatically filtering
   * out `pageview`, `page_leave`, and all other automatic `f.js` events.
   */
  allowedEventPrefix?: string;
};

function isPageviewEntry(value: unknown): boolean {
  return (
    value !== null &&
    typeof value === "object" &&
    "e" in value &&
    (value as { e?: unknown }).e === "pageview"
  );
}

function matchesAllowedPrefix(value: unknown, prefix: string): boolean {
  return (
    value !== null &&
    typeof value === "object" &&
    "e" in value &&
    typeof (value as { e?: unknown }).e === "string" &&
    ((value as { e: string }).e).startsWith(prefix)
  );
}

/** The cleaned request body, or `null` when it cannot be read or has nothing to send. */
export function redactPvuvBody(
  body: unknown,
  options: PvuvRedactionOptions = {},
): string | null {
  if (typeof body !== "string") {
    return null;
  }
  try {
    const cleaned = redactValue(JSON.parse(body));
    const shouldKeep = (item: unknown): boolean => {
      if (options.allowedEventPrefix) {
        return matchesAllowedPrefix(item, options.allowedEventPrefix);
      }
      if (options.dropPageviews) {
        return !isPageviewEntry(item);
      }
      return true;
    };

    if (options.allowedEventPrefix || options.dropPageviews) {
      if (Array.isArray(cleaned)) {
        const kept = cleaned.filter(shouldKeep);
        if (kept.length === 0) {
          return null;
        }
        return JSON.stringify(kept);
      }
      if (!shouldKeep(cleaned)) {
        return null;
      }
    }
    return JSON.stringify(cleaned);
  } catch {
    return null;
  }
}

type PvuvTarget = { kind: "other" } | { kind: "pvuv"; sendable: boolean };

function classify(url: string, base: string): PvuvTarget {
  let parsed: URL;
  try {
    parsed = new URL(url, base);
  } catch {
    return { kind: "other" };
  }
  if (parsed.origin !== PVUV_API_ORIGIN) {
    return { kind: "other" };
  }
  return { kind: "pvuv", sendable: parsed.search === "" && parsed.hash === "" };
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }
  return input instanceof URL ? input.href : input.url;
}

const installed = new WeakSet<Window>();

/**
 * f.js does not use XMLHttpRequest. If a later version does, its requests to
 * pvuv are not sent, because they could not be cleaned here.
 */
function blockPvuvXhr(target: Window & typeof globalThis): void {
  const prototype = target.XMLHttpRequest?.prototype;
  if (!prototype) {
    return;
  }
  const blocked = new WeakSet<XMLHttpRequest>();
  const open = prototype.open;
  const send = prototype.send;
  prototype.open = function (this: XMLHttpRequest, ...args: unknown[]) {
    if (classify(String(args[1]), target.location.href).kind === "pvuv") {
      blocked.add(this);
    } else {
      blocked.delete(this);
    }
    return Reflect.apply(open, this, args);
  } as XMLHttpRequest["open"];
  prototype.send = function (this: XMLHttpRequest, ...args: unknown[]) {
    if (blocked.has(this)) {
      return;
    }
    return Reflect.apply(send, this, args);
  } as XMLHttpRequest["send"];
}

/**
 * Wraps `fetch` and `navigator.sendBeacon` so requests to pvuv are cleaned,
 * and blocks XMLHttpRequest to pvuv. Every other request passes through
 * untouched. Call before f.js loads.
 */
export function installPvuvRedaction(
  target: Window & typeof globalThis = window,
  options: PvuvRedactionOptions = {},
): void {
  if (installed.has(target)) {
    return;
  }

  const navigator = target.navigator;
  const sendBeacon = navigator.sendBeacon;
  if (typeof sendBeacon === "function") {
    navigator.sendBeacon = function (url: string | URL, data?: BodyInit | null): boolean {
      const destination = classify(String(url), target.location.href);
      if (destination.kind === "other") {
        return sendBeacon.call(navigator, url, data);
      }
      const body = destination.sendable ? redactPvuvBody(data, options) : null;
      // `true` tells the script the beacon was queued, so it does not retry.
      return body === null ? true : sendBeacon.call(navigator, url, body);
    };
  }

  const fetch = target.fetch;
  target.fetch = function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const destination = classify(requestUrl(input), target.location.href);
    if (destination.kind === "other") {
      return fetch.call(target, input, init);
    }
    // A Request object's body cannot be read synchronously, so it is not sent.
    const isRequest = typeof input === "object" && !(input instanceof URL);
    const body =
      destination.sendable && !isRequest
        ? redactPvuvBody(init?.body, options)
        : null;
    if (body === null) {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return fetch.call(target, input, { ...init, body });
  };

  blockPvuvXhr(target);
  installed.add(target);
}
