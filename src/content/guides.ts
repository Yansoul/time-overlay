import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";
import type { EnabledLocale } from "@/lib/i18n";
import { TWITCH_GUIDE_REVIEWED_AT, type GUIDE_SLUGS } from "@/lib/site";

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

export type GuideStep = {
  title: string;
  body: string;
};

export type GuideFaqItem = {
  question: string;
  answer: string;
};

export type GuideToolCallout = {
  badge: string;
  beforeLink: string;
  linkLabel: string;
  afterLink: string;
  href: "/obs-countdown-timer" | "/stream-timer";
};

/** The main button, shown directly under the intro. */
export type GuideTopCta = {
  label: string;
  note: string;
  placement: string;
  href: "/obs-countdown-timer" | "/stream-timer";
};

export type GuideSection = {
  heading: string;
  paragraphs: readonly string[];
  /** Adds a link to the full generator under the text. */
  generatorLinkLabel?: string;
};

export type GuideBaseContent = {
  title: string;
  /** The page heading, when it differs from the title. */
  h1?: string;
  /** Leaves the site name out of the title tag. */
  absoluteTitle?: boolean;
  description: string;
  intro: string;
  toolCallout?: GuideToolCallout;
  /**
   * For guides built around the live link: the steps come first, and the button
   * replaces the callout and the generator button.
   */
  topCta?: GuideTopCta;
  recommendedFormat: string;
  steps: readonly GuideStep[];
  sections?: readonly GuideSection[];
  closer: string;
  faqTitle?: string;
  faqItems?: readonly GuideFaqItem[];
};

export type GuideSource = {
  label: string;
  publisher: string;
  href: string;
};

export type GuideTroubleshootingItem = {
  symptom: string;
  resolution: string;
};

export type GuideEvidence = {
  publishedAt: string;
  reviewedAt: string;
  reviewNote: string;
  workflowTitle: string;
  workflowCaption: string;
  workflowStages: readonly [string, string, string];
  verificationHeading: string;
  verificationItems: readonly string[];
  troubleshootingHeading: string;
  troubleshootingItems: readonly GuideTroubleshootingItem[];
  sourcesHeading: string;
  sourcesIntro: string;
  sources: readonly GuideSource[];
  relatedHeading: string;
  relatedSlugs: readonly GuideSlug[];
};

export type GuideContent = GuideBaseContent & GuideEvidence;

export type GuideChromeContent = {
  eyebrow: string;
  recommendedExportPrefix: string;
  openGeneratorLabel: string;
  stepLabelTemplate: string;
  tipsHeading: string;
  compareCtaBefore: string;
  compareCtaLabel: string;
  compareCtaAfter: string;
  markdownRecommendedExportLabel: string;
  markdownStepsHeading: string;
  markdownTipsHeading: string;
};

export type GuideLocaleContent = {
  chrome: GuideChromeContent;
  guides: Record<GuideSlug, GuideBaseContent>;
};

export const guideContentLocales = ["en", "zh-hans"] as const satisfies readonly EnabledLocale[];
export type GuideContentLocale = (typeof guideContentLocales)[number];

function formatStepLabel(template: string, index: number): string {
  return template.replace("{number}", String(index + 1).padStart(2, "0"));
}

export function renderGuideStepLabel(chrome: GuideChromeContent, index: number): string {
  return formatStepLabel(chrome.stepLabelTemplate, index);
}

const enTool = streamToolUiLabels.en;
const zhTool = streamToolUiLabels["zh-hans"];

const enGuideChrome: GuideChromeContent = {
  eyebrow: "Time Overlay guide",
  recommendedExportPrefix: "Recommended Time Overlay export:",
  openGeneratorLabel: "Open the Time Overlay generator",
  stepLabelTemplate: "Step {number}",
  tipsHeading: "Time Overlay tips",
  compareCtaBefore: "Not sure which export format to pick? ",
  compareCtaLabel:
    "Compare every transparent overlay format by editor and browser support",
  compareCtaAfter: ".",
  markdownRecommendedExportLabel: "Recommended export",
  markdownStepsHeading: "Steps",
  markdownTipsHeading: "Tips",
};

