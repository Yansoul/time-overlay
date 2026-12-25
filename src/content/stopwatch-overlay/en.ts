export const STOPWATCH_OVERLAY_PATH = "/stopwatch-overlay" as const;

export const stopwatchOverlayEnCopy = {
  path: STOPWATCH_OVERLAY_PATH,
  title:
    "Stopwatch Overlay | Transparent Count-Up Timer & OBS Link | Time Overlay",
  description:
    "Create a transparent stopwatch overlay for video edits, speedruns, and OBS Studio. Export alpha PNG or WebM count-up clips, or copy a live OBS stopwatch URL.",
  h1: "Stopwatch Overlay",
  heroEyebrow: "Transparent Count-Up Timer",
  heroDescription:
    "Starts in stopwatch count-up mode from 00:00. Style your transparent stopwatch overlay, export alpha PNG sequence or WebM clips for video editors, or copy a live OBS Browser Source URL.",
  heroStatusLabel: "Stopwatch Count-Up Mode | Alpha PNG, WebM & OBS Live Link",
  sections: [
    {
      heading: "Built for speedruns, challenges, and video editing timelines",
      paragraphs: [
        "When you edit a speedrun attempt, workout drill, coding challenge, or time-lapse build, counting up from 00:00 tells the story far better than a countdown. This stopwatch overlay opens directly in count-up mode so you can pick a clean monospace template, preview your elapsed time on a transparent canvas, and export ready-to-drop files.",
        "Export a transparent PNG sequence or alpha WebM video right in your browser with no watermark and no sign-up, then drop the track straight onto your timeline in Premiere Pro, DaVinci Resolve, Final Cut Pro, or CapCut.",
      ],
      bullets: [
        "True alpha transparency out of the box with zero chroma key or luma key cleanup.",
        "Crisp tabular monospace numerals that stay aligned as seconds and minutes climb.",
        "Flexible 16:9 widescreen, 9:16 vertical Shorts and Reels, and 1:1 square canvases.",
      ],
    },
    {
      heading: "One-click live OBS stopwatch overlay via Browser Source",
      paragraphs: [
        "Streaming a speedrun, charity sprint, or study-with-me session? Click Live Link in the Export panel to copy a real-time count-up URL (/live?mode=countup) with your exact template, font size, color, and transparent background.",
        "Paste that URL into an OBS Studio Browser Source, set the matching canvas dimensions, and enable Refresh browser when scene becomes active whenever you want the stopwatch to restart cleanly at 00:00 on scene switch.",
      ],
    },
    {
      heading: "Stopwatch overlay vs countdown timer: choosing the right format",
      paragraphs: [
        "Use a stopwatch overlay whenever viewers track elapsed effort, speedrun splits, cooking steps, or open-ended live challenges. Switch to Countdown mode anytime in the left Timer Setup panel when you need a fixed pre-stream wait or timed segment.",
      ],
    },
  ],
  faqHeading: "Stopwatch Overlay FAQ",
  faqItems: [
    {
      question: "How do I export a transparent stopwatch overlay for Premiere Pro or DaVinci Resolve?",
      answer:
        "Keep Background set to Transparent, set your target clip length in seconds and display format (mm:ss or hh:mm:ss), choose PNG Sequence or WebM in the Export panel, and click Export. Import the PNG sequence as an image sequence or drop the alpha video straight above your footage.",
    },
    {
      question: "How do I add a live count-up stopwatch overlay to OBS Studio?",
      answer:
        "Click Live Link in the Export panel. Because this page opens in Stopwatch mode, the Live Link dialog starts directly in Count Up mode. Copy the URL, add a Browser Source in OBS Studio with matching width and height, and your transparent stopwatch starts counting up from 00:00 immediately.",
    },
    {
      question: "Can I use this as a transparent speedrun timer template?",
      answer:
        "Yes. Pick a compact corner or centered monospace template, keep transparent background enabled, and either copy the live OBS count-up link for live runs or export an alpha PNG sequence clip for edited speedrun highlight videos.",
    },
    {
      question: "Do the stopwatch digits stay aligned while counting up?",
      answer:
        "Yes. Every built-in stopwatch template renders crisp monospace or balanced tabular numerals so numbers never jitter horizontally as seconds roll from 00:00 through 59:59 and beyond.",
    },
  ],
  relatedHeading: "More free overlay and floating timer tools",
  relatedLinks: [
    {
      href: "/",
      label: "Countdown Timer Overlay Generator: export transparent countdown videos",
    },
    {
      href: "/popup-timer",
      label: "Pop Up Timer: floating always on top stopwatch and countdown",
    },
    {
      href: "/obs-countdown-timer",
      label: "OBS Countdown Timer: 3-step live OBS Browser Source setup",
    },
    {
      href: "/subathon-timer",
      label: "Subathon Timer: live OBS marathon timer with moderator remote",
    },
  ],
} as const;
