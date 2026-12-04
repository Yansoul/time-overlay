/**
 * Anonymous number carried by copied live links (`/live?...&lid=<id>`), so a
 * copy, a feedback answer and later `/live` loads can be joined.
 *
 * It is 128 random bits: nothing about the person, device or license goes in.
 * One browser keeps one number. Someone who answers once and later copies a
 * link with other settings is not asked again, so a number per copy would leave
 * that second link without an answer.
 */
export const LIVE_LINK_ID_PARAM = "lid";

const STORAGE_KEY = "timeoverlay.live-link-id.v1";
const LIVE_LINK_ID_PATTERN = /^[0-9a-f]{32}$/;

// Keeps the number stable for this page when storage is blocked.
let memoryId: string | null = null;

/** Anything but our own format is dropped, so hand-edited text never reaches analytics. */
export function parseLiveLinkId(value: string | null): string | null {
  return value !== null && LIVE_LINK_ID_PATTERN.test(value) ? value : null;
}

function createLiveLinkId(): string | null {
  try {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

/**
 * This browser's number, created on first use. Synchronous and never throws;
 * `null` only means the link is built without a number and still works.
 */
export function getLiveLinkId(): string | null {
  try {
    const stored = parseLiveLinkId(window.localStorage.getItem(STORAGE_KEY));
    if (stored !== null) {
      return stored;
    }
  } catch {
    // Blocked storage: fall through to the in-memory number.
  }

  memoryId ??= createLiveLinkId();
  if (memoryId !== null) {
    try {
      window.localStorage.setItem(STORAGE_KEY, memoryId);
    } catch {
      // Private mode or full quota.
    }
  }
  return memoryId;
}
