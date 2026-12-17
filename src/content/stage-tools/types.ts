import type { StageThemeId, SyncSourcePage } from "@/lib/sync/types";

export type StageToolPath =
  | "/stage-timer"
  | "/event-timer"
  | "/presentation-timer"
  | "/speaker-timer";

export type StageToolSetupStep = {
  readonly title: string;
  readonly body: string;
};

export type StageToolSection = {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
};

export type StageToolFaqItem = {
  readonly question: string;
  readonly answer: string;
};

export type StageToolPreset = {
  readonly defaultDurationSeconds: number;
  readonly quickDurations: readonly { label: string; seconds: number }[];
  readonly highlightedSeconds?: readonly number[];
  readonly defaultWarningSeconds: number;
  readonly defaultOvertimeEnabled: boolean;
  readonly defaultTheme: StageThemeId;
  readonly defaultPreviewMessage: string;
  readonly quickCues: readonly string[];
};

export type StageToolPageCopy = {
  readonly slug: SyncSourcePage;
  readonly path: StageToolPath;
  readonly shortLabel: string;
  readonly cardSummary: string;
  readonly title: string;
  readonly description: string;
  readonly h1: string;
  readonly heroLead: string;
  readonly preset: StageToolPreset;
  readonly setupHeading: string;
  readonly setupSteps: readonly StageToolSetupStep[];
  readonly sections: readonly StageToolSection[];
  readonly faqHeading: string;
  readonly faqItems: readonly StageToolFaqItem[];
  readonly relatedHeading: string;
};
