import type { BeforeSendFn, PostHog } from "posthog-js";

/**
 * Two values unlock Pro for whoever holds them: the license in a live link and
 * the Stripe checkout session id on the payment return URL. Analytics SDKs
 * attach page URLs in many places ($current_url, $session_entry_url,
 * $initial_*, $referrer, stack frames, heatmap keys), so every string is
 * checked instead of a list of property names.
 */
const REDACTED = "redacted";
// PostHog's own storage key for the first URL and referrer it saw.
const INITIAL_PERSON_INFO = "$initial_person_info";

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

/**
 * PostHog stores the first URL it saw and sends it with feature flag requests,
 * which skip `before_send`. Also cleans browsers that stored it before this fix.
 */
export function redactStoredPersonInfo(
  posthog: Pick<PostHog, "get_property" | "register">,
): void {
  const stored: unknown = posthog.get_property(INITIAL_PERSON_INFO);
  if (!stored) {
    return;
  }
  const clean = redactDeep(stored);
  if (JSON.stringify(clean) !== JSON.stringify(stored)) {
    posthog.register({ [INITIAL_PERSON_INFO]: clean });
  }
}

/** Drops the event if it cannot be cleaned: losing one beats leaking a license. */
export function createRedactingBeforeSend(
  posthog: Pick<PostHog, "get_property" | "register">,
): BeforeSendFn {
  return (event) => {
    if (event === null) {
      return null;
    }
    try {
      redactStoredPersonInfo(posthog);
      return redactDeep(event) as typeof event;
    } catch {
      return null;
    }
  };
}