const enGuides: Record<GuideSlug, GuideBaseContent> = {
  "add-countdown-to-obs": {
    title: "How to Add a Countdown Timer in OBS (Browser Source, 3 Steps)",
    description:
      "Learn how to add a countdown timer to OBS Studio in 3 steps with a transparent Browser Source link, plus offline Media Source WebM and PNG sequence fallbacks.",
    intro:
      "If you are learning how to add a countdown timer to OBS Studio, the fastest workflow is a live Browser Source link: add a Browser source in OBS, paste your transparent timer URL, and match your scene width and height with zero chroma key. When you need an offline file instead of a live source, this tutorial also covers how to add a timer to OBS as a transparent WebM Media Source or PNG Image Slide Show.",
    toolCallout: {
      badge: "Live Tool",
      beforeLink: "Want a ready-to-paste OBS link right now? Open our ",
      linkLabel: "OBS Countdown Timer",
      afterLink:
        " to pick a preset duration, preview the transparent overlay, and copy your Browser Source URL in seconds.",
      href: "/obs-countdown-timer",
    },
    recommendedFormat:
      "Live Browser Source link for real-time OBS scenes. WebM (with alpha) or PNG sequence when you need an offline video clip.",
    steps: [
      {
        title: "Generate and copy your transparent OBS Browser Source link",
        body:
          "Open the OBS Countdown Timer tool, pick a preset such as 5m or 10m (or a custom duration), confirm Background is set to Transparent, and click Copy live link. Every color, font, and end-message setting is saved inside the URL.",
      },
      {
        title: "Add a Browser Source in OBS Studio and paste the URL",
        body:
          "Inside your Starting Soon or Break scene, open the Sources dock, click +, and choose Browser. Paste the copied link into the URL field and set Width and Height to match your OBS canvas (for example 1920 x 1080).",
      },
      {
        title: "Enable scene refresh and go live with a transparent background",
        body:
          "Check 'Refresh browser when scene becomes active' if you want the countdown to restart automatically whenever you switch into that scene. Click OK: the overlay composites directly over gameplay, webcam, or artwork without a green screen.",
      },
      {
        title: "Optional offline path: export WebM with alpha as a Media Source",
        body:
          "If your studio computer stays offline or you want a fixed pre-rendered clip, open the full generator and export 'WebM (with alpha)'. In OBS, add a Media Source, pick the downloaded .webm file, and enable Loop only if the timer should repeat.",
      },
      {
        title: "Fallback for older GPUs: use a PNG sequence Image Slide Show",
        body:
          "If a local WebM clip stutters on your system, export a PNG sequence instead and load the extracted frames through an Image Slide Show source. Transparency stays identical while shifting work to lightweight image decoding.",
      },
      {
        title: "Run a 15-second local recording check before going live",
        body:
          "Switch in and out of your countdown scene while recording locally for 15 seconds. Confirm the alpha edge is clean, the digits remain legible at your target stream bitrate, and the timer restarts exactly when expected.",
      },
    ],
    closer:
      "For almost every live broadcast, a Browser Source link is the cleanest OBS workflow because changing a 5-minute break to 10 minutes takes seconds and never requires re-rendering a video. Keep WebM alpha or PNG sequences as your offline fallback when you want an immutable local file.",
    faqTitle: "OBS countdown tutorial questions",
    faqItems: [
      {
        question:
          "How do I add a live countdown timer in OBS without exporting a video?",
        answer:
          "Open the OBS Countdown Timer page, choose your duration and style, copy the Browser Source URL, and in OBS go to Sources -> + -> Browser. Paste the URL, enter your canvas width and height, and click OK. The background is already transparent.",
      },
      {
        question: "How do I make the OBS countdown restart when I switch scenes?",
        answer:
          "Open the Browser Source properties in OBS Studio and check 'Refresh browser when scene becomes active'. Whenever you switch back to that scene, the countdown begins again from your full duration.",
      },
      {
        question: "Do I need a Chroma Key filter for transparency in OBS?",
        answer:
          "No. Both the live Browser Source link and the transparent WebM / PNG exports carry a real alpha channel, so you never need green-screen keying or Color Key filters.",
      },
      {
        question: "Should I use a Browser Source or a Media Source for an OBS timer?",
        answer:
          "Choose Browser Source when you want a live timer that counts down in real time, counts down to a scheduled clock hour, or restarts cleanly on scene switch. Choose Media Source (WebM with alpha) when you need a local offline clip.",
      },
      {
        question: "Why does my OBS Browser Source look cropped or tiny?",
        answer:
          "Make sure the Width and Height inside the OBS Browser Source properties match the canvas size selected in the timer tool (such as 1920 x 1080 or 1280 x 720), then press Ctrl+F (Cmd+F on Mac) in OBS to fit the source to screen.",
      },
    ],
  },
  "add-countdown-to-premiere": {
    title: "Premiere Pro Timer Overlay: Add a Transparent Countdown Timer",
    description:
      "Add a transparent countdown timer overlay to Adobe Premiere Pro with a numbered Time Overlay PNG sequence, plus an optional ProRes 4444 single-file master.",
    intro:
      "To add a transparent countdown timer in Premiere Pro, import the numbered Time Overlay PNG frames as one image-sequence clip and place that clip above your footage. PNG is the documented, reliability-first path: every frame is lossless and carries an explicit alpha channel. If the project requires one master file, convert the same frames to ProRes 4444 before import rather than assuming that a WebM file will decode natively.",
    recommendedFormat:
      "PNG sequence for direct import. ProRes 4444 when the project requires one master clip.",
    steps: [
      {
        title: "Generate the overlay",
        body:
          "In Time Overlay, set the duration to match your edit beat, pick a style preset that fits your project tone, and pick your export format based on the quality you need.",
      },
      {
        title: "Import into Premiere",
        body:
          "Choose File -> Import, select only the first numbered PNG frame, enable 'Image Sequence', and confirm. Premiere then interprets the numbered stills as one video clip.",
      },
      {
        title: "Place above the base footage",
        body:
          "Drop the clip on V2 or higher above your main footage on V1. The countdown composites with the alpha intact and you can scale or reposition with Motion controls.",
      },
      {
        title: "Adjust scale and position",
        body:
          "Use the Effect Controls panel to scale and position the overlay. Apply a small drop shadow if the timer needs more separation from busy backgrounds.",
      },
    ],
    closer:
      "If a folder of frames is inconvenient on a long timeline, convert the PNG sequence to ProRes 4444 with one ffmpeg command and use that master clip instead. Keep the PNG source until the final composite has been checked.",
  },
  "add-countdown-to-davinci-resolve": {
    title: "How to add a transparent countdown timer in DaVinci Resolve",
    description:
      "Add a transparent countdown timer to DaVinci Resolve with a Time Overlay PNG sequence and stack the alpha clip above your base footage.",
    intro:
      "To add a transparent countdown timer in DaVinci Resolve, import the Time Overlay PNG sequence into the Media Pool and stack the resulting clip above your base footage. Blackmagic Design's current codec list explicitly documents PNG sequence decode with alpha support across supported desktop platforms. Because that list does not document WebM as an import container, this guide keeps PNG as the safe path instead of promising a codec-dependent shortcut.",
    recommendedFormat:
      "PNG sequence for documented alpha support and grading flexibility.",
    steps: [
      {
        title: "Export the overlay",
        body:
          "Set up the Time Overlay generator with your duration, preset, resolution, and frame rate. Export the PNG sequence and keep the extracted frames in their original numbered order.",
      },
      {
        title: "Import into Resolve Media Pool",
        body:
          "Open the Media Storage or Import Media workflow, make sure numbered frames are grouped as a sequence, and add the sequence to the Media Pool. Confirm its clip frame rate before editing.",
      },
      {
        title: "Drop onto the timeline above base footage",
        body:
          "Stack the overlay on Video 2 above your Video 1 base clip. The alpha channel composites without further setup. Resolve respects the transparency through Color and Deliver pages.",
      },
      {
        title: "Trim and align",
        body:
          "Use the Edit page to position the countdown so the final frame lands on the cut you want. Resolve's snap-to-edit features make this fast.",
      },
    ],
    closer:
      "When you need to grade the overlay independently from the base footage, place it on its own video track and use Local Versions in Color page. The PNG sequence path preserves the cleanest alpha edge under aggressive grading.",
  },
  "add-countdown-to-final-cut-pro": {
    title: "How to add a transparent countdown timer in Final Cut Pro",
    description:
      "Add a transparent countdown timer to Final Cut Pro by converting a Time Overlay PNG sequence to a ProRes 4444 alpha master and connecting it above the storyline.",
    intro:
      "To add a transparent countdown timer in Final Cut Pro, export a lossless Time Overlay PNG sequence, convert those frames to one ProRes 4444 MOV, then connect the alpha clip above the primary storyline. Apple lists PNG stills and all Apple ProRes variants as supported media, and describes ProRes 4444 as suitable for alpha-bearing 4:4:4:4 sources. WebM is not a native Final Cut Pro container, so this workflow avoids it.",
    recommendedFormat: "PNG sequence as the source; ProRes 4444 MOV for the Final Cut timeline.",
    steps: [
      {
        title: "Export the overlay",
        body:
          "In Time Overlay, pick a duration that aligns to your edit beat and a style preset that fits your project. Export 'PNG Sequence' from the export panel.",
      },
      {
        title: "Convert the frames to ProRes 4444",
        body:
          "Extract the PNG package and run one ffmpeg command inside the merged frames folder. It creates a single output.mov with a 4444 profile and an alpha-capable pixel format.",
      },
      {
        title: "Import and connect above the primary storyline",
        body:
          "Import output.mov, select it in the browser, and connect it above your base footage. The alpha channel controls the composite without a chroma key.",
      },
      {
        title: "Resize and align",
        body:
          "Use Transform controls to scale and position the overlay. Preview it over a non-black frame, verify the zero point, and retain the PNG source until final delivery is approved.",
      },
    ],
    closer:
      "Keep the original PNG sequence as the lossless source of truth. If the ProRes clip ever looks opaque or the timing changes, compare it against those frames, rerun the conversion with the correct frame rate, and inspect the result before replacing the timeline clip.",
  },
  "png-to-prores": {
    title: "How to convert a PNG sequence to ProRes 4444 with alpha (ffmpeg)",
    description:
      "Convert a Time Overlay PNG sequence to Apple ProRes 4444 with the alpha channel intact using one ffmpeg command.",
    intro:
      "To convert a Time Overlay PNG sequence to ProRes 4444 with alpha, merge the exported parts into one folder and run one ffmpeg command. It keeps the alpha and color quality in a single file that editors prefer.",
    recommendedFormat: "PNG sequence export, then convert with ffmpeg.",
    steps: [
      {
        title: "Install ffmpeg",
        body:
          "macOS: `brew install ffmpeg`. Windows: download from ffmpeg.org and add the bin folder to PATH. Linux: `sudo apt install ffmpeg` or your package manager equivalent.",
      },
      {
        title: "Download and merge every Time Overlay PNG part",
        body:
          "Export 'PNG Sequence' from the Time Overlay generator. Long exports arrive as `timer-part-001.zip`, `timer-part-002.zip`, and so on. Unzip every part and move all `frame-*.png` files into one folder; the numbering is global, so the names do not collide.",
      },
      {
        title: "Check the frame count, then convert",
        body:
          "Count the `frame-*.png` files before converting: the total must equal duration × fps, otherwise a part is still unmerged and the video would be silently short. Then run the command below inside that folder.",
      },
      {
        title: "Manual one-liner if you prefer",
        body:
          "Run `ffmpeg -framerate 30 -i frame-%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le output.mov` from inside the frames folder.",
      },
    ],
    closer:
      "ProRes 4444 alpha is large but lossless. Use it as a master, then transcode for delivery if file size matters. Premiere, DaVinci, and Final Cut all import this file as transparent media without further setup.",
  },
  "transparent-overlay-for-twitch": {
    title: "Streamlabs Countdown Timer: Free Overlay for Twitch",
    h1: "How to Add a Countdown Timer in Streamlabs",
    absoluteTitle: true,
    description:
      "Add a free countdown timer to Streamlabs Desktop for your Twitch stream. Copy a live link, add it as a Browser Source, and match your canvas size.",
    intro:
      "Copy a live link from Time Overlay. In Streamlabs Desktop, click + in Sources, choose Browser Source, and paste the link. Set Width and Height to your canvas size, for example 1920 and 1080. The background is transparent, so you do not need a green screen.",
    topCta: {
      label: "Make a Streamlabs countdown",
      note: "Pick a time and style, then copy the link. The live link is free, and there is no video to export.",
      placement: "guide_streamlabs_top",
      href: "/stream-timer",
    },
    recommendedFormat: "Live link, added as a Browser Source.",
    steps: [
      {
        title: "Copy your timer link",
        body: `Open the stream timer. Pick 2, 5, 10, 15, or 30 minutes, or type your own time. Leave ${enTool.backgroundLabel} on ${enTool.transparentLabel}, and check that ${enTool.resolutionLabel} is 1920x1080, because some styles change it. Under "${enTool.endBehaviorLabel}", choose what viewers see at zero, then click ${enTool.copyButton}.`,
      },
      {
        title: "Add a Browser Source in Streamlabs Desktop",
        body: "Open the scene where you want the timer. In Sources, click +. Select Browser Source and click Add Source, then give it a name and click Add Source again. If Streamlabs lists your existing sources first, turn on \"Add a new source instead\" so this scene gets its own timer.",
      },
      {
        title: "Paste the link and set the size",
        body: "Replace the address in URL with your timer link. Set Width and Height to your canvas size, which you can find in Settings > Video under Base (Canvas) Resolution. For a 1080p canvas, enter 1920 and 1080.",
      },
      {
        title: "Choose what happens when you switch scenes",
        body: `Streamlabs turns on "Shutdown source when not visible" for a new Browser Source, so the countdown starts again each time you come back to the scene. To keep it running in the background, turn that option off and make sure "Refresh browser when scene becomes active" is off too. The countdown then runs from the moment the source loads, so check the time left before you switch to the scene. To hit a fixed start time, use ${enTool.modeUntil} on the timer page.`,
      },
      {
        title: "Place the timer and record a short test",
        body: "Drag the timer where you want it. To fill the canvas, right-click the source and choose Transform > Fit to Screen. Record a short clip before you go live to check that the numbers are easy to read.",
      },
    ],
    sections: [
      {
        heading: "Use the countdown on your Twitch stream",
        paragraphs: [
          "Twitch shows the whole scene from Streamlabs Desktop, so there is nothing to install on Twitch. Once the timer is in your scene, viewers see it when you go live.",
          "A Starting Soon screen can run for 5 to 10 minutes, and a Be Right Back break for 1 to 3 minutes. Keep the timer away from your webcam, alerts, and chat box.",
          "Twitch ended support for Twitch Studio after May 30, 2024. If you used it before, follow the steps above in Streamlabs Desktop, or add the same link as a Browser source in OBS Studio.",
        ],
      },
      {
        heading: "Another option: a transparent WebM file",
        paragraphs: [
          "If you prefer a local video file, export WebM (with alpha) from the Time Overlay generator. It is free for timers up to 5 minutes. Longer timers need Time Overlay Pro. Keep the browser tab visible until the download starts.",
          "In Streamlabs Desktop, add a Media File source and select the file you downloaded. OBS Studio calls this a Media Source. Turn on Loop only if you want the countdown to repeat.",
        ],
        generatorLinkLabel: "Open the Time Overlay generator",
      },
    ],
    closer:
      "You can keep one link for each scene, for example 5 minutes for Starting Soon and 2 minutes for a break. Each link keeps its own time and style, so there is nothing to change when you switch.",
  },
};

