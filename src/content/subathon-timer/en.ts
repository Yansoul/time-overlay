export const SUBATHON_TIMER_PATH = "/subathon-timer" as const;

export const subathonTimerUiCopy = {
  eyebrow: "OBS Subathon Timer & Mod Remote",
  previewHeader: "Live OBS Transparent Preview",
  previewBadge: "No Login Needed",
  previewTestPlay: "Test Run",
  previewTestPause: "Pause",
  previewTestReset: "Reset",
  checkerboardLabel: "Transparency Grid",
  startingDurationLabel: "Starting Countdown",
  hoursLabel: "Hours",
  minutesLabel: "Minutes",
  capSectionLabel: "Optional Max Cap",
  capToggleLabel: "Enable maximum remaining cap",
  capToggleHint:
    "Automatically caps added time at your limit so rapid mod taps never overshoot your marathon boundary.",
  capHoursLabel: "Max Cap (Hours)",
  capOffLabel: "No Cap",
  themeLabel: "OBS Overlay Theme",
  createButton: "Create Subathon Timer Room",
  creatingButton: "Creating Subathon Room...",
  createSubnote:
    "Generates one transparent OBS Browser Source URL and one private moderator control link. Zero account sign-up. Your room stays active while the timer runs and for 7 days after the last update, up to 45 days in total.",
  errorDurationInvalid:
    "Enter a starting duration between 1 minute and 720 hours (30 days).",
  errorCapInvalid:
    "Enter a cap between 1 hour and 720 hours (at least your starting duration).",
  errorCreateFailed:
    "Could not create your subathon room right now. Please try again.",
  showLinksButton: "Show OBS & Mod Links",
  shareTitle: "Your Subathon Timer Room Is Ready",
  shareSubtitle:
    "Paste the OBS Transparent link into OBS Studio, then send the private Mod Control link to your moderators to add time live.",
  obsLinkLabel: "OBS Transparent Browser Source (1920x1080)",
  obsLinkHint:
    "Transparent background by default. Paste directly into OBS Browser Source with no chroma key needed.",
  fullscreenLinkLabel: "Solid fullscreen monitor link",
  modLinkLabel: "Moderator Control Link (Private Remote Access)",
  modPrivacyWarning:
    "Share only with trusted moderators. Never paste this control link into OBS or public stream chat.",
  copyObsButton: "Copy OBS Link",
  copyModButton: "Copy Mod Link",
  copyButton: "Copy",
  copiedButton: "Copied",
  openPreviewButton: "Preview",
  openModButton: "Open Remote",
  qrHeading: "Scan on Phone",
  qrSubnote: "Generated locally in your browser for quick phone mod control.",
  saveLinksNotice:
    "No login required. Bookmark or save your Moderator Control link to keep access during your marathon. Your room stays active while the timer runs and for 7 days after the last update, up to 45 days in total.",
  closeModalLabel: "Close subathon links dialog",
} as const;

