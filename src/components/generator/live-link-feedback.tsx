"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";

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
  markLiveFeedbackSkipped,
  submitLiveFeedback,
  submitLiveUseCase,
} from "@/lib/live/live-feedback-client";

const REVEAL_MS = 200;
const TEXTAREA_MAX_HEIGHT = 80; // Three lines of text-sm plus padding and border.

const fieldClassName =
  "ph-no-capture w-full min-w-0 rounded-none border border-border/80 bg-background/65 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-tertiary";

// Skip sits top right but comes last in the DOM, so Tab reaches the answers first.
const skipClassName =
  "col-start-2 row-start-1 self-center text-xs text-muted-foreground transition-colors hover:text-foreground";

const useCaseLabels: Record<LiveUseCase, keyof LiveLinkCopy> = {
  pre_stream: "useCasePreStream",
  intermission: "useCaseIntermission",
  game_challenge: "useCaseGame",
  talk_event: "useCaseTalk",
  other: "useCaseOther",
};

type LiveLinkFeedbackProps = {
  copy: LiveLinkCopy;
  /** The settings of the link that was copied, not later edits. */
  context: LiveFeedbackContext;
  privacyHref: string;
  /** The dialog's scrolling element. Short windows scroll to the question. */
  scrollRef: RefObject<HTMLDivElement | null>;
  /** Empty element above the panel. See the layout comment in the dialog. */
  spacerRef: RefObject<HTMLDivElement | null>;
  onSkip: () => void;
};

/**
 * Optional questions at the end of the live link dialog, after a copy. The
 * interface never waits for the network and never reports a failed save.
 */
