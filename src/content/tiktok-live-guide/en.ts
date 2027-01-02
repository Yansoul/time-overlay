import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.en;
const tool = streamToolUiLabels.en;

export const enTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "How to Add a Countdown Timer to TikTok LIVE (LIVE Studio)",
  description:
    "Add a transparent countdown timer to TikTok LIVE. Copy a vertical 9:16 timer link, add it as a Link source in LIVE Studio, and set it to 1080 x 1920.",
  eyebrow: "TikTok LIVE guide",
  h1: "How to Add a Countdown Timer to TikTok LIVE",
  intro: `Choose the vertical 9:16 timer, set your time, and copy the live link. In TikTok LIVE Studio, click ${studio.addSource}, choose ${studio.link}, and paste it. Turn on ${studio.customResolution} and enter 1080 for W and 1920 for H.`,
  ctaLabel: "Make a countdown for TikTok LIVE",
  ctaNote:
    "Free, no watermark. Opens at 1080 x 1920 with a transparent background.",
  reviewedLabel: "Button names checked against LIVE Studio 1.41.2 on",
  cardLabel: "How to add a countdown timer to TikTok LIVE",
  imageAlt:
    "Time Overlay stream timer set to 1080 x 1920, with a 05:00 countdown in the preview and the live link ready to copy",
  imageCaption: `The button above opens this page. Set the time, then click ${tool.copyButton}.`,
  studioHeading: "Add the countdown in TikTok LIVE Studio",
  studioIntro: "Your TikTok account needs LIVE access before you can go LIVE.",
  studioAccessLinkLabel: "Apply for LIVE access",
  studioSteps: [
    {
      title: "Copy your vertical timer link",
      body: `On the stream timer page, check that ${tool.resolutionLabel} is 1080x1920. Pick a preset or type your own minutes and seconds. Under "${tool.endBehaviorLabel}", choose what viewers see at zero, then click ${tool.copyButton}.`,
    },
    {
      title: "Open a portrait scene",
      body: `In the Scenes section of LIVE Studio, switch to ${studio.portrait}. Select your scene, or click ${studio.addScene} to make one.`,
    },
    {
      title: "Add the timer as a Link source",
      body: `Under the scene, click ${studio.addSource} and choose ${studio.link}. Paste the timer link into the ${studio.link} field.`,
    },
    {
      title: "Set the size to 1080 x 1920",
      body: `Turn on ${studio.customResolution}. Enter 1080 for W and 1920 for H. Click ${studio.preview} to check the timer, then add the source to your scene.`,
    },
    {
      title: "Place the timer and check the phone layout",
      body: `Drag the timer where you want it, above your camera or game. Open ${studio.mobileView} to make sure comments and Gifts do not cover the numbers.`,
    },
    {
      title: "Start the countdown when you are ready",
      body: `The countdown starts as soon as the link loads. To start it again from the full time, select the timer source and click ${studio.reload}. To keep it running while you show another scene, turn on ${studio.keepActive} in the source settings.`,
    },
  ],
  choiceHeading: "LIVE Studio countdown or Time Overlay?",
  choiceItems: [
    {
      title: `Use the ${studio.countdown} source in LIVE Studio`,
      body: `LIVE Studio has its own ${studio.countdown} source. It is a good fit if you only need the timer inside LIVE Studio. It is also the one to use if you want viewers to add time with Gifts: set ${studio.countdownMode} to ${studio.extendable}.`,
    },
    {
      title: "Use Time Overlay",
      body: "Choose Time Overlay if you like one of its timer styles, want a transparent 1080 x 1920 layout, or want to use the same link in OBS. You can also decide what happens at zero: stay at 00:00, hide, show a message, or start again. Time Overlay follows the clock only, so Gifts do not add time to it.",
    },
  ],
  obsHeading: "Add the countdown with OBS",
  obsIntro:
    "Use this method if you stream to TikTok from OBS Studio.",
  obsSteps: [
    {
      title: "Make the canvas vertical",
      body: `In OBS, open ${obs.settings} > ${obs.video}. Set ${obs.baseResolution} and ${obs.outputResolution} to 1080x1920.`,
    },
    {
      title: "Add a Browser source",
      body: `Under ${obs.sources}, click + and choose ${obs.browser}. Paste the timer link, then set ${obs.width} to 1080 and ${obs.height} to 1920. To restart the countdown each time you open the scene, turn on "${obs.refreshOnActive}".`,
    },
    {
      title: "Connect OBS to TikTok",
      body: `If your TikTok account gives you a server URL and stream key, open ${obs.settings} > ${obs.stream} in OBS, choose ${obs.custom}, and paste both. Keep the stream key private.`,
    },
  ],
  phoneHeading: "Going LIVE with a phone",
  phoneParagraphs: [
    `TikTok's help pages describe the ${studio.link} source in LIVE Studio, which runs on a computer. You can still film with your phone: in LIVE Studio, click ${studio.addSource} and choose ${studio.phoneCamera}. On your phone, open TikTok, go to ${studio.sharePath}, and scan the QR code. Then add the timer on top as a ${studio.link} source.`,
    `If you go LIVE from the phone app alone, open the timer link on a second phone, tablet, or laptop and place that screen in the shot. Set ${tool.backgroundLabel} to ${tool.solidLabel} before you copy the link so the numbers are easy to read on camera.`,
  ],
  faqHeading: "Common questions",
  faqItems: [
    {
      question: "Why is my countdown not showing in LIVE Studio?",
      answer: `Open the link in a web browser first. If the timer appears there, select the source in LIVE Studio and click ${studio.reload}. Then check that you pasted the whole link and that the timer sits above your camera or game in the source list.`,
    },
    {
      question: "Why is the timer background not transparent?",
      answer: `Set ${tool.backgroundLabel} to ${tool.transparentLabel}, copy the link again, and replace the old one. The background is saved in the link. Some styles add lines, a frame, or a light tint as part of the design. Center Mono shows only the numbers. If you see a checkerboard on your LIVE, you pasted the address of the preview tab. Use the ${tool.copyButton} button instead.`,
    },
    {
      question: "Why is the timer cut off or too small?",
      answer: `LIVE Studio opens a link at 800 x 600 until you turn on ${studio.customResolution}. Turn it on and enter 1080 for W and 1920 for H. If only viewers see the sides cut off, open ${studio.screenAdaptation} and choose ${studio.fitToScreen} instead of ${studio.fillScreen}.`,
    },
    {
      question: "What happens when the countdown reaches zero?",
      answer: `You choose it under "${tool.endBehaviorLabel}" before you copy the link: ${tool.endHold}, ${tool.endHide}, ${tool.endMessage}, or ${tool.endLoop}. To run the same countdown again, click ${studio.reload} on the source.`,
    },
    {
      question: "Can I change the time after I add the timer?",
      answer:
        "Yes. Set the new time on the stream timer page, copy the new link, and paste it over the old one in the source settings. Each link keeps its own time and style.",
    },
    {
      question: "Can the timer count down to an exact start time?",
      answer: `Yes. Choose ${tool.modeUntil} on the stream timer page and set the date and time. The timer still shows the correct time left after you reload the source.`,
    },
  ],
  sourcesHeading: "Official help pages",
  sourcesIntro: "Menu names can change when TikTok or OBS updates its app.",
  relatedHeading: "Related timers",
};
