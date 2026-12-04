import { redactSecrets } from "@/lib/analytics/redact-secrets";
import { GENERATOR_TEMPLATES } from "@/lib/generator/templates";
import { isEnabledLocale } from "@/lib/i18n";
import { parseLiveLinkId } from "@/lib/live/live-link-id";
import {
  LIVE_TIMER_MAX_SECONDS,
  type LiveTimerEndBehavior,
  type LiveTimerMode,
} from "@/lib/live/live-timer-config";

/** Request format between the live link dialog and `/api/live-feedback`. */
export const LIVE_FEEDBACK_PATH = "/api/live-feedback";
export const LIVE_FEEDBACK_MAX_BODY_BYTES = 16 * 1024;
export const LIVE_PAIN_POINT_MAX_LENGTH = 2000;
export const LIVE_CONTACT_MAX_LENGTH = 200;

/** Option ids are fixed by the spongy-nps survey. */
export const LIVE_USE_CASES = [
  "pre_stream",
  "intermission",
  "game_challenge",
  "talk_event",
  "other",
] as const;
export type LiveUseCase = (typeof LIVE_USE_CASES)[number];

export type LiveFeedbackContext = {
  timerMode: LiveTimerMode;
  /** Only meaningful for a countdown; see `liveDurationSeconds` in live-timer-config. */
  durationSeconds?: number;
  endBehavior: LiveTimerEndBehavior;
  templateId: string;
  uiLocale: string;
  linkId: string | null;
};

export type LiveFeedbackSubmission = {
  context: Partial<LiveFeedbackContext>;
} & (
  | { kind: "use_case"; useCase: LiveUseCase }
  | { kind: "feedback"; painPoint: string; contact: string }
);

export type LiveFeedbackParseResult =
  | { kind: "valid"; value: LiveFeedbackSubmission }
  | { kind: "spam" }
  | { kind: "invalid" };

const MODES: readonly LiveTimerMode[] = ["countdown", "until", "countup"];
const END_BEHAVIORS: readonly LiveTimerEndBehavior[] = ["hold", "hide", "message", "loop"];
// Everything but tab and line breaks; unpaired surrogates cannot be stored either.
const UNSAFE_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]|\p{Surrogate}/gu;

function oneOf<T extends string>(values: readonly T[], value: unknown): T | undefined {
  return values.find((candidate) => candidate === value);
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  // Someone may paste their whole live link, which can hold a Pro license.
  return redactSecrets(value.slice(0, maxLength).replace(UNSAFE_CHARACTERS, "")).trim();
}

/** Keeps known fields with known values. A bad one is dropped, not the answer. */
function parseContext(input: unknown): Partial<LiveFeedbackContext> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const timerMode = oneOf(MODES, raw.timerMode);
  const duration = raw.durationSeconds;
  return {
    timerMode,
    durationSeconds:
      timerMode === "countdown" &&
      typeof duration === "number" &&
      Number.isInteger(duration) &&
      duration >= 1 &&
      duration <= LIVE_TIMER_MAX_SECONDS
        ? duration
        : undefined,
    endBehavior: oneOf(END_BEHAVIORS, raw.endBehavior),
    templateId: GENERATOR_TEMPLATES.find(({ id }) => id === raw.templateId)?.id,
    uiLocale:
      typeof raw.uiLocale === "string" && isEnabledLocale(raw.uiLocale)
        ? raw.uiLocale
        : undefined,
    linkId: typeof raw.linkId === "string" ? parseLiveLinkId(raw.linkId) : null,
  };
}

export function parseLiveFeedback(body: unknown): LiveFeedbackParseResult {
  if (!body || typeof body !== "object") {
    return { kind: "invalid" };
  }
  const input = body as Record<string, unknown>;
  // Honeypot: people never see or fill the "company" field.
  if (typeof input.company === "string" && input.company.trim() !== "") {
    return { kind: "spam" };
  }
  const context = parseContext(input.context);

  if (input.kind === "use_case") {
    const useCase = oneOf(LIVE_USE_CASES, input.useCase);
    return useCase
      ? { kind: "valid", value: { kind: "use_case", useCase, context } }
      : { kind: "invalid" };
  }
  if (input.kind === "feedback") {
    const painPoint = cleanText(input.painPoint, LIVE_PAIN_POINT_MAX_LENGTH);
    const contact = cleanText(input.contact, LIVE_CONTACT_MAX_LENGTH);
    // An empty submission would use up this person's only answer.
    return painPoint || contact
      ? { kind: "valid", value: { kind: "feedback", painPoint, contact, context } }
      : { kind: "invalid" };
  }
  return { kind: "invalid" };
}
