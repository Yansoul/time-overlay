import type { BeforeSendFn, PostHog } from "posthog-js";

/**
 * Two values unlock Pro for whoever holds them: the license in a live link and
 * the Stripe checkout session id on the payment return URL. Analytics SDKs
 * attach page URLs in many places ($current_url, $session_entry_url,
 * $initial_*, $referrer, stack frames, heatmap keys), so every string is
 * checked instead of a list of property names.
 */
const REDACTED = "redacted";

export function redactSecrets(text: string): string {
  return text
    // A live link is nothing but settings plus the license: keep the path only.
    .replace(/(\/live)[?#][^\s"'<>]*/g, "$1")
    .replace(/((?:license|session_id)(?:=|%3D))[^&#\s"'<>%]+/gi, `$1${REDACTED}`)
    // The same values by shape, wherever else they turn up. No leading \b: in an
    // encoded URL the value directly follows "%3D".
    .replace(/v1\.[\w-]{8,}\.[\w-]{20,}/g, REDACTED)
    .replace(/cs_(?:live|test)_\w+/g, REDACTED);
}

function redactDeep(value: unknown): unknown {
  if (typeof value === "string") {
    return redactSecrets(value);
  }
  if (Array.isArray(value)) {
    return value.map(redactDeep);
  }
  if (value !== null && Object.prototype.toString.call(value) === "[object Object]") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => [redactSecrets(key), redactDeep(entry)]),
    );
  }
  return value;
}

type PersistedPostHog = Pick<PostHog, "persistence" | "sessionPersistence">;

/**
 * PostHog keeps page URLs in its own storage: the first visit
 * ($initial_person_info), the session entry ($client_session_props) and more.
 * Feature flag requests send some of them without going through `before_send`,
 * so every stored field is cleaned, in both localStorage and sessionStorage.
 * This also cleans browsers that stored them before this fix.
 */
export function redactPersistedSecrets(posthog: PersistedPostHog): void {
  for (const store of [posthog.persistence, posthog.sessionPersistence]) {
    if (!store?.props) {
      continue;
    }
    const changed: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(store.props)) {
      const clean = redactDeep(value);
      if (JSON.stringify(clean) !== JSON.stringify(value)) {
        changed[key] = clean;
      }
    }
    if (Object.keys(changed).length > 0) {
      // `register` writes the merged object back to storage.
      store.register(changed);
    }
  }
}

/** Drops the event if it cannot be cleaned: losing one beats leaking a license. */
export function createRedactingBeforeSend(posthog: PersistedPostHog): BeforeSendFn {
  return (event) => {
    if (event === null) {
      return null;
    }
    try {
      // The session entry URL is stored while this very event is built.
      redactPersistedSecrets(posthog);
      return redactDeep(event) as typeof event;
    } catch {
      return null;
    }
  };
}
