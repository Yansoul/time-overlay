"use client";

import { Download, LoaderCircle, PictureInPicture2, Radio } from "lucide-react";

import type { HomeEntryUseCase } from "@/lib/experiments/home-entry";

const ENTRIES = [
  {
    useCase: "live",
    icon: Radio,
    title: "Use it in a live stream",
    hint: "Copy a link for OBS",
  },
  {
    useCase: "edit",
    icon: Download,
    title: "Add it to a video",
    hint: "Export a file",
  },
  {
    useCase: "popup",
    icon: PictureInPicture2,
    title: "Keep it on my desktop",
    hint: "Open a floating timer",
  },
] as const;

type HomeUseCaseEntryProps = {
  /** False until the editor has loaded. */
  ready: boolean;
  /** The entry clicked before that. It opens once the editor is there. */
  pending: HomeEntryUseCase | null;
  onSelect: (useCase: HomeEntryUseCase) => void;
  onPopupIntent: () => void;
};

/**
 * The row is hidden where `isTouchTablet()` is true, without waiting for
 * scripts. All hints share one grid cell, so changing the visible one moves
 * nothing.
 */
export function HomeUseCaseEntry({
  ready,
  pending,
  onSelect,
  onPopupIntent,
}: HomeUseCaseEntryProps) {
  return (
    <div
      role="group"
      aria-label="What will you use the timer for?"
      aria-busy={!ready}
      data-testid="home-use-case-entry"
      className="mt-1.5 grid gap-2 md:grid-cols-3 pointer-coarse:hidden supports-[-webkit-touch-callout:none]:hidden"
    >
      {ENTRIES.map(({ useCase, icon, title, hint }) => {
        const state = ready
          ? "ready"
          : pending === useCase
            ? "opening"
            : "loading";
        const Icon = ready ? icon : LoaderCircle;
        const hints = {
          ready: hint,
          loading: "Getting ready",
          opening: "Opening soon",
        };
        return (
          <button
            key={useCase}
            type="button"
            data-home-entry={useCase}
            data-state={state}
            // A floating timer can only open from the click itself, so this
            // click cannot be kept for later like the other two.
            disabled={useCase === "popup" && !ready}
            onClick={() => onSelect(useCase)}
            onFocus={useCase === "popup" ? onPopupIntent : undefined}
            onPointerEnter={useCase === "popup" ? onPopupIntent : undefined}
            className="flex h-10 min-w-0 items-center gap-2.5 border border-border/80 bg-background/65 px-3 text-left text-sm font-medium text-foreground transition-colors enabled:hover:border-primary/70 enabled:hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-[state=loading]:cursor-progress data-[state=loading]:border-dashed data-[state=loading]:text-muted-foreground data-[state=opening]:cursor-progress data-[state=opening]:border-primary/70"
          >
            <Icon
              aria-hidden="true"
              className={`size-4 shrink-0 ${
                ready
                  ? "text-primary"
                  : "animate-spin motion-reduce:animate-none"
              }`}
            />
            <span className="truncate">{title}</span>
            <span className="ml-auto hidden shrink-0 justify-items-end text-xs font-normal text-muted-foreground xl:grid">
              {(["ready", "loading", "opening"] as const).map((name) => (
                <span
                  key={name}
                  className={`col-start-1 row-start-1 ${
                    name === state ? "" : "invisible"
                  }`}
                >
                  {hints[name]}
                </span>
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
