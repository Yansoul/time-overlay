/**
 * TM-13: the duration field used to write every keystroke straight into the
 * normalized settings, so clearing the field snapped it to the 3s minimum and
 * the next digits were appended to that "3" (3 -> 31 -> 310 -> clamped 300,
 * plus a paywall). The field now edits a raw text draft and only validates
 * when the user confirms (blur, Enter, or an action such as Export).
 */

// Enough digits for any realistic request; longer pastes are rejected so the
// draft cannot grow into a number that loses precision.
const MAX_DRAFT_DIGITS = 7;

export type DurationDraft = {
  text: string;
  // The committed duration the draft was started from. A draft whose base no
  // longer matches the committed value is stale (the duration changed from
  // somewhere else) and is discarded.
  baseSeconds: number;
};

/**
 * Accepts digits only (surrounding whitespace from a paste is trimmed).
 * Returns null when the text should be rejected, so the field keeps its
 * previous draft instead of showing letters, signs or decimals.
 */
export function sanitizeDurationDraft(raw: string): string | null {
  const text = raw.trim();
  if (!/^\d*$/.test(text) || text.length > MAX_DRAFT_DIGITS) {
    return null;
  }
  return text;
}

export function getActiveDurationDraft(
  draft: DurationDraft | null,
  committedSeconds: number,
): DurationDraft | null {
  return draft && draft.baseSeconds === committedSeconds ? draft : null;
}

export type DurationDraftCommit =
  // Empty field: keep the duration the user had before they cleared it.
  | { kind: "restore" }
  | {
      kind: "commit";
      requestedSeconds: number;
      seconds: number;
      adjustedToMin: boolean;
      aboveMax: boolean;
    };

export function resolveDurationDraftCommit(
  text: string,
  { minSeconds, maxSeconds }: { minSeconds: number; maxSeconds: number },
): DurationDraftCommit {
  if (text === "") {
    return { kind: "restore" };
  }
  const requestedSeconds = Number.parseInt(text, 10);
  return {
    kind: "commit",
    requestedSeconds,
    seconds: Math.min(Math.max(requestedSeconds, minSeconds), maxSeconds),
    adjustedToMin: requestedSeconds < minSeconds,
    aboveMax: requestedSeconds > maxSeconds,
  };
}

/**
 * Arrow keys replace the old number-input spinner. They step within the
 * allowed range so a key press can never cross the free cap by itself.
 */
export function stepDurationDraft(
  text: string,
  fallbackSeconds: number,
  delta: number,
  { minSeconds, maxSeconds }: { minSeconds: number; maxSeconds: number },
): string {
  const current = text === "" ? fallbackSeconds : Number.parseInt(text, 10);
  return String(Math.min(Math.max(current + delta, minSeconds), maxSeconds));
}
