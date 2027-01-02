export type TiktokLiveGuideStep = {
  title: string;
  body: string;
};

export type TiktokLiveGuideFaqItem = {
  question: string;
  answer: string;
};

export type TiktokLiveGuideCopy = {
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  ctaLabel: string;
  ctaNote: string;
  reviewedLabel: string;
  /** Shown on cards that link to this guide. */
  cardLabel: string;
  imageAlt: string;
  imageCaption: string;
  studioHeading: string;
  studioIntro: string;
  studioAccessLinkLabel: string;
  studioSteps: readonly TiktokLiveGuideStep[];
  choiceHeading: string;
  choiceItems: readonly TiktokLiveGuideStep[];
  obsHeading: string;
  obsIntro: string;
  obsSteps: readonly TiktokLiveGuideStep[];
  phoneHeading: string;
  phoneParagraphs: readonly string[];
  faqHeading: string;
  faqItems: readonly TiktokLiveGuideFaqItem[];
  sourcesHeading: string;
  sourcesIntro: string;
  relatedHeading: string;
};

/**
 * Names of controls as each app shows them in the reader's language, so the copy
 * never translates a button by hand.
 */
export type TiktokLiveGuideAppLabels = {
  /** TikTok LIVE Studio 1.41.2, from the language files in the app. */
  studio: {
    addSource: string;
    link: string;
    customResolution: string;
    preview: string;
    reload: string;
    keepActive: string;
    portrait: string;
    addScene: string;
    mobileView: string;
    screenAdaptation: string;
    fitToScreen: string;
    fillScreen: string;
    phoneCamera: string;
    countdown: string;
    countdownMode: string;
    extendable: string;
    /** The path in the TikTok phone app. */
    sharePath: string;
  };
  /** OBS Studio, from the locale files in its repository. */
  obs: {
    settings: string;
    video: string;
    baseResolution: string;
    outputResolution: string;
    stream: string;
    custom: string;
    sources: string;
    browser: string;
    width: string;
    height: string;
    refreshOnActive: string;
  };
};