const zhHansGuideChrome: GuideChromeContent = {
  eyebrow: "Time Overlay 指南",
  recommendedExportPrefix: "推荐的 Time Overlay 导出：",
  openGeneratorLabel: "打开 Time Overlay 生成器",
  stepLabelTemplate: "步骤 {number}",
  tipsHeading: "Time Overlay 使用提示",
  compareCtaBefore: "不确定该选哪种导出格式？",
  compareCtaLabel: "按剪辑软件和浏览器支持对比所有透明叠加格式",
  compareCtaAfter: "。",
  markdownRecommendedExportLabel: "推荐导出",
  markdownStepsHeading: "步骤",
  markdownTipsHeading: "提示",
};

const zhHansGuides: Record<GuideSlug, GuideBaseContent> = {
  "add-countdown-to-obs": {
    title: "如何在 OBS Studio 中添加倒计时（浏览器源 3 步教程）",
    description:
      "一步步教你在 OBS Studio 通过浏览器源 3 步添加透明背景倒计时，同时说明带 alpha 的 WebM 媒体源与 PNG 序列离线备选方案。",
    intro:
      "在 OBS Studio 中添加透明倒计时最快的方式是使用实时浏览器源链接：只需复制链接粘贴到 OBS 浏览器源并填好画布宽高，倒计时就会带着透明背景实时运行，无需导出视频或设置绿幕抠像。如果你需要离线本地视频片段，也可以改用带 alpha 的 WebM 媒体源或 PNG 序列。",
    toolCallout: {
      badge: "在线工具",
      beforeLink: "想直接获取可用的透明倒计时链接？先打开 ",
      linkLabel: "OBS 倒计时工具",
      afterLink: "，选好时长并一键复制浏览器源地址，再按下面 3 步贴进 OBS。",
      href: "/obs-countdown-timer",
    },
    recommendedFormat:
      "实时直播场景优先使用浏览器源链接；需要离线本地片段时使用 WebM（带 alpha）或 PNG 序列。",
    steps: [
      {
        title: "选择时长并复制透明浏览器源链接",
        body:
          "打开 OBS 倒计时工具页，点击 2m、5m、10m、15m 预设或输入自定义时长，确认背景为「透明背景」，然后点击「一键复制链接」。",
      },
      {
        title: "在 OBS 中添加「浏览器」来源并粘贴 URL",
        body:
          "在 OBS「来源」面板点击「+」并选择「浏览器」，把复制的链接粘贴到 URL 栏，再把宽度和高度设为与你当前画布一致（例如 1920 x 1080）。",
      },
      {
        title: "勾选场景刷新并透明背景开播",
        body:
          "如果希望每次切回开播前或休息场景时自动重新倒计时，请勾选「场景激活时刷新浏览器」。点击确定后，倒计时会直接透明叠在画面上，无需色键。",
      },
      {
        title: "离线备选：导出带 alpha 的 WebM 或 PNG 序列",
        body:
          "如果直播机处于离线环境，可前往完整生成器导出「WebM（带 alpha）」作为 OBS 媒体源，或在播放卡顿时改用 PNG 序列配合图片幻灯片源。",
      },
      {
        title: "开播前用本地录制检查一次",
        body:
          "在 OBS 中切换场景并录制 15 秒本地视频，确认透明边缘干净、直播码率下数字清晰可读、切回场景时倒计时起点正确。",
      },
    ],
    closer:
      "绝大多数直播场景下，浏览器源链接比离线视频更省心：临时把 5 分钟改成 10 分钟无需重新导出。只有在需要离线固定素材时，才需要使用 WebM 或 PNG 序列。",
  },
  "add-countdown-to-premiere": {
    title: "如何在 Premiere Pro 中添加透明倒计时",
    description:
      "在 Adobe Premiere Pro 中添加透明倒计时：把 Time Overlay 编号 PNG 帧作为图像序列导入，或转换成单文件 ProRes 4444 母版。",
    intro:
      "要在 Premiere Pro 中添加透明倒计时，请把 Time Overlay 编号 PNG 帧作为一个图像序列片段导入，再放到基础素材上方。PNG 是 Adobe 文档明确支持、可靠性优先的路径：每一帧都无损且带明确 alpha。如果项目需要单个母版文件，先把同一组帧转换为 ProRes 4444，不要默认 WebM 能被原生解码。",
    recommendedFormat:
      "直接导入使用 PNG 序列；需要单个母版片段时使用 ProRes 4444。",
    steps: [
      {
        title: "生成叠加素材",
        body:
          "在 Time Overlay 中设置与剪辑节奏匹配的时长，选择符合项目氛围的样式预设，并根据质量需求选择导出格式。",
      },
      {
        title: "导入 Premiere",
        body:
          "选择文件 -> 导入，只选第一张编号 PNG，启用“图像序列”后确认。Premiere 会把连续编号静帧解释为一个视频片段。",
      },
      {
        title: "放到基础素材上方",
        body:
          "把倒计时素材放到 V2 或更高轨道，位于 V1 的主素材上方。倒计时会带透明通道合成，你可以用运动控制调整缩放和位置。",
      },
      {
        title: "调整缩放和位置",
        body:
          "在效果控件中调整叠加层的缩放和位置。如果繁忙背景影响可读性，可以给计时器加一点投影。",
      },
    ],
    closer:
      "如果长时间线里管理一组帧不方便，可以用一条 ffmpeg 命令转成 ProRes 4444，再使用这个母版文件。最终合成验证完成前，请保留 PNG 源序列。",
  },
  "add-countdown-to-davinci-resolve": {
    title: "如何在 DaVinci Resolve 中添加透明倒计时",
    description:
      "在 DaVinci Resolve 中添加透明倒计时：导入 Time Overlay PNG 序列，并把带 alpha 的片段叠到基础素材上方。",
    intro:
      "要在 DaVinci Resolve 中添加透明倒计时，请把 Time Overlay PNG 序列导入媒体池，再叠到基础素材上方。Blackmagic Design 当前编码列表明确记录了 PNG 序列解码和 alpha 支持；同一份列表没有把 WebM 列为导入容器，因此本指南把 PNG 作为安全路径，不承诺依赖本机编码环境的捷径。",
    recommendedFormat:
      "使用官方文档明确支持 alpha 的 PNG 序列。",
    steps: [
      {
        title: "导出叠加素材",
        body:
          "在 Time Overlay 中设置时长、预设、分辨率和帧率，导出 PNG 序列，并保持解压后的帧文件连续编号。",
      },
      {
        title: "导入 Resolve 媒体池",
        body:
          "在 Media Storage 或导入媒体流程中确认编号帧被组合为序列，再加入媒体池。剪辑前检查片段帧率是否与导出设置一致。",
      },
      {
        title: "放到基础片段上方轨道",
        body:
          "把叠加素材放在 Video 2，位于 Video 1 的基础片段上方。alpha 通道会自动合成，Resolve 在 Color 和 Deliver 页面都会保留透明效果。",
      },
      {
        title: "修剪并对齐",
        body:
          "在 Edit 页面调整倒计时位置，让最后一帧落在你想要的剪辑点上。Resolve 的吸附到剪辑点功能会让这个过程更快。",
      },
    ],
    closer:
      "如果需要把叠加层与基础素材分开调色，请把它放在独立视频轨道，并在 Color 页面使用 Local Versions。激进调色时，PNG 序列能保留最干净的 alpha 边缘。",
  },
  "add-countdown-to-final-cut-pro": {
    title: "如何在 Final Cut Pro 中添加透明倒计时",
    description:
      "在 Final Cut Pro 中添加透明倒计时：把 Time Overlay PNG 序列转换成 ProRes 4444 alpha 母版，再连接到主故事线上方。",
    intro:
      "要在 Final Cut Pro 中添加透明倒计时，请先导出无损 Time Overlay PNG 序列，再把这些帧转换为一个 ProRes 4444 MOV，最后把 alpha 片段连接到主故事线上方。Apple 把 PNG 静帧和所有 Apple ProRes 版本列为支持格式，也说明 ProRes 4444 适用于包含 alpha 的 4:4:4:4 图像源。WebM 不是 Final Cut Pro 原生容器，因此本流程不使用它。",
    recommendedFormat: "PNG 序列作为源文件；Final Cut 时间线使用 ProRes 4444 MOV。",
    steps: [
      {
        title: "导出并合并全部 PNG 分卷",
        body:
          "在 Time Overlay 中选择与剪辑节奏一致的时长和样式预设，然后在导出面板选择“PNG 序列”。长任务会得到 timer-part-001.zip、timer-part-002.zip 等多个普通 ZIP。请解压全部卷，把所有 frame-*.png 合并到同一个文件夹；编号全局连续，文件名不会冲突。",
      },
      {
        title: "转换为 ProRes 4444",
        body:
          "把脚本放进合并后的帧文件夹并运行。脚本会先检查从 1 到总帧数的每个编号，缺帧时明确失败，避免输出悄悄截短的视频；全部齐全后使用 FFmpeg 的 4444 profile 和 alpha 像素格式生成 output.mov。",
      },
      {
        title: "导入并连接到主故事线上方",
        body:
          "导入 output.mov，在浏览器中选中它并连接到基础素材上方。alpha 通道会直接控制合成，不需要色键。",
      },
      {
        title: "调整大小和对齐",
        body:
          "使用变换控制调整缩放和位置，在非黑色画面上预览透明边缘，并确认零点落在目标剪辑位置。最终交付通过前保留 PNG 源文件。",
      },
    ],
    closer:
      "PNG 序列是无损源文件。如果 ProRes 片段变成不透明或时长改变，请与原始帧对比，使用正确帧率重新转换，并在替换时间线片段前检查结果。",
  },
  "png-to-prores": {
    title: "如何用 ffmpeg 把 PNG 序列转换为带 alpha 的 ProRes 4444",
    description:
      "使用附带脚本或一行 ffmpeg 命令，把 Time Overlay PNG 序列转换为保留 alpha 通道的 Apple ProRes 4444。",
    intro:
      "要把 Time Overlay PNG 序列转换为带 alpha 的 ProRes 4444，可以运行附带转换脚本，也可以使用一行 ffmpeg 命令。两种方式都会把透明通道和颜色质量保留到剪辑软件更喜欢的单个文件里。PNG 序列导出包已经包含适用于 macOS、Linux 和 Windows 的脚本。",
    recommendedFormat: "先导出 PNG 序列，再用 ffmpeg 转换。",
    steps: [
      {
        title: "安装 ffmpeg",
        body:
          "macOS：`brew install ffmpeg`。Windows：从 ffmpeg.org 下载并把 bin 文件夹加入 PATH。Linux：使用 `sudo apt install ffmpeg` 或对应发行版的包管理器安装。",
      },
      {
        title: "下载 Time Overlay PNG 序列",
        body:
          "在 Time Overlay 生成器中导出“PNG 序列”。长任务的 zip 会分成 timer-part-001.zip、timer-part-002.zip 等多卷，解压后把所有 frame-*.png 合并到同一个文件夹。",
      },
      {
        title: "运行附带脚本",
        body:
          "在合并后的文件夹内运行 `ffmpeg -framerate 30 -i frame-%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le output.mov`，生成带 alpha 的 output.mov。",
      },
      {
        title: "也可以手动运行一行命令",
        body:
          "在帧文件夹内运行 `ffmpeg -framerate 30 -i frame-%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le output.mov`。",
      },
    ],
    closer:
      "ProRes 4444 alpha 文件较大，但质量无损。把它作为母版使用；如果交付时需要更小体积，再转码为发布格式。Premiere、DaVinci 和 Final Cut 都能把这个文件作为透明媒体导入。",
  },
  "transparent-overlay-for-twitch": {
    title: "Streamlabs 倒计时：Twitch 直播免费透明计时器",
    h1: "如何在 Streamlabs 中添加倒计时",
    absoluteTitle: true,
    description:
      "在 Streamlabs Desktop 为 Twitch 直播添加免费倒计时：复制直播链接，添加浏览器源，填上画布尺寸，背景自动透明。",
    intro:
      "先在 Time Overlay 复制直播链接。打开 Streamlabs Desktop，在「源」面板点击 +，选择「浏览器源」，粘贴链接，再把宽度和高度设为画布尺寸，例如 1920 和 1080。背景是透明的，不需要绿幕。",
    topCta: {
      label: "制作 Streamlabs 倒计时",
      note: "选好时间和样式，复制链接即可使用。直播链接免费，不用导出视频。",
      placement: "guide_streamlabs_top",
      href: "/stream-timer",
    },
    recommendedFormat: "直播链接，添加为浏览器源。",
    steps: [
      {
        title: "复制计时器链接",
        body: `打开直播倒计时页面，选择 2、5、10、15 或 30 分钟，也可以自己输入时间。「${zhTool.backgroundLabel}」保持「${zhTool.transparentLabel}」，并确认「${zhTool.resolutionLabel}」是 1920x1080，因为有些样式会改变它。在「${zhTool.endBehaviorLabel}」里选好归零后显示什么，然后点击「${zhTool.copyButton}」。`,
      },
      {
        title: "在 Streamlabs Desktop 添加浏览器源",
        body: "打开要放计时器的场景。在「源」面板点击 +，选中「浏览器源」，点击「添加源」，起个名字，再点一次「添加源」。如果先列出了已有的源，就打开「添加新源替代」，让这个场景用自己的计时器。",
      },
      {
        title: "粘贴链接并设置尺寸",
        body: "把 URL 换成你的计时器链接，宽度和高度设为画布尺寸。画布尺寸在「设置」>「视频」的「基础（画布）分辨率」里。1080p 画布填 1920 和 1080。",
      },
      {
        title: "选择切换场景时怎么计时",
        body: `Streamlabs 新建浏览器源时会打开「不可见时关闭源」，所以每次回到这个场景，倒计时都会从头开始。想让它在后台继续走，就关闭这个选项，并确认「场景激活时刷新浏览器」也是关闭的。这时倒计时从源加载时开始算，切到这个场景前先看一下还剩多少时间。要对准固定的开播时间，就在计时器页面选择「${zhTool.modeUntil}」。`,
      },
      {
        title: "放好位置，录一小段检查",
        body: "把计时器拖到合适的位置。想铺满画面，右键点击这个源，选择「转换」>「适应屏幕」。开播前录一小段，确认数字清楚。",
      },
    ],
    sections: [
      {
        heading: "在 Twitch 直播中使用倒计时",
        paragraphs: [
          "Twitch 播出的是 Streamlabs Desktop 里的整个场景，所以不需要在 Twitch 上安装任何东西。计时器放进场景后，开播时观众就能看到。",
          "开播前的等待画面可以用 5 到 10 分钟，中途休息（BRB）可以用 1 到 3 分钟。位置避开摄像头、提醒和聊天框。",
          "Twitch 已在 2024 年 5 月 30 日后停止支持 Twitch Studio。以前用它的话，可以按上面的步骤在 Streamlabs Desktop 中操作，也可以把同一个链接添加到 OBS Studio 的浏览器源。",
        ],
      },
      {
        heading: "备选：使用透明 WebM 文件",
        paragraphs: [
          "想用本地视频文件，可以在 Time Overlay 生成器里导出 WebM（带 alpha）。5 分钟以内免费，更长的倒计时需要 Time Overlay Pro。下载开始前，请让浏览器标签页一直显示在前台。",
          "在 Streamlabs Desktop 中添加「媒体文件」源，选择下载好的文件。OBS Studio 里对应的是「媒体源」。只有需要重复播放时才打开「循环」。",
        ],
        generatorLinkLabel: "打开 Time Overlay 生成器",
      },
    ],
    closer:
      "可以给每个场景准备一个链接，例如开播前 5 分钟、休息 2 分钟。每个链接都保存自己的时间和样式，切换场景时不用再改。",
  },
};