export const subathonTimerEnCopy = {
  path: SUBATHON_TIMER_PATH,
  title: "Subathon Timer | Free OBS Overlay & Mod Remote | Time Overlay",
  description:
    "Free, no-login OBS subathon timer with a remote link for moderators to add time in real time. Supports 24h+ countdowns, optional caps, and transparent OBS.",
  h1: "Subathon Timer",
  heroLead:
    "Free, no-login OBS subathon timer with a transparent Browser Source URL and a private remote link for your moderators to add time in real time across Twitch, YouTube Live, and TikTok LIVE.",
  setupHeading: "Launch your OBS subathon timer in 3 steps",
  setupSteps: [
    {
      title: "1. Set your starting clock and optional cap",
      body: "Pick a starting length such as 2h, 6h, 12h, or 24h, turn on an optional cap if you want a hard marathon boundary, and click Create Subathon Timer Room.",
    },
    {
      title: "2. Paste the transparent link into OBS Studio",
      body: "Copy the OBS Transparent Browser Source URL, add a Browser Source in OBS Studio or Streamlabs at 1920 x 1080, and position your timer directly over gameplay or webcam.",
    },
    {
      title: "3. Send the Mod Control link to your team",
      body: "Share the private Mod Remote link with trusted moderators. They can tap +1m, +5m, +10m, +30m, +1h, or custom time adjustments from any phone or browser while you stay focused on stream.",
    },
  ],
  sections: [
    {
      heading: "Built for streamer and moderator subathon workflows",
      paragraphs: [
        "Running a live marathon gets hectic fast when subs, gifted tiers, memberships, and Super Chats roll in during gameplay. Instead of tabbing out of your game to edit a timer source, hand your private Mod Control link to up to 8 moderators.",
        "Every button tap syncs over a low-latency WebSocket connection to your OBS Browser Source in real time, and rapid clicks queue cleanly so back-to-back additions never drop a single second.",
      ],
      bullets: [
        "One-tap mod buttons for +1m, +5m, +10m, +30m, and +1h right at thumb reach.",
        "Custom add and subtract controls to handle special donation tiers or undo an accidental tap.",
        "Instant Pause, Resume, and two-tap Reset confirmation for sleep breaks or multi-day milestones.",
      ],
    },
    {
      heading: "Continuous HH:MM:SS display past 24 hours and 100 hours",
      paragraphs: [
        "Standard countdown widgets wrap back to zero or clip digits once a marathon crosses 24 hours. Time Overlay formats every subathon clock in continuous tabular HH:MM:SS, cleanly scaling from 04:00:00 through 24:00:00, 36:15:00, and 100:00:00 up to 720 hours (30 days) without wrapping or shifting horizontally.",
      ],
    },
    {
      heading: "Optional max cap protection against runaway additions",
      paragraphs: [
        "Many creators run capped subathons such as a 48-hour weekend special or a 7-day marathon ceiling. Enable an optional Cap before creating your room, or adjust it live from the Moderator Remote at any time.",
        "When added time hits your ceiling, the server clamps the clock cleanly to your exact cap and notifies moderators right away. Prefer an uncapped marathon? Leave Cap disabled for open-ended countdowns.",
      ],
    },
    {
      heading: "Transparent OBS Browser Source with zero chroma key",
      paragraphs: [
        "Your subathon display link opens with a true transparent background (?mode=transparent) and crisp drop-shadowed monospace digits that stay legible over fast gameplay, bright facecams, and vertical TikTok LIVE Studio layouts.",
        "Because the display link is strictly read-only and separate from the hash-protected Mod Control link, you can add it safely to OBS Studio, Streamlabs Desktop, vMix, or TikTok LIVE Studio without exposing control permissions.",
      ],
    },
  ],
  faqHeading: "Subathon Timer FAQ",
  faqItems: [
    {
      question: "How do moderators add time during my subathon?",
      answer:
        "When you create a room, you get two separate links: a read-only OBS Transparent Display URL and a private Mod Control URL. Share the Mod Control URL with your moderators so they can tap +1m, +5m, +10m, +30m, +1h, or custom add and subtract amounts from any phone or desktop browser. Every tap updates your OBS overlay in real time.",
    },
    {
      question: "Does this work across Twitch, YouTube Live, and TikTok LIVE without connecting my account?",
      answer:
        "Yes. This subathon timer uses a fast manual mod-controlled workflow with zero platform OAuth permissions or account sign-in required. Because it runs on a universal Browser Source URL, the exact same timer works on Twitch, YouTube Live, Kick, and TikTok LIVE Studio, and moderators can add time for subs, bits, memberships, Super Chats, or channel goals however you choose.",
    },
    {
      question: "Can the subathon timer display more than 24 hours?",
      answer:
        "Yes. The timer counts continuously in HH:MM:SS beyond 24 hours, including 36:15:00 and 100:00:00, up to 720 hours (30 days), using fixed-width tabular monospace digits so the overlay never resets at 24h or jitters on screen.",
    },
    {
      question: "How does the optional cap work?",
      answer:
        "You can optionally enable a maximum remaining cap in hours before launching or update it live from the Mod Remote. If moderators add time that would exceed your cap, the extra time is trimmed so the timer sits exactly at the cap value and keeps counting down, and the Mod Remote shows a confirmation banner so you never overshoot your planned end limit.",
    },
    {
      question: "How do I add the subathon timer to OBS with a transparent background?",
      answer:
        "Copy the OBS Transparent Browser Source link from your room dialog, add a new Browser Source in OBS Studio, paste the URL, and set Width to 1920 and Height to 1080. The background is natively transparent, so no color key or chroma key filter is required.",
    },
  ],
  relatedHeading: "More live stream and event timers",
  relatedLinks: [
    {
      href: "/stream-timer",
      label: "Stream Timer: transparent countdown timer for stream scenes",
    },
    {
      href: "/obs-countdown-timer",
      label: "OBS Countdown Timer: static 3-step OBS Browser Source setup",
    },
    {
      href: "/stopwatch-overlay",
      label: "Stopwatch Overlay: transparent count-up timer for speedruns and OBS",
    },
    {
      href: "/stage-timer",
      label: "Stage Timer: confidence monitor with yellow alerts and cue messages",
    },
    {
      href: "/popup-timer",
      label: "Pop Up Timer: always on top floating countdown for your desktop",
    },
    {
      href: "/",
      label: "Timer Overlay Generator: export transparent PNG and WebM video clips",
    },
  ],
} as const;
