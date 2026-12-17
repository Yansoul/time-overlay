import type { SyncSourcePage } from "@/lib/sync/types";

import type { StageToolPageCopy } from "./types";

export const stageToolUiCopy = {
  eyebrow: "Live Synced Stage Timer",
  previewHeader: "Live Stage Preview",
  previewBadge: "No Login Needed",
  previewStateNormal: "Normal",
  previewStateWarning: "Yellow Alert",
  previewStateOvertime: "Red Overtime",
  playButton: "Test Run",
  pauseButton: "Pause",
  resetButton: "Reset",
  durationLabel: "Countdown Duration",
  minutesLabel: "Minutes",
  secondsLabel: "Seconds",
  warningLabel: "Yellow Warning Alert",
  warningOff: "Off",
  overtimeLabel: "Continue in Red Overtime (+MM:SS)",
  overtimeHint: "Counts upward in red after 00:00 so speakers see exact overrun.",
  themeLabel: "Stage Display Theme",
  cueLabel: "Optional Stage Cue Message",
  cuePlaceholder: "Example: 2 minutes to Q&A",
  createButton: "Create Synced Timer Room",
  creatingButton: "Creating Room...",
  createSubnote:
    "Instant Display + Phone Control links. Zero account setup. Rooms stay active for 7 days.",
  errorCreateFailed: "Could not create a synced room right now. Please try again.",
  errorDurationInvalid: "Enter a duration between 5 seconds and 24 hours.",
  shareTitle: "Your Synced Timer Room Is Ready",
  shareSubtitle:
    "Open the Display link on your stage monitor or OBS, then control it live from your phone.",
  displayLinkLabel: "Display Link (Fullscreen Stage Monitor)",
  obsLinkLabel: "OBS Transparent (1920x1080 Browser Source)",
  controlLinkLabel: "Control Link (Private Remote Access)",
  controlMaskHint: "Hidden from screen recording. Copy or open directly below.",
  copyButton: "Copy",
  copiedButton: "Copied",
  openDisplayButton: "Open Display",
  openControlButton: "Open Remote",
  qrHeading: "Scan to Control on Phone",
  qrSubnote: "Generated locally in your browser. Never sent to any third party.",
  saveLinksNotice:
    "No login required. Bookmark or copy your Control link to keep remote access. Rooms expire after 7 days of inactivity.",
  closeModalLabel: "Close share dialog",
  relatedObsLabel: "OBS Countdown Timer (Static Browser Source)",
  relatedHomeLabel: "Open Full PNG / WebM Timer Overlay Generator",
  homepageEyebrow: "Live Synced Stage & Event Timers",
  homepageHeading: "Run a fullscreen stage countdown with phone remote control",
  homepageOpenLabel: "Open synced timer",
} as const;