const enGuideEvidence: Record<GuideSlug, GuideEvidence> = {
  "add-countdown-to-obs": {
    publishedAt: "2026-07-03",
    reviewedAt: "2026-12-14",
    reviewNote:
      "Browser Source URL behavior and offline WebM / PNG fallback paths were checked against the current Time Overlay live link engine and OBS Studio documentation. Run a short local recording in your exact OBS scene collection before going live.",
    workflowTitle: "3-step OBS Browser Source workflow",
    workflowCaption:
      "Copy your live transparent link, paste it into an OBS Browser Source with matching dimensions, and go live without exporting a video file.",
    workflowStages: ["Copy live link", "Add Browser Source", "Go live transparent"],
    verificationHeading: "What was verified for this guide",
    verificationItems: [
      "Time Overlay can produce a transparent PNG sequence in every supported browser and a VP8-alpha WebM where the browser encoder is available.",
      "OBS documents Media Source for local audio/video files and Image Slide Show for PNG files with alpha support.",
      "The guide does not treat documentation review as proof for every GPU, codec build, or OBS plug-in combination.",
    ],
    troubleshootingHeading: "OBS troubleshooting",
    troubleshootingItems: [
      {
        symptom: "The background appears black instead of transparent",
        resolution:
          "Confirm that the exported file actually contains alpha, then remove any chroma-key filter that was added for a different asset. If WebM remains opaque in your build, switch to the PNG sequence and verify one frame first.",
      },
      {
        symptom: "The countdown restarts at the wrong time",
        resolution:
          "Open Media Source properties and test the restart/visibility behavior for the scene transition you use. Record a scene switch before relying on it live.",
      },
      {
        symptom: "Playback stutters while streaming",
        resolution:
          "Try a 720p asset, shorten the timer, disable unnecessary filters, or use the PNG fallback. Keep a local recording open while checking dropped frames and render load.",
      },
    ],
    sourcesHeading: "First-party references",
    sourcesIntro:
      "These references establish the OBS source behavior used above. Codec behavior can still vary by operating system and installed components.",
    sources: [
      {
        label: "OBS Sources Guide",
        publisher: "OBS Project",
        href: "https://obsproject.com/kb/sources-guide",
      },
      {
        label: "OBS Media Sources",
        publisher: "OBS Project",
        href: "https://obsproject.com/kb/media-sources",
      },
      {
        label: "OBS Image Sources and Image Slide Show",
        publisher: "OBS Project",
        href: "https://obsproject.com/kb/image-sources",
      },
    ],
    relatedHeading: "Continue with a related workflow",
    relatedSlugs: ["transparent-overlay-for-twitch", "png-to-prores"],
  },
  "add-countdown-to-premiere": {
    publishedAt: "2026-07-03",
    reviewedAt: "2026-08-28",
    reviewNote:
      "The PNG-sequence workflow was checked against Adobe's current import instructions. Premiere was not installed on the review machine, so the recommendation is limited to Adobe-documented formats and does not claim a hands-on WebM import test.",
    workflowTitle: "Use the lossless handoff Premiere documents",
    workflowCaption:
      "A numbered PNG sequence gives Premiere one frame per file and keeps the alpha channel unambiguous. Convert the same source sequence to ProRes 4444 when a single master clip is required.",
    workflowStages: ["Export PNG", "Import sequence", "Composite on V2"],
    verificationHeading: "What was verified for this guide",
    verificationItems: [
      "Adobe's 2026 guide says numbered still files can be imported as one image-sequence clip by selecting the first frame and Image Sequence.",
      "The generated Time Overlay package uses consistent numbered frames and retains transparent PNG pixels.",
      "WebM is not presented as a native Premiere path because Adobe's current supported-format guidance does not establish that claim.",
    ],
    troubleshootingHeading: "Premiere troubleshooting",
    troubleshootingItems: [
      {
        symptom: "Premiere imports hundreds of separate stills",
        resolution:
          "Remove the loose imports, choose File > Import again, select only the first numbered frame, and enable Image Sequence before confirming.",
      },
      {
        symptom: "The timer runs too fast or too slowly",
        resolution:
          "Set the Indeterminate Media Timebase to the frame rate used for the Time Overlay export, or interpret the imported clip at the intended frame rate before editing.",
      },
      {
        symptom: "The alpha edge looks dark",
        resolution:
          "Check the footage interpretation and sequence color settings, then compare against an original PNG frame. Do not add a color key to a file that already has alpha.",
      },
    ],
    sourcesHeading: "First-party references",
    sourcesIntro:
      "Adobe's current import documentation is the authority for the sequence workflow. The FFmpeg reference covers the optional ProRes conversion.",
    sources: [
      {
        label: "Import images as an image sequence",
        publisher: "Adobe",
        href: "https://helpx.adobe.com/premiere/desktop/organize-media/import-files/import-images-as-image-sequence.html",
      },
      {
        label: "Supported export file formats in Premiere",
        publisher: "Adobe",
        href: "https://helpx.adobe.com/premiere/desktop/render-and-export/export-files/supported-export-file-formats.html",
      },
      {
        label: "FFmpeg ProRes encoder documentation",
        publisher: "FFmpeg",
        href: "https://ffmpeg.org/ffmpeg-codecs.html#ProRes",
      },
    ],
    relatedHeading: "Continue with a related workflow",
    relatedSlugs: ["png-to-prores", "add-countdown-to-davinci-resolve"],
  },
  "add-countdown-to-davinci-resolve": {
    publishedAt: "2026-07-03",
    reviewedAt: "2026-08-28",
    reviewNote:
      "The recommendation was checked against Blackmagic Design's DaVinci Resolve 20 codec list. The current list explicitly documents PNG decode and alpha support; it does not list WebM as a supported container, so PNG is the guide's safe default.",
    workflowTitle: "Start from Resolve's documented PNG path",
    workflowCaption:
      "Import the numbered transparent frames, confirm the clip frame rate, and place the result above the base video. This keeps the master independent from operating-system codec differences.",
    workflowStages: ["Export PNG", "Add to Media Pool", "Stack on Video 2"],
    verificationHeading: "What was verified for this guide",
    verificationItems: [
      "Blackmagic Design lists PNG under still and sequence formats with decode and alpha support on macOS, Windows, and Rocky Linux.",
      "The Time Overlay PNG package uses RGBA frames with consistent numbering suitable for sequence import.",
      "WebM is treated as an experiment rather than the recommended handoff because it is absent from the current official container list.",
    ],
    troubleshootingHeading: "DaVinci Resolve troubleshooting",
    troubleshootingItems: [
      {
        symptom: "Frames appear as separate clips",
        resolution:
          "Enable sequence grouping in the Media Storage view and verify that filenames have uninterrupted, zero-padded numbers before adding the first frame to the Media Pool.",
      },
      {
        symptom: "The countdown duration is wrong",
        resolution:
          "Check the project frame rate and the clip attributes for the imported sequence. They must match the FPS selected during export.",
      },
      {
        symptom: "The transparent edge changes after grading",
        resolution:
          "Keep the overlay on its own track or node path, inspect the alpha channel, and avoid applying a base-footage grade to the overlay clip unless that is intentional.",
      },
    ],
    sourcesHeading: "First-party references",
    sourcesIntro:
      "Blackmagic's codec list is platform-specific and changes between Resolve releases. Recheck it after a major upgrade.",
    sources: [
      {
        label: "DaVinci Resolve 20 Supported Codecs",
        publisher: "Blackmagic Design",
        href: "https://documents.blackmagicdesign.com/SupportNotes/DaVinci_Resolve_20_Supported_Codec_List.pdf",
      },
      {
        label: "DaVinci Resolve training and documentation",
        publisher: "Blackmagic Design",
        href: "https://www.blackmagicdesign.com/products/davinciresolve/training",
      },
    ],
    relatedHeading: "Continue with a related workflow",
    relatedSlugs: ["png-to-prores", "add-countdown-to-premiere"],
  },
  "add-countdown-to-final-cut-pro": {
    publishedAt: "2026-07-03",
    reviewedAt: "2026-08-28",
    reviewNote:
      "The workflow was checked against Apple's current supported-media and alpha-compositing guides. Final Cut Pro was not installed on the review machine. The guide therefore recommends converting the generated PNG sequence to an Apple-documented ProRes 4444 alpha master before import.",
    workflowTitle: "Bridge browser frames into an Apple-native master",
    workflowCaption:
      "Keep PNG as the lossless browser output, then convert it to ProRes 4444 for a single alpha clip that Final Cut Pro officially supports.",
    workflowStages: ["Export PNG", "Convert to ProRes", "Connect above story"],
    verificationHeading: "What was verified for this guide",
    verificationItems: [
      "Apple lists PNG as a supported still format and every Apple ProRes version as supported video media in Final Cut Pro.",
      "Apple describes ProRes 4444 as appropriate for 4:4:4:4 image sources including alpha channels.",
      "WebM is not listed as a native Final Cut Pro container and is not recommended in this workflow.",
    ],
    troubleshootingHeading: "Final Cut Pro troubleshooting",
    troubleshootingItems: [
      {
        symptom: "The PNG files do not behave like one video clip",
        resolution:
          "Use a single FFmpeg conversion to create one ProRes 4444 MOV, then import that file instead of managing individual stills in the timeline.",
      },
      {
        symptom: "The clip is opaque after conversion",
        resolution:
          "Inspect an original PNG for transparency, rerun the conversion with the documented alpha pixel format, and confirm the resulting clip's alpha interpretation in the inspector.",
      },
      {
        symptom: "The countdown does not align with the edit point",
        resolution:
          "Connect the ProRes clip above the primary storyline, then trim or slip it so the zero frame lands on the intended transition.",
      },
    ],
    sourcesHeading: "First-party references",
    sourcesIntro:
      "Apple's media and compositing guides define the supported handoff; FFmpeg performs the local conversion from the lossless frame source.",
    sources: [
      {
        label: "Media formats supported in Final Cut Pro",
        publisher: "Apple",
        href: "https://support.apple.com/guide/final-cut-pro/ver2833f855/mac",
      },
      {
        label: "Use alpha channels in Final Cut Pro",
        publisher: "Apple",
        href: "https://support.apple.com/guide/final-cut-pro/ver52cf382e/mac",
      },
      {
        label: "FFmpeg ProRes encoder documentation",
        publisher: "FFmpeg",
        href: "https://ffmpeg.org/ffmpeg-codecs.html#ProRes",
      },
    ],
    relatedHeading: "Continue with a related workflow",
    relatedSlugs: ["png-to-prores", "add-countdown-to-premiere"],
  },
  "png-to-prores": {
    publishedAt: "2026-07-03",
    reviewedAt: "2026-08-28",
    reviewNote:
      "The conversion path uses the FFmpeg prores_ks encoder with a 4444 profile and an alpha-capable pixel format. A generated MOV must still be inspected with ffprobe and in the target editor before delivery.",
    workflowTitle: "Turn lossless frames into one alpha master",
    workflowCaption:
      "The PNG sequence remains the source of truth. FFmpeg reads the numbered frames at the chosen FPS and writes one ProRes 4444 MOV for editing.",
    workflowStages: ["Inspect frames", "Run FFmpeg", "Verify alpha MOV"],
    verificationHeading: "What was verified for this guide",
    verificationItems: [
      "The command uses FFmpeg's prores_ks encoder and the 4444 profile rather than a delivery codec that discards alpha.",
      "The input frame rate must match the Time Overlay export or the resulting duration will be wrong.",
      "Verification requires both technical inspection and a visible composite over a non-black background.",
    ],
    troubleshootingHeading: "FFmpeg troubleshooting",
    troubleshootingItems: [
      {
        symptom: "FFmpeg reports that no input files were found",
        resolution:
          "Run the command inside the merged frames directory and make the input pattern match the actual zero-padded filenames exactly. Long PNG exports are split into several ZIP parts; unzip all of them into that one directory first.",
      },
      {
        symptom: "The script stops with a missing frame",
        resolution:
          "A ZIP part was not extracted or the parts were not merged into one folder. Unzip every timer-part-*.zip into the same frames directory and run the script again.",
      },
      {
        symptom: "The MOV duration is incorrect",
        resolution:
          "Set -framerate to the FPS used during export. A 30 FPS sequence interpreted at 24 FPS will play longer than intended.",
      },
      {
        symptom: "The output has no alpha channel",
        resolution:
          "Confirm the source PNGs contain RGBA pixels, use profile 4444 with yuva444p10le, then inspect pix_fmt and alpha behavior before deleting the source frames.",
      },
    ],
    sourcesHeading: "First-party references",
    sourcesIntro:
      "The encoder and command-line behavior come from FFmpeg; Apple's ProRes description explains why 4444 is used for alpha-bearing masters.",
    sources: [
      {
        label: "FFmpeg ProRes encoder documentation",
        publisher: "FFmpeg",
        href: "https://ffmpeg.org/ffmpeg-codecs.html#ProRes",
      },
      {
        label: "FFmpeg image sequence documentation",
        publisher: "FFmpeg",
        href: "https://ffmpeg.org/ffmpeg-formats.html#image2-1",
      },
      {
        label: "Apple ProRes 4444 and alpha overview",
        publisher: "Apple",
        href: "https://support.apple.com/105049",
      },
    ],
    relatedHeading: "Use the master in an editor",
    relatedSlugs: ["add-countdown-to-final-cut-pro", "add-countdown-to-premiere"],
  },
  "transparent-overlay-for-twitch": {
    publishedAt: "2026-07-03",
    reviewedAt: TWITCH_GUIDE_REVIEWED_AT,
    reviewNote:
      "The Streamlabs steps on this page were checked again against the public Streamlabs Desktop source code and the Streamlabs help article.",
    workflowTitle: "From copied link to Twitch",
    workflowCaption:
      "The timer runs as a live web page inside Streamlabs Desktop. Twitch receives the finished scene with the timer already in it.",
    workflowStages: ["Copy the live link", "Add a Browser Source", "Go live on Twitch"],
    verificationHeading: "What was checked for this guide",
    verificationItems: [
      "Menu names and the default Browser Source settings were checked in the public Streamlabs Desktop source code.",
      "What the refresh and shutdown options do comes from Streamlabs and OBS.",
      "The timer link, transparent background, and end options were checked in Time Overlay.",
    ],
    troubleshootingHeading: "Fix common Streamlabs timer problems",
    troubleshootingItems: [
      {
        symptom: "The timer does not update after I change it",
        resolution:
          "The time and style are saved in the link. Copy the new link and paste it into URL in the source properties. If the link is right but the picture does not change, click \"Refresh cache of current page\" in the same window.",
      },
      {
        symptom: "The countdown starts again when I switch scenes",
        resolution: `This is the default for a new Browser Source in Streamlabs. In the source properties, turn off "Shutdown source when not visible" and "Refresh browser when scene becomes active" to keep the countdown running from the moment the source loads. To start it again by hand, click "Refresh cache of current page". To match a fixed start time, choose ${enTool.modeUntil} on the timer page. The time left stays correct after a reload.`,
      },
      {
        symptom: "The countdown does not start again when I open the scene",
        resolution:
          "Turn on \"Refresh browser when scene becomes active\". To start it again right away, click \"Refresh cache of current page\".",
      },
      {
        symptom: "The timer is too small, blurry, or cut off",
        resolution:
          "A new Browser Source is 800 x 600. Change Width and Height to your canvas size, for example 1920 and 1080. Then right-click the source and choose Transform > Fit to Screen.",
      },
      {
        symptom: "The background is not transparent",
        resolution: `On the timer page, set ${enTool.backgroundLabel} to ${enTool.transparentLabel} and copy the link again. If you see a checkerboard on stream, you pasted the address of the preview tab. Use the ${enTool.copyButton} button instead.`,
      },
      {
        symptom: "The timer is clear on my computer but hard to read on Twitch",
        resolution:
          "Record a short clip at your stream resolution and bitrate. If thin or glowing numbers look soft, pick a simpler style and keep the timer away from busy gameplay.",
      },
      {
        symptom: "The timer covers my webcam, alerts, or chat box",
        resolution:
          "Turn on every layer in the scene before you place the timer, and leave some space at the edges.",
      },
      {
        symptom: "A WebM countdown keeps looping",
        resolution: "Open the properties of the Media File source and turn off Loop.",
      },
    ],
    sourcesHeading: "Official references",
    sourcesIntro:
      "Streamlabs and OBS describe how a Browser Source works. Twitch's own notice covers the end of Twitch Studio.",
    sources: [
      {
        label: "Browser Source in Streamlabs Desktop",
        publisher: "Streamlabs",
        href: "https://streamlabs.com/content-hub/post/introducing-browser-source-interaction-for-streamlabs-desktop",
      },
      {
        label: "Streamlabs Desktop source code",
        publisher: "Streamlabs",
        href: "https://github.com/streamlabs/desktop",
      },
      {
        label: "OBS Browser Source",
        publisher: "OBS Project",
        href: "https://obsproject.com/kb/browser-source",
      },
      {
        label: "OBS Media Sources",
        publisher: "OBS Project",
        href: "https://obsproject.com/kb/media-sources",
      },
      {
        label: "Twitch Studio support discontinuation notice",
        publisher: "Twitch",
        href: "https://blog.twitch.tv/en/2019/08/08/twitch-studio-going-live-is-getting-a-whole-lot-easier-ee64251bcf5/",
      },
    ],
    relatedHeading: "Continue with a related workflow",
    relatedSlugs: ["add-countdown-to-obs", "png-to-prores"],
  },
};

