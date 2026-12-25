"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { GeneratorShellFrame } from "@/components/site/generator-shell-frame";
import type { RootPageContent } from "@/content/root/types";
import type { TemplateId, TimerDirection } from "@/lib/generator/types";
import type { PopupSourcePage } from "@/lib/popup-timer/types";

type LazyGeneratorShellProps = {
  hero: RootPageContent["generatorHero"];
  ui: RootPageContent["generatorUi"];
  initialDirection?: TimerDirection;
  initialTemplateId?: TemplateId;
  initialDurationSeconds?: number;
  sourcePath?: string;
  showDirectionToggle?: boolean;
  popOutSourcePage?: PopupSourcePage;
};

/**
 * Non-interactive structural placeholder shown during SSR, hydration, and
 * async chunk download. Mirrors TemplateGallery and the 3-column generator
 * workspace grid so #tool never collapses to 0px and below-the-fold sections
 * never shift when GeneratorShell mounts.
 */
export function GeneratorWorkspaceFallback() {
  return (
    <div
      aria-busy="true"
      data-testid="generator-workspace-fallback"
      className="flex cursor-progress flex-col gap-4 lg:gap-5"
    >
      <span className="sr-only">generator-loading-shell</span>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none border-y border-border/70 bg-background/45 py-3"
      >
        <div className="flex flex-col gap-2.5 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="h-4 w-32 max-w-full bg-border/35" />
              <div className="h-4 w-8 bg-primary/15" />
              <div className="h-4 w-28 max-w-full bg-border/25" />
            </div>
            <div className="h-4 w-72 max-w-full bg-border/20" />
          </div>
          <div className="h-9 w-full shrink-0 border border-border/50 bg-background/50 sm:w-36" />
        </div>

        <div className="mt-3 flex gap-2 overflow-hidden px-4 pb-1 sm:grid sm:grid-cols-3 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="w-[8.75rem] shrink-0 border border-border/60 bg-background/50 p-2 sm:w-auto"
            >
              <div className="aspect-video min-h-14 w-full bg-border/25" />
              <div className="mt-2 h-3.5 w-3/4 bg-border/25" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[18.5rem_minmax(0,1fr)_19rem]">
        {/* Preview column: first on mobile/tablet, center on xl */}
        <div className="cyber-panel cyber-chamfer pointer-events-none min-w-0 select-none overflow-hidden bg-background/40 xl:col-start-2 xl:row-start-1">
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
            <span className="h-3 w-16 bg-border/35" />
            <span className="h-3 w-24 bg-primary/20" />
          </div>
          <div className="space-y-4 px-5 py-5">
            <div className="flex min-h-72 items-center justify-center border border-border/80 bg-background/70 p-3 sm:p-4">
              <div className="flex aspect-video w-full items-center justify-center">
                <span
                  aria-hidden="true"
                  className="size-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="h-7 w-28 border border-border/50 bg-background/50" />
                <div className="h-7 w-16 border border-border/50 bg-background/50" />
              </div>
              <div className="h-7 w-28 border border-border/50 bg-background/50" />
            </div>
            <div className="h-12 border border-border/80 bg-background/65" />
          </div>
        </div>

        {/* Controls column: second on mobile/tablet, left on xl */}
        <div
          aria-hidden="true"
          className="cyber-panel cyber-chamfer pointer-events-none flex min-h-[64rem] min-w-0 select-none flex-col overflow-hidden bg-background/40 xl:col-start-1 xl:row-start-1"
        >
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
            <span className="h-3 w-16 bg-border/35" />
            <span className="h-3 w-20 bg-primary/20" />
          </div>
          <div className="space-y-6 px-5 py-5">
            {[0, 1, 2, 3].map((group) => (
              <div key={group} className="space-y-4">
                <div className="h-3 w-24 bg-tertiary/25" />
                <div className="space-y-2">
                  <div className="h-3.5 w-32 bg-border/30" />
                  <div className="h-10 w-full border border-border/60 bg-background/55" />
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-28 bg-border/30" />
                  <div className="h-10 w-full border border-border/60 bg-background/55" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Export column: third on mobile/tablet, right on xl */}
        <div
          aria-hidden="true"
          className="cyber-panel cyber-chamfer pointer-events-none flex min-h-[64rem] min-w-0 select-none flex-col overflow-hidden bg-background/40 xl:col-start-3 xl:row-start-1"
        >
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
            <span className="h-3 w-14 bg-border/35" />
            <span className="h-3 w-24 bg-primary/20" />
          </div>
          <div className="space-y-6 px-5 py-5">
            <div className="space-y-3">
              <div className="h-3 w-28 bg-tertiary/25" />
              {[0, 1, 2].map((option) => (
                <div
                  key={option}
                  className="space-y-2 border border-border/60 bg-background/55 p-3"
                >
                  <div className="h-4 w-32 bg-border/35" />
                  <div className="h-3 w-full bg-border/20" />
                  <div className="h-3 w-4/5 bg-border/20" />
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="h-3.5 w-24 bg-border/30" />
                <div className="h-10 w-full border border-border/60 bg-background/55" />
              </div>
              <div className="space-y-2">
                <div className="h-3.5 w-24 bg-border/30" />
                <div className="h-10 w-full border border-border/60 bg-background/55" />
              </div>
            </div>
            <div className="h-24 border border-border/60 bg-background/50" />
            <div className="h-11 w-full border border-primary/30 bg-primary/10" />
            <div className="h-11 w-full border border-tertiary/30 bg-tertiary/5" />
            <div className="h-20 border border-border/60 bg-background/50" />
          </div>
        </div>
      </div>
    </div>
  );
}

const DynamicGeneratorShell = dynamic(
  async () => {
    const [shellModule, featureModule] = await Promise.all([
      import("@/components/generator/generator-shell"),
      import("@/lib/generator/feature-detection"),
    ]);
    await featureModule.warmLocalExportSupport().catch(() => undefined);
    return shellModule.GeneratorShell;
  },
  {
    ssr: false,
    loading: () => <GeneratorWorkspaceFallback />,
  },
);

export function LazyGeneratorShell(props: LazyGeneratorShellProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsHydrated(true);
  }, []);

  return (
    <GeneratorShellFrame hero={props.hero}>
      {isHydrated ? (
        <DynamicGeneratorShell {...props} embedded />
      ) : (
        <GeneratorWorkspaceFallback />
      )}
    </GeneratorShellFrame>
  );
}
