import type { PopupThemeId } from "@/lib/popup-timer/types";

export type PopupTimerSection = {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export type PopupTimerFaqItem = {
  question: string;
  answer: string;
};

export type PopupTimerPageCopy = {
  title: string;
  description: string;
  h1: string;
  heroLead: string;
  eyebrow: string;
  sections: readonly PopupTimerSection[];
  faqHeading: string;
  faqItems: readonly PopupTimerFaqItem[];
  relatedHeading: string;
  relatedLinks: {
    stageTimer: string;
    presentationTimer: string;
    presenterTimer: string;
    obsTimer: string;
    home: string;
  };
};

export type PopupTimerUiLabels = {
  modeCountdown: string;
  modeStopwatch: string;
  popOutCta: string;
  independentWindowCta: string;
  autoStartLabel: string;
  soundLabel: string;
  overtimeLabel: string;
  presetsLabel: string;
  recentLabel: string;
  themeLabel: string;
  themeNames: Record<PopupThemeId, string>;
  editTimeHint: string;
  invalidTimeHint: string;
  activeConsoleBadge: string;
  activeConsoleTitle: string;
  activeConsoleSubtext: string;
  activeConsoleKeepTabNote: string;
  activeConsoleWindowNote: string;
  closeFloatingCta: string;
  reopenFloatingCta: string;
  pauseLabel: string;
  resumeLabel: string;
  startLabel: string;
  addOneMinLabel: string;
  resetLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  switchThemeLabel: string;
  presetToolsSummary: string;
  copyPresetLinkCta: string;
  copiedPresetLinkLabel: string;
  bookmarkShortcutCta: string;
  bookmarkShortcutHint: string;
  mobileFullscreenClose: string;
  mobilePipCta: string;
  mobileWakeLockActive: string;
  mobileTapControlsHint: string;
  statusRunning: string;
  statusPaused: string;
  statusOvertime: string;
  statusReady: string;
  statusFinished: string;
  quickPopOutLabel: string;
  quickPopOutAria: string;
  popupBlockedHint: string;
  timerModeAriaLabel: string;
  floatingControlsAriaLabel: string;
  tapToEnableSoundLabel: string;
};

export type PopupHomepageCardCopy = {
  title: string;
  summary: string;
  badge: string;
  openLabel: string;
  footerLabel: string;
};
