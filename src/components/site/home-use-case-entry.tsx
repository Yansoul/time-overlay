"use client";

import { Download, PictureInPicture2, Radio } from "lucide-react";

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
  /** False until the editor has loaded. A floating timer can only open from the click itself. */
  popupReady: boolean;
  onSelect: (useCase: HomeEntryUseCase) => void;
  onPopupIntent: () => void;
};

/** The row is hidden where `isTouchTablet()` is true, without waiting for scripts. */
export function HomeUseCaseEntry({
  popupReady,
  onSelect,
  onPopupIntent,
}: HomeUseCaseEntryProps) {
  return (
    <div
      role="group"
      aria-label="What will you use the timer for?"
      data-testid="home-use-case-entry"
      className="mt-1.5 grid gap-2 md:grid-cols-3 pointer-coarse:hidden supports-[-webkit-touch-callout:none]:hidden"
    >
      {ENTRIES.map(({ useCase, icon: Icon, title, hint }) => (
        <button
          key={useCase}
          type="button"
          data-home-entry={useCase}
          disabled={useCase === "popup" && !popupReady}
          onClick={() => onSelect(useCase)}
          onFocus={useCase === "popup" ? onPopupIntent : undefined}
          onPointerEnter={useCase === "popup" ? onPopupIntent : undefined}
          className="flex h-10 min-w-0 items-center gap-2.5 border border-border/80 bg-background/65 px-3 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/70 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-progress"
        >
          <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <span className="truncate">{title}</span>
          <span className="ml-auto hidden shrink-0 text-xs font-normal text-muted-foreground xl:inline">
            {hint}
          </span>
        </button>
      ))}
    </div>
  );
}
