"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { LiveLinkCopy } from "@/content/live-link";
import {
  LIVE_CONTACT_MAX_LENGTH,
  LIVE_PAIN_POINT_MAX_LENGTH,
  LIVE_USE_CASES,
  type LiveFeedbackContext,
  type LiveUseCase,
} from "@/lib/live/live-feedback";
import {
  markLiveFeedbackShown,
  markLiveFeedbackSkipped,
  submitLiveFeedback,
  submitLiveUseCase,
} from "@/lib/live/live-feedback-client";

/** The thanks closes itself after this long, unless the pointer rests on it. */
export const FEEDBACK_THANKS_MS = 3000;
const TEXTAREA_MAX_HEIGHT = 100; // Four lines of text-sm plus padding and border.

const fieldClassName =
  "ph-no-capture w-full min-w-0 rounded-none border border-border/80 bg-background/65 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-tertiary";

const useCaseLabels: Record<LiveUseCase, keyof LiveLinkCopy> = {
  pre_stream: "useCasePreStream",
  intermission: "useCaseIntermission",
  game_challenge: "useCaseGame",
  talk_event: "useCaseTalk",
  other: "useCaseOther",
};

/**
 * Everything the card needs to survive being moved. The card is drawn inside
 * the live link dialog while that is open, and on the page after it closes,
 * which remounts it, so its state lives with the caller.
 */
export type FeedbackCardState = {
  context: LiveFeedbackContext;
  step: "use_case" | "feedback" | "thanks";
  painPoint: string;
  contact: string;
  company: string;
  /** Counted as asked once it has really been on screen. */
  counted: boolean;
  /** Plays the entrance only the first time. */
  entered: boolean;
  /** The dialog already said where the question is. */
  announced: boolean;
};

export function newFeedbackCard(
  context: LiveFeedbackContext,
  announced: boolean,
): FeedbackCardState {
  return {
    context,
    step: "use_case",
    painPoint: "",
    contact: "",
    company: "",
    counted: false,
    entered: false,
    announced,
  };
}

type LiveLinkFeedbackCardProps = {
  copy: LiveLinkCopy;
  state: FeedbackCardState;
  privacyHref: string;
  onChange: (patch: Partial<FeedbackCardState>) => void;
  /** Removes the card. `true` when focus was inside it and needs a new home. */
  onDone: (hadFocus: boolean) => void;
};

/**
 * Optional questions in the corner of the generator page, after a copy. The
 * interface never waits for the network and never reports a failed save.
 */