export const stageToolPages: Record<SyncSourcePage, StageToolPageCopy> = {
  "stage-timer": {
    slug: "stage-timer",
    path: "/stage-timer",
    shortLabel: "Stage Timer",
    cardSummary:
      "Fullscreen confidence monitor with yellow wrap-up alerts, red overtime count-up, and phone remote control.",
    title: "Stage Timer | Live Stage Countdown & Remote Control | Time Overlay",
    description:
      "Free stage timer with fullscreen confidence monitor, overtime red alerts, and phone remote control. Create synced display and control links with no login.",
    h1: "Stage Timer",
    heroLead:
      "Launch a fullscreen stage countdown and control it live from your phone or tech booth. Yellow warning, red overtime count-up, and OBS transparent mode included with no login.",
    preset: {
      defaultDurationSeconds: 1200,
      quickDurations: [
        { label: "5m", seconds: 300 },
        { label: "10m", seconds: 600 },
        { label: "15m", seconds: 900 },
        { label: "20m", seconds: 1200 },
        { label: "30m", seconds: 1800 },
        { label: "45m", seconds: 2700 },
      ],
      defaultWarningSeconds: 120,
      defaultOvertimeEnabled: true,
      defaultTheme: "stage-dark",
      defaultPreviewMessage: "",
      quickCues: ["Wrap up now", "2 minutes left", "Q&A next"],
    },
    setupHeading: "Set up your stage timer in 3 steps",
    setupSteps: [
      {
        title: "1. Tune your stage preset",
        body: "Choose your talk length, yellow alert point, and overtime red mode above, then click Create Synced Timer Room with zero account sign-up.",
      },
      {
        title: "2. Open Display on the confidence monitor",
        body: "Paste the view-only Display URL onto your downstage laptop, tablet, LED wall feed, or OBS transparent Browser Source.",
      },
      {
        title: "3. Run the show from your phone or booth",
        body: "Scan the QR code to open your private Control link. Start, pause, add +1m live, or push a short cue without walking onstage.",
      },
    ],
    sections: [
      {
        heading: "Built for confidence monitors and downstage displays",
        paragraphs: [
          "Stage lighting washes out thin fonts and cluttered dashboards. Time Overlay renders giant tabular digits on a pure black background so performers read remaining time at a glance from twenty feet away without screen spill.",
          "Fullscreen mode automatically requests Screen Wake Lock while the countdown is running and fades out every control bar after three seconds of mouse inactivity.",
        ],
      },
      {
        heading: "Overtime red count-up that keeps producers informed",
        paragraphs: [
          "When a segment hits 00:00, a frozen clock hides how far behind schedule the show has slipped. With overtime enabled, digits flip vivid red and count upward (+00:01, +00:02) so both the stage manager and talent know exact overrun.",
        ],
        bullets: [
          "White or emerald normal phase keeps focus calm during the main talk.",
          "Amber warning triggers automatically at your chosen wrap-up threshold.",
          "Red overtime count-up makes overrun unmistakable without loud audio alarms.",
        ],
      },
      {
        heading: "Dual output for LED walls and OBS or vMix streams",
        paragraphs: [
          "Every synced room gives you both a fullscreen Display URL and a transparent ?mode=transparent URL for OBS Studio, vMix, or Ecamm Live. Connect your confidence monitor and livestream overlay to the same room and control both from one phone.",
        ],
      },
    ],
    faqHeading: "Stage Timer FAQ",
    faqItems: [
      {
        question: "How does remote control work without an account?",
        answer:
          "Creating a room generates two private links: a view-only Display URL for the stage screen and a Control URL whose secret token stays in the URL hash fragment. Anyone with the Control link can operate the timer instantly with no login.",
      },
      {
        question: "What happens when the stage timer reaches zero?",
        answer:
          "By default, the display turns red and continues counting upward (+00:01, +00:02) so your crew sees exact overtime. You can switch off overtime count-up anytime to hold cleanly at 00:00 instead.",
      },
      {
        question: "Can I connect multiple stage monitors and an OBS feed to the same room?",
        answer:
          "Yes. Up to 32 display screens and OBS Browser Sources can subscribe to one room simultaneously and stay synchronized within a fraction of a second.",
      },
      {
        question: "Will the stage countdown stop if the venue Wi-Fi drops briefly?",
        answer:
          "No. Each display tracks time locally against a calibrated monotonic clock. During a brief Wi-Fi drop, the countdown continues smoothly through yellow warning and red overtime and re-aligns automatically once online.",
      },
    ],
    relatedHeading: "More live synced timers",
  },

  "event-timer": {
    slug: "event-timer",
    path: "/event-timer",
    shortLabel: "Event Timer",
    cardSummary:
      "Conference and show-flow countdown with live +1m / +5m adjustments and multi-producer remote sync.",
    title: "Event Timer | Live Conference & Show Schedule Control | Time Overlay",
    description:
      "Run conferences, panels, and live events on schedule with a synced event timer. Control the stage screen from any phone or laptop with live +1m adjustments.",
    h1: "Event Timer",
    heroLead:
      "Keep every keynote, panel, and workshop on schedule. Create a synced event timer in one click, put the Display link on the room screen, and adjust live time from your phone.",
    preset: {
      defaultDurationSeconds: 1800,
      quickDurations: [
        { label: "5m", seconds: 300 },
        { label: "15m", seconds: 900 },
        { label: "30m", seconds: 1800 },
        { label: "45m", seconds: 2700 },
        { label: "60m", seconds: 3600 },
      ],
      defaultWarningSeconds: 300,
      defaultOvertimeEnabled: true,
      defaultTheme: "broadcast-slate",
      defaultPreviewMessage: "",
      quickCues: ["Doors closing", "Panel Q&A next", "Back in 5 min"],
    },
    setupHeading: "Run your event schedule in 3 steps",
    setupSteps: [
      {
        title: "1. Pick your session length and alert window",
        body: "Start with 15m, 30m, 45m, 60m, or any custom block up to 24 hours. Set a 5-minute amber warning so moderators can smoothly open Q&A.",
      },
      {
        title: "2. Put the Display URL on the venue screen",
        body: "Send the read-only Display link to the AV desk or open it on a projector, lobby TV, or backstage confidence monitor.",
      },
      {
        title: "3. Adjust time live as the schedule shifts",
        body: "Tap -1m, +1m, or +5m directly on your phone while the clock is running. Every connected screen updates immediately without pausing.",
      },
    ],
    sections: [
      {
        heading: "Keep multi-session conferences and panels on track",
        paragraphs: [
          "Live events rarely follow the PDF agenda to the exact second. A keynote runs three minutes long, a panel starts late, or a sponsor announcement gets added right before doors open.",
          "With a synced event timer, your producer stays in the room or backstage with a phone and absorbs schedule changes smoothly without interrupting speakers.",
        ],
      },
      {
        heading: "Instant +1m and +5m adjustments without resetting the clock",
        paragraphs: [
          "Every time adjustment executes over a resilient HTTP command with idempotent retry protection, so even waking a locked phone on crowded venue Wi-Fi applies your +1m tap immediately and never double-adds.",
        ],
        bullets: [
          "Live -1m, +1m, and +5m buttons work while running, paused, or idle.",
          "Two-tap Reset confirmation prevents accidental zeroing mid-session.",
          "Reset clears the previous session cue automatically so the next block starts clean.",
        ],
      },
      {
        heading: "Share one view-only Display link with the AV desk",
        paragraphs: [
          "Because control permissions live exclusively inside the separate Control URL hash, you can hand the Display link to venue AV contractors, livestream engineers, or room volunteers with zero risk of unauthorized edits.",
        ],
      },
    ],
    faqHeading: "Event Timer FAQ",
    faqItems: [
      {
        question: "Can two event producers control the same event timer at once?",
        answer:
          "Yes. Up to 8 authenticated controllers can open the Control link simultaneously. When one producer pauses, adds time, or sends a cue, all other controllers and displays mirror the update immediately.",
      },
      {
        question: "How long does an event timer room stay active?",
        answer:
          "Each room stays active for 7 days after its last control activity (up to 30 days maximum), so you can set up and test your links during rehearsal days before the main event.",
      },
      {
        question: "Can I add or remove minutes while the event countdown is running?",
        answer:
          "Yes. Tap -1m, +1m, or +5m on the Control screen anytime without stopping the clock. All connected room screens smoothly jump to the updated remaining time.",
      },
      {
        question: "Is the Display URL safe to share with the venue AV team?",
        answer:
          "Yes. The Display URL is strictly read-only and never contains your control token. Only people holding the separate Control link can start, pause, reset, or message the screen.",
      },
    ],
    relatedHeading: "More live synced timers",
  },

  "presentation-timer": {
    slug: "presentation-timer",
    path: "/presentation-timer",
    shortLabel: "Presentation Timer",
    cardSummary:
      "10 and 15 minute talk presets with yellow wrap-up warnings, red overtime alerts, and silent pacing.",
    title: "Presentation Timer | 10 & 15 Min Talk Alerts & Remote | Time Overlay",
    description:
      "Keep 10 and 15 minute talks on track with a live presentation timer. Set yellow wrap-up alerts, red overtime count-up, and remote controls without signing up.",
    h1: "Presentation Timer",
    heroLead:
      "Built for 10 and 15 minute talks, demos, and investor pitches. Preview your warning thresholds below, then generate synced Display and Control links with zero sign-up.",
    preset: {
      defaultDurationSeconds: 600,
      quickDurations: [
        { label: "5m", seconds: 300 },
        { label: "10m", seconds: 600 },
        { label: "15m", seconds: 900 },
        { label: "20m", seconds: 1200 },
        { label: "30m", seconds: 1800 },
      ],
      highlightedSeconds: [600, 900],
      defaultWarningSeconds: 120,
      defaultOvertimeEnabled: true,
      defaultTheme: "clean-minimal",
      defaultPreviewMessage: "",
      quickCues: ["2 min left", "Final slide", "Time for Q&A"],
    },
    setupHeading: "Time your presentation in 3 steps",
    setupSteps: [
      {
        title: "1. Choose a 10m, 15m, or custom talk duration",
        body: "Tap the 10m or 15m quick preset for standard pitch and conference slots, or type any exact minute and second count.",
      },
      {
        title: "2. Set your yellow wrap-up alert",
        body: "Pick a 1m, 2m, or 3m yellow warning threshold so you know right when to transition to your summary and Q&A slides.",
      },
      {
        title: "3. Start from your phone or give Control to a moderator",
        body: "Generate your synced room, display the clean countdown on an iPad or laptop beside your lectern, and start it from your pocket or hand Control to the session chair.",
      },
    ],
    sections: [
      {
        heading: "Ready-made presets for 10-minute and 15-minute talks",
        paragraphs: [
          "Investor pitches, lightning talks, product demos, and academic defenses almost always fall into strict 10-minute or 15-minute blocks. Starting with the right preset and a 2-minute yellow wrap-up cue saves setup time right before you step up.",
        ],
      },
      {
        heading: "Visual color cues that keep eyes near the audience",
        paragraphs: [
          "Audible phone alarms interrupt Q&A and break your delivery. A silent, full-screen color shift from white to amber to red lets you register remaining time in your peripheral vision without squinting at tiny numbers.",
        ],
        bullets: [
          "Clean dark surface minimizes glare in dimmed auditoriums.",
          "Tabular monospace digits never jitter horizontally as seconds tick down.",
          "Progress bar gives an instant visual feel for how much of your talk remains.",
        ],
      },
      {
        heading: "Practice solo or hand the remote to a session chair",
        paragraphs: [
          "Rehearse alone with the Display link fullscreen on a spare tablet, then share the exact same Control link with your moderator on presentation day so they can start your clock the second your introduction finishes.",
        ],
      },
    ],
    faqHeading: "Presentation Timer FAQ",
    faqItems: [
      {
        question: "What warning time works best for a 10 or 15 minute presentation?",
        answer:
          "A 2-minute yellow warning works well for 10-minute talks (leaving time for one closing slide), while 2 to 3 minutes gives 15-minute presenters a clear signal to move into conclusions and Q&A.",
      },
      {
        question: "Does the presentation timer make any sound during a talk?",
        answer:
          "No. The timer is 100% silent so it never chimes over a microphone or distracts your audience. Pacing relies purely on high-contrast color shifts and optional text cues.",
      },
      {
        question: "Can I turn off overtime count-up and hold at 00:00 instead?",
        answer:
          "Yes. Toggle off Continue in Red Overtime before creating the room (or update settings from the Control panel). The timer will stop cleanly at 00:00 instead of counting upward.",
      },
      {
        question: "Does this work on an iPad, laptop, or second monitor?",
        answer:
          "Yes. Both the Display page and Control page run in any modern browser on iPad, iPhone, Android, macOS, and Windows with no app install required.",
      },
    ],
    relatedHeading: "More live synced timers",
  },

  "speaker-timer": {
    slug: "speaker-timer",
    path: "/speaker-timer",
    shortLabel: "Speaker Timer",
    cardSummary:
      "High-visibility speaker countdown with live backstage text cues pushed directly from your phone.",
    title: "Speaker Timer | Live Countdown & Stage Cues Display | Time Overlay",
    description:
      "Live speaker timer with large stage digits and real-time text cues. Send wrap-up messages from your phone to any speaker screen or OBS overlay with no login.",
    h1: "Speaker Timer",
    heroLead:
      'Give every speaker clear remaining time and live backstage text cues. Push short prompts like "2 min to Q&A" straight to the speaker monitor from your phone.',
    preset: {
      defaultDurationSeconds: 900,
      quickDurations: [
        { label: "5m", seconds: 300 },
        { label: "10m", seconds: 600 },
        { label: "15m", seconds: 900 },
        { label: "20m", seconds: 1200 },
        { label: "30m", seconds: 1800 },
      ],
      defaultWarningSeconds: 180,
      defaultOvertimeEnabled: true,
      defaultTheme: "stage-green",
      defaultPreviewMessage: "2 minutes to Q&A",
      quickCues: ["Slow down", "2 min to Q&A", "Please wrap up"],
    },
    setupHeading: "Coach speakers silently in 3 steps",
    setupSteps: [
      {
        title: "1. Set the speaker slot and yellow cue point",
        body: "Configure the speaker duration, 3-minute amber alert, and an optional opening cue, then generate your synced room links.",
      },
      {
        title: "2. Place the Display screen in the speaker line of sight",
        body: "Open the Display URL fullscreen on a confidence monitor, lectern tablet, or teleprompter glass so the speaker sees both clock and cue banner.",
      },
      {
        title: "3. Send live text cues from backstage",
        body: "Tap a one-click cue like Slow down or Please wrap up on your phone, or type any custom message up to 120 characters and clear it in one tap.",
      },
    ],
    sections: [
      {
        heading: "Live backstage text cues without waving paper signs",
        paragraphs: [
          "Holding up handwritten cardboard cards from the front row distracts the audience and often goes unnoticed under stage spotlights. Time Overlay puts a crisp, high-contrast message banner right beneath the countdown digits.",
          "Every message is sanitized as plain text up to 120 characters so backstage notes render cleanly and instantly on the speaker screen.",
        ],
      },
      {
        heading: "High-contrast green, amber, and red pacing for keynotes",
        paragraphs: [
          "The Speaker Timer theme starts in vivid stage green on pure black, transitions to amber at your 3-minute warning threshold, and switches to bright red overtime count-up if the speaker runs past zero.",
        ],
        bullets: [
          "One-tap backstage quick cues: Slow down, 2 min to Q&A, Please wrap up.",
          "Instant Clear button removes the cue banner as soon as the speaker acknowledges it.",
          "Resetting for the next speaker automatically clears any leftover cue message.",
        ],
      },
      {
        heading: "Mobile-first remote built for backstage hands",
        paragraphs: [
          "The Control page fits on a single phone screen with zero scrolling for core actions. Oversized Start/Pause controls, live connected-display count, and a two-tap Reset guard let moderators operate confidently in dark rooms.",
        ],
      },
    ],
    faqHeading: "Speaker Timer FAQ",
    faqItems: [
      {
        question: "How fast do backstage text cues appear on the speaker screen?",
        answer:
          "Cues travel over a live WebSocket connection backed by Cloudflare edge infrastructure and typically appear on the speaker monitor in under 150 milliseconds.",
      },
      {
        question: "How long can a speaker cue message be, and how do I clear it?",
        answer:
          "Each cue supports up to 120 plain-text characters so it stays large and readable from a distance. Tap Clear on the Control screen to hide the banner immediately, or Reset to clear both timer and cue for the next speaker.",
      },
      {
        question: "Can a speaker accidentally pause or reset the timer from the display screen?",
        answer:
          "No. The Display screen has zero timer controls and is strictly read-only. Only the private Control link can start, pause, reset, adjust time, or change the cue message.",
      },
      {
        question: "Does the speaker timer keep the screen awake during a long keynote?",
        answer:
          "Yes. In fullscreen mode on supported browsers, the Display page automatically activates Screen Wake Lock while the timer is running so the monitor does not dim or lock mid-keynote.",
      },
    ],
    relatedHeading: "More live synced timers",
  },
};

export const STAGE_TOOL_SLUGS: readonly SyncSourcePage[] = [
  "stage-timer",
  "event-timer",
  "presentation-timer",
  "speaker-timer",
] as const;

export function getStageToolPageCopy(slug: SyncSourcePage): StageToolPageCopy {
  return stageToolPages[slug];
}
