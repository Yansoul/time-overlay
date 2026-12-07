import { trackEvent, trackPvuvOnlyEvent } from "@/lib/analytics/events";

import {
  LIVE_FEEDBACK_PATH,
  type LiveFeedbackContext,
  type LiveUseCase,
} from "./live-feedback";

/**
 * Browser side of the live link questions. Nothing here throws or rejects, and
 * nothing needs awaiting before the dialog moves on.
 */
const STORAGE_KEY = "timeoverlay.live-feedback.v1";
/** Ask again once if the first time was ignored, then stop. */
const MAX_PROMPTS = 2;

type PromptState = { done: boolean; shown: number };

// Keeps the answer for this page when storage is blocked.
let memoryState: PromptState = { done: false, shown: 0 };
let useCaseRequest: Promise<boolean> = Promise.resolve(true);

function readState(): PromptState {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (stored && typeof stored === "object") {
      return {
        done: stored.done === true || memoryState.done,
        shown: Math.max(Number(stored.shown) || 0, memoryState.shown),
      };
    }
  } catch {
    // Blocked storage or a damaged value: use what this page remembers.
  }
  return memoryState;
}

function writeState(state: PromptState): void {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full quota.
  }
}

/** True until this browser answered, skipped, or ignored the question twice. */
export function shouldAskLiveFeedback(): boolean {
  const { done, shown } = readState();
  return !done && shown < MAX_PROMPTS;
}

/** Call once each time the first question appears. */
export function markLiveFeedbackShown(linkId: string | null): void {
  const state = readState();
  writeState({ ...state, shown: state.shown + 1 });
  trackPvuvOnlyEvent("live_link_question_shown", { linkId });
}

/**
 * Call when the person chooses Skip. `step` tells skipping the question apart
 * from answering it and skipping the optional fields.
 */
export function markLiveFeedbackSkipped(
  step: "use_case" | "feedback",
  linkId: string | null,
): void {
  writeState({ ...readState(), done: true });
  trackPvuvOnlyEvent("live_link_question_skipped", { step, linkId });
}

async function post(body: Record<string, unknown>): Promise<boolean> {
  try {
    const response = await fetch(LIVE_FEEDBACK_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      // Finish even if the dialog or the tab is closed right after the click.
      keepalive: true,
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Saves the first answer on click. Resolves to whether it was stored. */
export function submitLiveUseCase(
  useCase: LiveUseCase,
  context: LiveFeedbackContext,
): Promise<boolean> {
  writeState({ ...readState(), done: true });
  useCaseRequest = post({ kind: "use_case", useCase, context });
  trackEvent("live_link_use_case_answered", { useCase }, { linkId: context.linkId });
  return useCaseRequest;
}

/**
 * Sends the optional answers. The text goes to our server only, never to
 * analytics. With both fields empty nothing is sent.
 */
export async function submitLiveFeedback(
  answers: {
    painPoint: string;
    contact: string;
    /** Value of the hidden honeypot field, if the form has one. */
    company?: string;
  },
  context: LiveFeedbackContext,
): Promise<boolean> {
  if (!answers.painPoint.trim() && !answers.contact.trim()) {
    return false;
  }
  // The team message looks up the first answer, so that one has to land first.
  await useCaseRequest;
  return post({ kind: "feedback", ...answers, context });
}
