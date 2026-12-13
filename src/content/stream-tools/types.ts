import type { TemplateId } from "@/lib/generator/types";

export type StreamToolKind = "obs" | "stream";

export type StreamToolPath = "/obs-countdown-timer" | "/stream-timer";

export type StreamToolTier = "en" | "A" | "B" | "C";

export type StreamToolStep = {
  title: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
};

export type StreamToolSection = {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export type StreamToolFaqItem = {
  question: string;
  answer: string;
};

export type StreamToolPageCopy = {
  kind: StreamToolKind;
  path: StreamToolPath;
  tier: StreamToolTier;
  defaultTemplateId: TemplateId;
  title: string;
  description: string;
  h1: string;
  heroLead: string;
  showVisualSetup: boolean;
  setupHeading: string;
  setupSteps: readonly [StreamToolStep, StreamToolStep, StreamToolStep];
  bodyHeading?: string;
  bodyParagraphs?: readonly string[];
  sections?: readonly StreamToolSection[];
  faqHeading?: string;
  faqItems?: readonly StreamToolFaqItem[];
  relatedHeading: string;
  otherToolLabel: string;
  guideLabel: string;
  guideSlug: "add-countdown-to-obs" | "transparent-overlay-for-twitch";
  homeLabel: string;
};

export type StreamToolUiLabels = {
  previewTitle: string;
  previewBadge: string;
  modeLabel: string;
  modeCountdown: string;
  modeUntil: string;
  modeCountup: string;
  presetsLabel: string;
  minutesLabel: string;
  secondsLabel: string;
  untilLabel: string;
  timeZoneTemplate: string;
  countupHint: string;
  templateLabel: string;
  backgroundLabel: string;
  transparentLabel: string;
  solidLabel: string;
  resolutionLabel: string;
  textColorLabel: string;
  endBehaviorLabel: string;
  endHold: string;
  endHide: string;
  endMessage: string;
  endLoop: string;
  messagePlaceholder: string;
  liveLinkLabel: string;
  copyButton: string;
  copiedButton: string;
  copyFallback: string;
  previewButton: string;
  playButton: string;
  pauseButton: string;
  resetButton: string;
  checkerboardLabel: string;
  fullEditorLabel: string;
  errorDuration: string;
  errorUntilPast: string;
  errorUntilTooFar: string;
  dimensionsHint: string;
};

export type HomepageStreamEntryCopy = {
  eyebrow: string;
  heading: string;
  obsLabel: string;
  obsSummary: string;
  streamLabel: string;
  streamSummary: string;
  openLabel: string;
  featuredStreamFirst?: boolean;
  featuredBadge?: string;
};