const zhHansEvidenceCopy: Record<
  GuideSlug,
  Pick<
    GuideEvidence,
    | "workflowTitle"
    | "workflowCaption"
    | "workflowStages"
    | "verificationItems"
    | "troubleshootingItems"
  > &
    Partial<Pick<GuideEvidence, "reviewNote">>
> = {
  "add-countdown-to-obs": {
    workflowTitle: "OBS 浏览器源 3 步流程",
    workflowCaption:
      "先复制透明背景的实时链接，再粘贴进 OBS 浏览器源并设置对应分辨率，即可免导出直接开播。",
    workflowStages: ["复制实时链接", "添加浏览器源", "透明背景开播"],
    verificationItems: [
      "Time Overlay 可在支持的浏览器中输出透明 PNG 序列，并在编码器可用时输出 VP8 alpha WebM。",
      "OBS 官方资料说明了本地音视频的媒体源，以及支持 PNG 与 alpha 的图片幻灯片源。",
      "本页不会把文档核验扩大为对所有显卡、编码版本和插件组合的保证。",
    ],
    troubleshootingItems: [
      {
        symptom: "背景变成黑色而不是透明",
        resolution:
          "先检查导出文件是否真的包含 alpha，并移除为其他素材添加的色键滤镜。如果当前 OBS 构建仍无法正确解码 WebM，改用 PNG 序列并先验证单帧。",
      },
      {
        symptom: "场景切换后倒计时起点不对",
        resolution:
          "检查媒体源的循环、可见性和重启行为，并用本地录制完整测试一次进入与离开场景的过程。",
      },
      {
        symptom: "直播时播放卡顿",
        resolution:
          "尝试 720p、缩短时长、关闭不必要滤镜或改用 PNG。测试时同时观察 OBS 丢帧和渲染负载。",
      },
    ],
  },
  "add-countdown-to-premiere": {
    workflowTitle: "使用 Adobe 文档明确支持的无损交付",
    workflowCaption:
      "连续编号 PNG 可让 Premiere 把每个文件解释为一帧并保留明确 alpha。需要单个母版片段时，再从同一源序列转换 ProRes 4444。",
    workflowStages: ["导出 PNG", "导入图像序列", "放到 V2 合成"],
    verificationItems: [
      "Adobe 2026 年文档说明：选择第一张编号静帧并启用图像序列，可导入为一个视频片段。",
      "Time Overlay 导出包使用连续编号并保留透明 PNG 像素。",
      "Adobe 当前支持格式资料没有确认 WebM 原生导入，因此本页不把 WebM 作为 Premiere 默认路径。",
    ],
    troubleshootingItems: [
      {
        symptom: "Premiere 导入了几百张独立图片",
        resolution:
          "移除散开的素材，重新选择文件 -> 导入，只选第一张编号帧，并在确认前启用“图像序列”。",
      },
      {
        symptom: "计时器播放速度不正确",
        resolution:
          "把不确定媒体时基或片段解释帧率设置为 Time Overlay 导出时选择的 FPS。",
      },
      {
        symptom: "透明边缘出现暗边",
        resolution:
          "检查素材解释与序列颜色设置，并和原始 PNG 单帧比较。已有 alpha 的素材不应再添加色键。",
      },
    ],
  },
  "add-countdown-to-davinci-resolve": {
    workflowTitle: "从 Resolve 官方记录的 PNG 路径开始",
    workflowCaption:
      "导入连续透明帧，确认片段帧率，再放到基础视频上方。这条路径不依赖操作系统中的额外视频解码器。",
    workflowStages: ["导出 PNG", "加入媒体池", "叠到 Video 2"],
    verificationItems: [
      "Blackmagic Design 在 macOS、Windows 和 Rocky Linux 的列表中都记录了 PNG 解码与 alpha 支持。",
      "Time Overlay PNG 包使用带 RGBA 的连续编号帧。",
      "官方容器列表没有列出 WebM，因此本页只把它视为需自行测试的路径。",
    ],
    troubleshootingItems: [
      {
        symptom: "每一帧都显示为独立片段",
        resolution:
          "在 Media Storage 中启用序列分组，并确认文件名连续且位数一致，再把第一帧加入媒体池。",
      },
      {
        symptom: "倒计时时长不正确",
        resolution:
          "检查项目帧率和导入序列的片段属性，确保它们与导出 FPS 一致。",
      },
      {
        symptom: "调色后透明边缘发生变化",
        resolution:
          "让叠加层保持独立轨道或节点路径，检查 alpha 通道，避免无意中套用基础素材的调色。",
      },
    ],
  },
  "add-countdown-to-final-cut-pro": {
    workflowTitle: "把浏览器帧转换为 Apple 原生母版",
    workflowCaption:
      "保留 PNG 作为无损浏览器输出，再转换成 Final Cut Pro 官方支持的 ProRes 4444 单文件 alpha 片段。",
    workflowStages: ["导出 PNG", "转换 ProRes", "连接到主故事线"],
    verificationItems: [
      "Apple 把 PNG 列为支持静帧，把所有 Apple ProRes 版本列为 Final Cut Pro 支持视频。",
      "Apple 说明 ProRes 4444 适用于包含 alpha 的 4:4:4:4 图像源。",
      "WebM 不在 Final Cut Pro 原生容器列表中，因此本流程不推荐它。",
    ],
    troubleshootingItems: [
      {
        symptom: "PNG 文件无法像一个视频片段一样使用",
        resolution:
          "运行附带的 FFmpeg 转换，生成单个 ProRes 4444 MOV，再导入该文件。",
      },
      {
        symptom: "转换后的片段变成不透明",
        resolution:
          "先检查源 PNG 是否透明，再用 4444 profile 和 alpha 像素格式重新转换，并在检查器中核对 alpha。",
      },
      {
        symptom: "倒计时没有对齐剪辑点",
        resolution:
          "把 ProRes 片段连接到主故事线上方，修剪或滑动片段，使零点落在目标转场位置。",
      },
    ],
  },
  "png-to-prores": {
    workflowTitle: "把无损帧转换为单个 alpha 母版",
    workflowCaption:
      "PNG 序列始终是源文件。FFmpeg 按指定 FPS 读取编号帧，写出一个供剪辑使用的 ProRes 4444 MOV。",
    workflowStages: ["检查源帧", "运行 FFmpeg", "验证 alpha MOV"],
    verificationItems: [
      "命令使用 FFmpeg prores_ks 编码器、4444 profile 和支持 alpha 的像素格式。",
      "输入帧率必须与 Time Overlay 导出一致，否则输出时长会变化。",
      "验证需要同时检查技术元数据，并在非黑色背景上完成可见合成。",
    ],
    troubleshootingItems: [
      {
        symptom: "FFmpeg 找不到输入文件",
        resolution:
          "在合并后的帧目录内运行命令，并让输入通配模式与实际补零文件名完全一致。长 PNG 导出会分成多个 ZIP，请先把全部卷解压到同一个目录。",
      },
      {
        symptom: "脚本提示缺少帧并停止",
        resolution:
          "有 ZIP 分卷未解压，或没有合并到同一个文件夹。把全部 timer-part-*.zip 解压到同一个帧目录后重新运行脚本。",
      },
      {
        symptom: "MOV 时长不正确",
        resolution:
          "把 -framerate 设置为导出时的 FPS。30 FPS 序列按 24 FPS 解释会变得更长。",
      },
      {
        symptom: "输出文件没有 alpha",
        resolution:
          "确认源 PNG 为 RGBA，使用 4444 profile 和 yuva444p10le，并在删除源帧前检查 pix_fmt 与实际合成。",
      },
    ],
  },
  "transparent-overlay-for-twitch": {
    reviewNote:
      "本页的 Streamlabs 步骤已对照 Streamlabs Desktop 公开源码和 Streamlabs 官方文章重新核对。",
    workflowTitle: "从复制链接到 Twitch 开播",
    workflowCaption:
      "计时器以实时网页的形式运行在 Streamlabs Desktop 里。Twitch 收到的是合成好的场景，计时器已经在画面中。",
    workflowStages: ["复制直播链接", "添加浏览器源", "在 Twitch 开播"],
    verificationItems: [
      "菜单名称和浏览器源的默认设置，已在 Streamlabs Desktop 公开源码中核对。",
      "刷新和关闭这两个选项的作用，以 Streamlabs 和 OBS 的官方说明为准。",
      "计时器链接、透明背景和归零后的选项，已在 Time Overlay 中核对。",
    ],
    troubleshootingItems: [
      {
        symptom: "改了时间，直播里的计时器没有更新",
        resolution:
          "时间和样式都保存在链接里。改完后重新复制链接，粘贴到源属性的 URL 中。如果链接没错但画面没动，在同一个窗口点击「刷新当前页面缓存」。",
      },
      {
        symptom: "切换场景后，倒计时重新开始",
        resolution: `Streamlabs 新建的浏览器源会默认这样。在源属性里关闭「不可见时关闭源」和「场景激活时刷新浏览器」，倒计时就会从源加载时起一直走。想手动重新开始，点击「刷新当前页面缓存」。如果要对准固定的开播时间，在计时器页面选择「${zhTool.modeUntil}」，重新加载后剩余时间仍然正确。`,
      },
      {
        symptom: "回到场景时，倒计时没有从头开始",
        resolution:
          "打开「场景激活时刷新浏览器」。想马上重新开始，点击「刷新当前页面缓存」。",
      },
      {
        symptom: "计时器太小、模糊或被裁掉",
        resolution:
          "新建的浏览器源是 800 x 600。把宽度和高度改成画布尺寸，例如 1920 和 1080，再右键点击这个源，选择「转换」>「适应屏幕」。",
      },
      {
        symptom: "背景不透明",
        resolution: `在计时器页面把「${zhTool.backgroundLabel}」设为「${zhTool.transparentLabel}」，重新复制链接。如果直播里出现棋盘格，说明粘贴的是预览标签页的地址，请改用「${zhTool.copyButton}」。`,
      },
      {
        symptom: "本地很清楚，但 Twitch 画面看不清",
        resolution:
          "按直播的分辨率和码率录一小段。数字细或发光多时，换一个更简洁的样式，并避开细节复杂的游戏画面。",
      },
      {
        symptom: "计时器挡住摄像头、提醒或聊天框",
        resolution:
          "打开场景里的所有图层再检查位置，并在画面边缘留一点空。",
      },
      {
        symptom: "WebM 倒计时一直循环",
        resolution: "打开「媒体文件」源的属性，关闭「循环」。",
      },
    ],
  },
};

