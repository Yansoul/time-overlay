import type { PopupTimerPageCopy } from "./types";

export const popupTimerEnCopy: PopupTimerPageCopy = {
  title:
    "Pop Up Timer: Floating Countdown & Stopwatch Always On Top | Time Overlay",
  description:
    "Launch a free pop up timer that floats always on top of any app or slide deck. Switch countdown or stopwatch, pick a skin, and start in one click.",
  h1: "Pop Up Timer",
  heroLead:
    "Float a clean, always on top countdown or stopwatch over slides, meetings, code editors, and study tabs in one click. Zero installs, zero sign-up.",
  eyebrow: "Always On Top Floating Timer",
  sections: [
    {
      heading: "Always on top timer for every workflow",
      paragraphs: [
        "When you are presenting slides, facilitating a workshop, coding, or running a timed exam, switching tabs just to check the clock breaks focus. A dedicated always on top timer stays pinned in the corner of your screen as a lightweight on screen timer so you can pace every minute at a glance.",
        "Pick a preset duration or click the digits to type any time, choose from four high-contrast skins, and click Pop Out Timer. The floating window starts right away and keeps accurate time using real wall-clock timestamps even when tabs move to the background.",
      ],
      bullets: [
        "Instant 1-click launch with 1m, 5m, 10m, 15m, 25m, 45m, and 60m presets plus inline digit editing.",
        "Four readable skins: Minimal Dark, Crisp Light, Stage High-Contrast (black, amber, red), and Focus Green.",
        "Gentle synthesized chime and optional overtime red count-up (+MM:SS) so you never lose track after zero.",
      ],
    },
    {
      heading: "Floating stopwatch and flexible countdown controls",
      paragraphs: [
        "Switch cleanly between Countdown and Floating Stopwatch at the top of the panel. Use countdown mode for Pomodoro focus blocks, keynote slots, and classroom drills, or switch to stopwatch mode to track meetings, client calls, and live rehearsals.",
        "While floating, the mini window stays distraction-free with large tabular digits and a subtle bottom progress bar. Hover, focus, or tap the floating timer to reveal quick controls for pause, resume, +1m extension, reset, mute, and instant skin switching.",
      ],
    },
    {
      heading: "Picture in picture timer across desktop and mobile",
      paragraphs: [
        "Time Overlay automatically adapts to your device and browser so you always get the smoothest floating experience without installing desktop software or browser extensions.",
        "On modern desktop browsers, it opens a native Picture-in-Picture timer window that stays above every application, or launches an independent mini window whenever you want to close the main tab or run on a second monitor. On phones and tablets, it opens a full-screen focus timer with automatic screen wake lock plus one-tap Picture-in-Picture.",
      ],
    },
    {
      heading: "Popular ways people use a floating timer",
      paragraphs: [
        "Save any on screen timer setup as a shareable preset link or browser bookmark so your favorite duration, mode, and skin open ready to pop out in one click.",
      ],
      bullets: [
        "Presentations and webinars: float a Stage High-Contrast countdown beside Zoom, Teams, Keynote, or PowerPoint.",
        "Deep work and study sprints: pin a Minimal Dark or Focus Green 25-minute Pomodoro timer over notes and docs.",
        "Live teaching and workshops: add +1m on the fly without leaving your screen share or whiteboard.",
        "Dual-monitor and independent sessions: launch a standalone mini window that keeps ticking even if you close this tab.",
      ],
    },
  ],
  faqHeading: "Pop Up Timer FAQ",
  faqItems: [
    {
      question: "How does the pop up timer stay always on top of other apps?",
      answer:
        "On desktop browsers, clicking Pop Out Timer opens a native always-on-top Picture-in-Picture window that floats above slides, video calls, and code editors like a clean on screen timer. You can also launch an independent mini window if you prefer to close the main browser tab.",
    },
    {
      question: "Does the timer stay accurate when my browser tab is in the background?",
      answer:
        "Yes. Both countdown and stopwatch modes calculate time directly from target wall-clock timestamps instead of counting interval ticks, and video Picture-in-Picture uses a dedicated Web Worker heartbeat so background throttling never slows down the display.",
    },
    {
      question: "Can I use this as a floating stopwatch as well as a countdown?",
      answer:
        "Yes. Toggle to Stopwatch at the top of the tool and click Pop Out Timer. You can pause, resume, reset, switch skins, or add time at any point while it floats.",
    },
    {
      question: "Does it play a sound when the countdown finishes?",
      answer:
        "Yes. A gentle chime synthesized locally in your browser plays automatically when the countdown reaches 00:00, paired with a subtle visual pulse and optional red overtime counting (+MM:SS). You can mute or unmute the chime with one click.",
    },
    {
      question: "How does it work on iPhone, iPad, and Android?",
      answer:
        "On mobile devices, tapping Pop Out Timer opens a distraction-free full-screen focus timer with Screen Wake Lock enabled so your screen does not sleep. You can also tap the Picture-in-Picture button inside focus view to float the timer over other mobile apps.",
    },
    {
      question: "Can I save my favorite duration and skin for next time?",
      answer:
        "Yes. Your last three custom durations are remembered locally in your browser as quick pills, and you can copy a preset link or bookmark it to reopen your exact mode, duration, skin, and chime settings immediately.",
    },
  ],
  relatedHeading: "More free timer tools",
  relatedLinks: {
    stageTimer: "Stage Timer: live synced multi-screen countdown",
    presentationTimer: "Presentation Timer: speaker pacing with green, amber, red cues",
    presenterTimer: "Presenter Timer: private on-screen timer for screen sharing",
    obsTimer: "OBS Countdown Timer: transparent browser source for streams",
    home: "Custom Timer Generator: export PNG & WebM timers for video edits",
  },
};
