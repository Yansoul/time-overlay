import type { StreamToolPageCopy } from "@/content/stream-tools/types";

export const enStreamToolPages: {
  obs: StreamToolPageCopy;
  stream: StreamToolPageCopy;
} = {
  obs: {
    kind: "obs",
    path: "/obs-countdown-timer",
    tier: "en",
    defaultTemplateId: "obs-starting-soon",
    title:
      "OBS Countdown Timer | Transparent OBS Timer | Time Overlay",
    description:
      "Free transparent OBS countdown timer and live OBS timer via Browser Source. Pick a preset, copy the URL, and add a clean timer for OBS without chroma key.",
    h1: "OBS Countdown Timer",
    heroLead:
      "Create a transparent OBS timer in seconds: pick a duration, preview your OBS countdown, and copy a live Browser Source link for OBS Studio. No video export, no plugins, and no green screen needed.",
    showVisualSetup: true,
    setupHeading: "Add your OBS countdown timer in 3 steps",
    setupSteps: [
      {
        title: "1. Pick a duration and copy your link",
        body: "Choose 2m, 5m, 10m, 15m, or any custom time above. Every style and transparent background setting is stored directly in your live URL.",
        imageSrc: "/images/obs-step-1-copy-link.svg",
        imageAlt:
          "Time Overlay live link bar showing a 05:00 transparent OBS countdown timer and Copy button",
      },
      {
        title: "2. Add a Browser Source in OBS Studio",
        body: "In your OBS scene, open Sources, click +, choose Browser, paste the copied URL, and match the Width and Height to your canvas (for example 1920 x 1080).",
        imageSrc: "/images/obs-step-2-browser-source.svg",
        imageAlt:
          "OBS Studio Sources dock and Browser Source properties dialog with URL, 1920x1080 size, and scene refresh checked",
      },
      {
        title: "3. Go live with a transparent background",
        body: "Your countdown renders directly over gameplay, webcam, or starting screens with clean alpha transparency. Enable scene refresh in OBS so the clock restarts every time you switch back.",
        imageSrc: "/images/obs-step-3-transparent-live.svg",
        imageAlt:
          "OBS live preview canvas showing a transparent 04:58 countdown overlay floating over a webcam and stream scene",
      },
    ],
    sections: [
      {
        heading: "Why use a Browser Source OBS timer instead of a local video clip?",
        paragraphs: [
          "A live OBS timer runs directly inside an OBS Browser Source, so you never have to re-render or replace a file when your starting screen changes from five minutes to ten. Adjust the duration, copy the updated link, and paste it straight into your scene.",
          "Because the page renders on a true transparent canvas, you never need chroma key, luma key, or a black background workaround. Digits stay sharp over moving video, capture cards, and custom stream art.",
        ],
      },
      {
        heading: "Configure a timer for OBS Starting Soon, BRB, and challenge scenes",
        paragraphs: [
          "Different segments of a broadcast call for different timing behavior. This timer for OBS supports three live modes out of the box:",
        ],
        bullets: [
          "Countdown: ideal for 5-minute Starting Soon screens, intermission breaks, giveaways, and timed game challenges.",
          "Count down to a target time: locks the clock to an exact wall-clock start time so viewers always see the real remaining wait, even if you reload the source.",
          "Count up: starts at 00:00 when the scene activates, useful for speedruns, coding sprints, study sessions, and live podcasts.",
        ],
      },
      {
        heading: "Keep your OBS countdown timer reliable on broadcast day",
        paragraphs: [
          "Check the OBS option 'Refresh browser when scene becomes active' when you want a fixed OBS countdown to restart automatically whenever you switch to your break scene. Leave it unchecked if your OBS timer is counting down to a specific schedule time or should keep running in the background.",
          "Need an offline transparent clip for Premiere Pro, DaVinci Resolve, or Final Cut Pro instead of a live URL? You can also open the full generator to export transparent PNG sequences or WebM alpha files.",
        ],
      },
    ],
    faqHeading: "OBS Countdown Timer FAQ",
    faqItems: [
      {
        question: "Does this OBS countdown timer require a plugin or download?",
        answer:
          "No. This live OBS timer runs inside OBS Studio's built-in Browser Source. Copy the link from this page, paste it into a Browser Source, and the transparent OBS countdown starts immediately on Windows, macOS, and Linux.",
      },
      {
        question: "How do I restart the OBS timer when I switch scenes?",
        answer:
          "Open the Browser Source properties in OBS and enable 'Refresh browser when scene becomes active'. Each time you switch into that scene, the countdown reloads from your chosen duration.",
      },
      {
        question: "How do I add a transparent timer for OBS Studio without chroma key?",
        answer:
          "Leave Background set to Transparent and paste the copied URL into an OBS Browser Source. The timer for OBS renders with a true alpha channel directly in your scene, so no Color Key or Chroma Key filter is needed.",
      },
      {
        question: "Can I show a custom message like LIVE NOW when the OBS countdown finishes?",
        answer:
          "Yes. Under 'When timer ends', choose 'Show message' and type any short text such as LIVE NOW or STARTING. You can also hold at 00:00, hide the timer automatically, or loop it.",
      },
    ],
    relatedHeading: "Continue setting up your stream",
    otherToolLabel:
      "Stream Timer: countdown timer for stream on OBS, Twitch & TikTok LIVE",
    guideLabel: "Read the 3-step OBS Browser Source tutorial",
    guideSlug: "add-countdown-to-obs",
    homeLabel: "Open full PNG / WebM timer overlay generator",
  },
  stream: {
    kind: "stream",
    path: "/stream-timer",
    tier: "en",
    defaultTemplateId: "twitch-neon",
    title:
      "Stream Timer | Countdown Timer for Stream (OBS, Twitch & TikTok LIVE) | Time Overlay",
    description:
      "Free transparent countdown timer for stream setups on OBS Studio, Twitch, YouTube Live, and TikTok LIVE. Pick a preset and copy your live Browser Source URL.",
    h1: "Stream Timer",
    heroLead:
      "Build a transparent stream countdown timer for OBS Studio, Twitch, YouTube Live, and TikTok LIVE. Choose landscape 16:9 or vertical 9:16, customize your style, and copy the live URL.",
    showVisualSetup: true,
    setupHeading: "Put your stream timer on air in 3 steps",
    setupSteps: [
      {
        title: "1. Pick your preset and orientation",
        body: "Select 16:9 (1920x1080) for Twitch and YouTube Live, or switch to Vertical Stream (1080x1920) for TikTok LIVE Studio. Set 2m, 5m, 10m, 15m, or a custom time.",
        imageSrc: "/images/obs-step-1-copy-link.svg",
        imageAlt:
          "Stream timer configuration panel showing 05:00 transparent preview and Copy live link button",
      },
      {
        title: "2. Paste the URL into your broadcast app",
        body: "Add a Browser Source in OBS Studio, Streamlabs Desktop, or TikTok LIVE Studio, paste the copied link, and enter the matching canvas width and height.",
        imageSrc: "/images/obs-step-2-browser-source.svg",
        imageAlt:
          "Streaming software Browser Source properties panel with live timer URL and matching dimensions",
      },
      {
        title: "3. Layer cleanly over any live scene",
        body: "Your stream countdown timer floats transparently over facecam, gameplay, or music loops with zero chroma key setup.",
        imageSrc: "/images/obs-step-3-transparent-live.svg",
        imageAlt:
          "Transparent live stream countdown timer layered cleanly over a broadcast scene",
      },
    ],
    sections: [
      {
        heading: "One stream countdown timer for Twitch, YouTube Live, and TikTok LIVE",
        paragraphs: [
          "Whether you stream widescreen gameplay on Twitch and YouTube or vertical broadcasts on TikTok LIVE Studio, this stream timer adapts to your exact canvas. Switch between 1920x1080, 1280x720, and 1080x1920 portrait layouts without cropping or stretching your digits.",
          "Everything runs live inside an OBS browser source timer URL. You can change the countdown length, switch to a count-up stopwatch, or set a custom end message before your next broadcast in seconds.",
        ],
      },
      {
        heading: "Popular ways creators use a countdown timer for stream scenes",
        paragraphs: [
          "A clear countdown timer for stream transitions keeps viewers engaged instead of leaving them guessing when the show resumes:",
        ],
        bullets: [
          "Starting Soon lobby: run a 5-minute or 10-minute pre-stream countdown while notifications go out and chat fills up.",
          "Be Right Back intermissions: switch to a break scene with an automatic 3-minute or 5-minute countdown that resets on scene entry.",
          "TikTok LIVE battles, subathons, and challenges: pair a clean vertical 9:16 timer or count-up clock with your camera feed.",
          "Scheduled premieres and watch parties: use 'Until time' mode to lock the countdown to an exact start hour in your local time zone.",
        ],
      },
      {
        heading: "Transparent by default, built for readability at stream bitrates",
        paragraphs: [
          "Streaming compression blurs thin fonts and busy gradients. Every preset in this OBS browser source timer uses crisp tabular digits so numbers never jitter left and right as seconds tick down, and stay legible on both desktop monitors and phone screens.",
        ],
      },
    ],
    faqHeading: "Stream Timer FAQ",
    faqItems: [
      {
        question: "Which streaming apps work with this stream timer?",
        answer:
          "Any broadcast tool with a Browser Source or Link Source works, including OBS Studio, Streamlabs Desktop, TikTok LIVE Studio, vMix, and XSplit.",
      },
      {
        question: "How do I set up a vertical countdown timer for TikTok LIVE?",
        answer:
          "Pick the Vertical Stream style or set Canvas size to 1080x1920 (9:16), copy the live link, and add it as a Link / Browser Source in TikTok LIVE Studio with width 1080 and height 1920.",
      },
      {
        question: "Does the stream timer stay synced if I count down to a specific time?",
        answer:
          "Yes. Choose 'Until time' mode and set your exact broadcast start time. The URL stores the target timestamp, so reloading the source always shows the accurate remaining time.",
      },
      {
        question: "Can I also download the timer as a video file?",
        answer:
          "Yes. If you want a pre-rendered transparent clip for a Media Source or video editor, open the full Time Overlay generator to export transparent PNG sequences or WebM alpha video.",
      },
    ],
    relatedHeading: "Related streaming tools and guides",
    otherToolLabel: "OBS Countdown Timer (3-step OBS Browser Source setup)",
    guideLabel: "Streamlabs countdown timer: step-by-step guide for Twitch",
    guideSlug: "transparent-overlay-for-twitch",
    homeLabel: "Open full PNG / WebM timer overlay generator",
  },
};