export function LiveLinkFeedback({
  copy,
  context,
  privacyHref,
  scrollRef,
  spacerRef,
  onSkip,
}: LiveLinkFeedbackProps) {
  const ids = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const painPointRef = useRef<HTMLTextAreaElement | null>(null);
  const thanksRef = useRef<HTMLParagraphElement | null>(null);
  const [step, setStep] = useState<"use_case" | "feedback" | "thanks">("use_case");
  const [painPoint, setPainPoint] = useState("");
  const [contact, setContact] = useState("");
  const [company, setCompany] = useState("");

  // Keep the dialog's top edge where it was before the question appeared.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const spacer = spacerRef.current;
    if (!root || !spacer) {
      return;
    }
    const update = () => {
      spacer.style.flexBasis = `${root.getBoundingClientRect().height}px`;
    };
    update();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(root);
    return () => {
      observer?.disconnect();
      spacer.style.flexBasis = "";
    };
  }, [spacerRef]);

  // When the window is too short, bring the question into view as it opens.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) {
      return;
    }
    if (step === "feedback") {
      painPointRef.current?.focus({ preventScroll: true });
    } else if (step === "thanks") {
      thanksRef.current?.focus({ preventScroll: true });
    }
    const toEnd = (progress: number, from: number) => {
      const end = scroller.scrollHeight - scroller.clientHeight;
      scroller.scrollTop = from + (end - from) * progress;
    };
    if (
      step !== "use_case" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      toEnd(1, 0);
      return;
    }
    const from = scroller.scrollTop;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function follow(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / REVEAL_MS));
      toEnd(progress, from);
      // A little longer than the reveal, to include its last frame.
      if (now - startedAt < REVEAL_MS + 50) {
        frame = requestAnimationFrame(follow);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [step, scrollRef]);

  // One line at first, up to three, then the field scrolls by itself.
  useLayoutEffect(() => {
    const field = painPointRef.current;
    const scroller = scrollRef.current;
    if (!field || !scroller || painPoint === "") {
      field?.style.removeProperty("height");
      return;
    }
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight + 2, TEXTAREA_MAX_HEIGHT)}px`;
    scroller.scrollTop = scroller.scrollHeight;
  }, [painPoint, scrollRef]);

  const skip = () => {
    markLiveFeedbackSkipped(step === "use_case" ? "use_case" : "feedback", context.linkId);
    onSkip();
  };

  const chooseUseCase = (useCase: LiveUseCase) => {
    void submitLiveUseCase(useCase, context);
    setStep("feedback");
  };

  const send = () => {
    if (!painPoint.trim() && !contact.trim()) {
      skip();
      return;
    }
    void submitLiveFeedback({ painPoint, contact, company }, context);
    setStep("thanks");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send();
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

  return (
    // Clarity records the text of what is clicked; mask the answers there too.
    <div className="flow-root" data-clarity-mask="true" ref={rootRef}>
      {/* The negative margins leave room for focus rings inside the clipping. */}
      <div className="-mx-1 -mb-1 grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0">
        <div className="min-h-0 overflow-hidden px-1 pb-1">
          {step === "use_case" ? (
            <div
              aria-labelledby={`${ids}-use-case`}
              className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 pt-6"
              role="group"
            >
              <p className="text-sm font-medium text-foreground" id={`${ids}-use-case`}>
                {copy.useCaseQuestion}
              </p>
              <div className="col-span-2 row-start-2 flex flex-wrap gap-1">
                {LIVE_USE_CASES.map((useCase) => (
                  <button
                    className="min-h-9 flex-auto border border-border/80 px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                    key={useCase}
                    onClick={() => chooseUseCase(useCase)}
                    type="button"
                  >
                    {copy[useCaseLabels[useCase]]}
                  </button>
                ))}
              </div>
              <button className={skipClassName} onClick={skip} type="button">
                {copy.feedbackSkip}
              </button>
            </div>
          ) : null}

          {step === "feedback" ? (
            <form
              className="grid grid-cols-[1fr_auto] gap-x-3 pt-6"
              noValidate
              onSubmit={handleSubmit}
            >
              <label
                className="text-sm font-medium text-foreground"
                htmlFor={`${ids}-pain-point`}
              >
                {copy.painPointQuestion}
              </label>
              <div className="col-span-2 row-start-2">
                <textarea
                  className={`${fieldClassName} mt-2 block h-10 resize-none py-[9px] leading-5`}
                  data-clarity-mask="true"
                  id={`${ids}-pain-point`}
                  maxLength={LIVE_PAIN_POINT_MAX_LENGTH}
                  onChange={(event) => setPainPoint(event.target.value)}
                  onKeyDown={handlePainPointKeyDown}
                  ref={painPointRef}
                  rows={1}
                  value={painPoint}
                />
                <label
                  className="mt-4 block text-sm text-muted-foreground"
                  htmlFor={`${ids}-contact`}
                >
                  {copy.contactQuestion}
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    autoComplete="off"
                    className={`${fieldClassName} h-10 flex-1`}
                    data-clarity-mask="true"
                    id={`${ids}-contact`}
                    maxLength={LIVE_CONTACT_MAX_LENGTH}
                    onChange={(event) => setContact(event.target.value)}
                    placeholder={copy.contactPlaceholder}
                    type="text"
                    value={contact}
                  />
                  {/* Honeypot: hidden from people and assistive tech, attractive to bots. */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[10000px] h-px w-px overflow-hidden"
                  >
                    <label htmlFor={`${ids}-company`}>Company</label>
                    <input
                      autoComplete="off"
                      id={`${ids}-company`}
                      name="company"
                      onChange={(event) => setCompany(event.target.value)}
                      tabIndex={-1}
                      type="text"
                      value={company}
                    />
                  </div>
                  <Button
                    className="h-10 rounded-none px-4 font-mono text-[11px] uppercase tracking-[0.24em]"
                    type="submit"
                    variant="outline"
                  >
                    {copy.feedbackSend}
                  </Button>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                  {/* A new tab keeps the dialog and whatever was typed. */}
                  <a
                    className="underline underline-offset-4 hover:text-foreground"
                    href={privacyHref}
                    rel="noopener"
                    target="_blank"
                  >
                    {copy.feedbackPrivacy}
                  </a>
                </p>
              </div>
              <button className={skipClassName} onClick={skip} type="button">
                {copy.feedbackSkip}
              </button>
            </form>
          ) : null}

          {step === "thanks" ? (
            <p
              className="pt-6 text-sm text-foreground outline-none"
              ref={thanksRef}
              tabIndex={-1}
            >
              {copy.feedbackThanks}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