export function LiveLinkFeedbackCard({
  copy,
  state,
  privacyHref,
  onChange,
  onDone,
}: LiveLinkFeedbackCardProps) {
  const ids = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const painPointRef = useRef<HTMLTextAreaElement | null>(null);
  const focusFieldRef = useRef(false);
  const focusCardRef = useRef(false);
  const [holdThanks, setHoldThanks] = useState(false);
  const [statusText, setStatusText] = useState("");
  const { context, step, painPoint, contact, company } = state;

  const hasFocus = () =>
    rootRef.current?.contains(document.activeElement) ?? false;

  // Count it as asked only once it is visible, and only in a tab someone sees.
  useEffect(() => {
    if (state.counted) {
      return;
    }
    const count = () => {
      if (document.visibilityState === "hidden") {
        return false;
      }
      markLiveFeedbackShown(context.linkId);
      onChange({ counted: true });
      return true;
    };
    if (count()) {
      return;
    }
    const onVisible = () => {
      if (count()) {
        document.removeEventListener("visibilitychange", onVisible);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [state.counted, context.linkId, onChange]);

  useEffect(() => {
    if (!state.entered) {
      onChange({ entered: true });
    }
    // When the dialog did not announce it (narrow windows), say it here. The
    // delay lets screen readers notice the live region before it fills.
    if (!state.announced) {
      const timer = window.setTimeout(() => setStatusText(copy.useCaseQuestion), 100);
      onChange({ announced: true });
      return () => window.clearTimeout(timer);
    }
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a choice, go straight to the next field. A remount (the card moving
  // out of the closed dialog) leaves focus alone.
  useLayoutEffect(() => {
    if (step === "feedback" && focusFieldRef.current) {
      focusFieldRef.current = false;
      painPointRef.current?.focus({ preventScroll: true });
    }
    if (step === "thanks" && focusCardRef.current) {
      focusCardRef.current = false;
      rootRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  useEffect(() => {
    if (step !== "thanks" || holdThanks) {
      return;
    }
    const timer = window.setTimeout(() => onDone(hasFocus()), FEEDBACK_THANKS_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, holdThanks]);

  // Up to four lines, then the field scrolls by itself.
  useLayoutEffect(() => {
    const field = painPointRef.current;
    if (!field) {
      return;
    }
    field.style.removeProperty("height");
    if (field.scrollHeight + 2 > field.offsetHeight) {
      field.style.height = `${Math.min(field.scrollHeight + 2, TEXTAREA_MAX_HEIGHT)}px`;
    }
  }, [painPoint]);

  const dismiss = () => {
    if (step !== "thanks") {
      markLiveFeedbackSkipped(step, context.linkId);
    }
    onDone(hasFocus());
  };

  const chooseUseCase = (useCase: LiveUseCase) => {
    void submitLiveUseCase(useCase, context);
    focusFieldRef.current = true;
    onChange({ step: "feedback" });
  };

  const send = () => {
    if (!painPoint.trim() && !contact.trim()) {
      dismiss();
      return;
    }
    void submitLiveFeedback({ painPoint, contact, company }, context);
    // The form is about to disappear; keep focus on the card if it was there.
    focusCardRef.current = hasFocus();
    onChange({ step: "thanks" });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const composing = event.nativeEvent.isComposing || event.keyCode === 229;
    if (event.key === "Escape" && !composing) {
      // Escape closes only what has focus; the dialog ignores it here.
      event.preventDefault();
      dismiss();
    }
  };

  const handlePainPointKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      (event.ctrlKey || event.metaKey) &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      send();
    }
  };

  const headingId = `${ids}-heading`;
  const heading =
    step === "use_case"
      ? copy.useCaseQuestion
      : step === "feedback"
        ? copy.painPointQuestion
        : copy.feedbackThanks;

  return (
    <section
      aria-labelledby={headingId}
      className={`fixed bottom-5 right-5 z-40 flex w-[344px] max-w-[calc(100vw-2.5rem)] flex-col gap-3 border border-tertiary/45 bg-[linear-gradient(180deg,rgb(28_28_46/0.97),rgb(18_18_26/0.98))] p-4 text-left shadow-[0_0_26px_rgb(0_212_255/0.18),0_12px_32px_rgb(0_0_0/0.5)] outline-none ${
        state.entered
          ? ""
          : "transition-[opacity,translate] duration-[240ms] ease-out starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none"
      }`}
      // Clarity records the text of what is clicked; mask the answers there too.
      data-clarity-mask="true"
      data-live-feedback-card="true"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHoldThanks(true)}
      onMouseLeave={() => setHoldThanks(false)}
      ref={rootRef}
      tabIndex={-1}
    >
      <div className="flex items-start gap-3">
        <h2
          className="min-w-0 flex-1 text-base font-medium leading-6 text-foreground"
          id={headingId}
        >
          {step === "feedback" ? (
            <label htmlFor={`${ids}-pain-point`}>{heading}</label>
          ) : (
            heading
          )}
        </h2>
        {step === "thanks" ? null : (
          <button
            aria-label={copy.close}
            className="mt-1 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
            data-live-feedback-close="true"
            onClick={dismiss}
            type="button"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {step === "use_case" ? (
        <div aria-labelledby={headingId} className="flex flex-wrap gap-1" role="group">
          {LIVE_USE_CASES.map((useCase) => (
            <button
              className="min-h-9 flex-auto border border-border/80 bg-background/65 px-2.5 text-xs text-foreground transition-colors hover:border-tertiary/60"
              key={useCase}
              onClick={() => chooseUseCase(useCase)}
              type="button"
            >
              {copy[useCaseLabels[useCase]]}
            </button>
          ))}
        </div>
      ) : null}

      {step === "feedback" ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={handleSubmit}>
          <textarea
            className={`${fieldClassName} block h-[60px] resize-none py-[9px] leading-5`}
            data-clarity-mask="true"
            id={`${ids}-pain-point`}
            maxLength={LIVE_PAIN_POINT_MAX_LENGTH}
            onChange={(event) => onChange({ painPoint: event.target.value })}
            onKeyDown={handlePainPointKeyDown}
            ref={painPointRef}
            rows={2}
            value={painPoint}
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm text-muted-foreground" htmlFor={`${ids}-contact`}>
              {copy.contactQuestion}
            </label>
            <input
              autoComplete="off"
              className={`${fieldClassName} h-10`}
              data-clarity-mask="true"
              id={`${ids}-contact`}
              maxLength={LIVE_CONTACT_MAX_LENGTH}
              onChange={(event) => onChange({ contact: event.target.value })}
              placeholder={copy.contactPlaceholder}
              type="text"
              value={contact}
            />
          </div>
          {/* Honeypot: hidden from people and assistive tech, attractive to bots. */}
          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor={`${ids}-company`}>Company</label>
            <input
              autoComplete="off"
              id={`${ids}-company`}
              name="company"
              onChange={(event) => onChange({ company: event.target.value })}
              tabIndex={-1}
              type="text"
              value={company}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            {/* A new tab keeps the card and whatever was typed. */}
            <a
              className="text-[11px] leading-5 text-muted-foreground underline underline-offset-4 hover:text-foreground"
              href={privacyHref}
              rel="noopener"
              target="_blank"
            >
              {copy.feedbackPrivacy}
            </a>
            <Button
              className="h-10 rounded-none px-4 font-mono text-[11px] uppercase tracking-[0.24em]"
              type="submit"
              variant="outline"
            >
              {copy.feedbackSend}
            </Button>
          </div>
        </form>
      ) : null}

      <p className="sr-only" role="status">
        {step === "thanks" ? copy.feedbackThanks : statusText}
      </p>
    </section>
  );
}
