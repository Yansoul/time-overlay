import Link from "next/link";

import {
  STAGE_TOOL_SLUGS,
  stageToolPages,
  stageToolUiCopy,
} from "@/content/stage-tools/en";

export function RootStageToolsSection() {
  return (
    <section
      aria-label={stageToolUiCopy.homepageEyebrow}
      className="relative border-t border-border/70 bg-background/95"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-6 py-8 sm:py-10">
        <div className="flex flex-col gap-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
            {stageToolUiCopy.homepageEyebrow}
          </p>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
            {stageToolUiCopy.homepageHeading}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAGE_TOOL_SLUGS.map((slug) => {
            const page = stageToolPages[slug];
            return (
              <Link
                key={page.path}
                href={page.path}
                className="cyber-panel-muted cyber-chamfer group flex flex-col justify-between gap-3 px-4 py-4 transition-colors hover:border-primary/70"
              >
                <div>
                  <span className="text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {page.shortLabel}
                  </span>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {page.cardSummary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                  <span>{stageToolUiCopy.homepageOpenLabel}</span>
                  <span aria-hidden="true">&gt;</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
