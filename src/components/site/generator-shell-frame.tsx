import type { ReactNode } from "react";

import type { RootPageContent } from "@/content/root/types";

type GeneratorShellFrameProps = {
  hero: RootPageContent["generatorHero"];
  children: ReactNode;
  /** Extra row inside the hero card, below the intro. */
  heroAction?: ReactNode;
};

/**
 * Shared outer frame for the homepage generator section.
 * Kept mounted across SSR, hydration, dynamic chunk loading, and interactive
 * mount so <main id="tool"> and <h1> never unmount or cause layout shifts.
 */
export function GeneratorShellFrame({
  hero,
  children,
  heroAction,
}: GeneratorShellFrameProps) {
  return (
    <main id="tool" className="bg-background text-foreground">
      <section className="relative overflow-x-clip border-b border-border/70">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,212,255,0.14),transparent_28%),radial-gradient(circle_at_84%_18%,rgba(0,255,136,0.12),transparent_22%),linear-gradient(180deg,rgba(9,10,14,0.99),rgba(7,8,12,1))]"
        />
        <div
          aria-hidden="true"
          className="cyber-grid cyber-scanlines absolute inset-0 opacity-75"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-4 sm:py-5 lg:gap-5 lg:py-6">
          <div className="rounded-none border border-border/70 bg-background/35 px-4 py-3 sm:px-5">
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {hero.eyebrow}
              </p>
              <h1 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                {hero.heading}
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                {hero.intro}
              </p>
              {heroAction}
            </div>
          </div>

          {children}
        </div>
      </section>
    </main>
  );
}