const zhHansGuideEvidence: Record<GuideSlug, GuideEvidence> = Object.fromEntries(
  Object.entries(enGuideEvidence).map(([slug, evidence]) => [
    slug,
    {
      ...evidence,
      ...zhHansEvidenceCopy[slug as GuideSlug],
      reviewNote:
        zhHansEvidenceCopy[slug as GuideSlug].reviewNote ??
        "本页已在 2026-08-28 依据当前 Time Overlay 输出行为和所列第一方资料复核。没有在当前设备完成的编辑器导入测试会明确说明，不把文档核验表述为实机结论。",
      verificationHeading: "本页核验范围",
      troubleshootingHeading: "常见问题排查",
      sourcesHeading: "第一方参考资料",
      sourcesIntro:
        "以下链接用于核对软件支持边界。第三方软件升级后可能改变行为，重要项目仍应在当前版本中重新测试。",
      relatedHeading: "继续查看相关工作流",
    },
  ]),
) as Record<GuideSlug, GuideEvidence>;

export const guideLocaleContent = {
  en: {
    chrome: enGuideChrome,
    guides: enGuides,
  },
  "zh-hans": {
    chrome: zhHansGuideChrome,
    guides: zhHansGuides,
  },
} satisfies Record<GuideContentLocale, GuideLocaleContent>;

export const GUIDES = enGuides;

export function isGuideContentLocale(locale: EnabledLocale): locale is GuideContentLocale {
  return (guideContentLocales as readonly EnabledLocale[]).includes(locale);
}

export function getGuideLocaleContent(locale: GuideContentLocale): GuideLocaleContent {
  return guideLocaleContent[locale];
}

export function getGuidePageContent(
  locale: GuideContentLocale,
  slug: GuideSlug,
): { chrome: GuideChromeContent; guide: GuideContent } {
  const content = getGuideLocaleContent(locale);
  return {
    chrome: content.chrome,
    guide: {
      ...content.guides[slug],
      ...(locale === "zh-hans" ? zhHansGuideEvidence[slug] : enGuideEvidence[slug]),
    },
  };
}
