import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels["zh-hans"];
const tool = streamToolUiLabels["zh-hans"];

export const zhHansTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "TikTok 直播倒计时怎么设置（LIVE Studio 教程）",
  description:
    "给 TikTok 直播加一个透明背景的倒计时：复制竖屏 9:16 链接，在 LIVE Studio（直播工作室）里添加链接来源，尺寸填 1080 x 1920。",
  eyebrow: "TikTok 直播教程",
  h1: "TikTok 直播怎么添加倒计时",
  intro: `先选竖屏 9:16 的倒计时，定好时间，复制直播链接。在 TikTok LIVE Studio（直播工作室）里点击「${studio.addSource}」，选择「${studio.link}」，把链接粘贴进去。打开「${studio.customResolution}」，W 填 1080，H 填 1920。`,
  ctaLabel: "制作 TikTok 直播倒计时",
  ctaNote: "免费，没有水印。打开就是 1080 x 1920 透明背景。",
  reviewedLabel: "按钮名称已对照 LIVE Studio 1.41.2，核对日期：",
  cardLabel: "TikTok 直播怎么添加倒计时",
  imageAlt:
    "Time Overlay 直播倒计时页面，尺寸为 1080 x 1920，预览中显示 05:00，下方是可以复制的直播链接",
  imageCaption: `点击上面的按钮会打开这个页面。定好时间，再点击「${tool.copyButton}」。`,
  studioHeading: "在 TikTok LIVE Studio 里添加倒计时",
  studioIntro: "开播前，你的 TikTok 账号要先有直播权限。",
  studioAccessLinkLabel: "申请直播权限",
  studioSteps: [
    {
      title: "复制竖屏倒计时链接",
      body: `在倒计时页面确认「${tool.resolutionLabel}」是 1080x1920。选一个常用时长，或者自己输入分和秒。在「${tool.endBehaviorLabel}」里选好归零后显示什么，然后点击「${tool.copyButton}」。`,
    },
    {
      title: "打开竖屏场景",
      body: `在 LIVE Studio 的场景区域切换到「${studio.portrait}」。选中你的场景，或者点击「${studio.addScene}」新建一个。`,
    },
    {
      title: "用链接来源添加倒计时",
      body: `在场景下方点击「${studio.addSource}」，选择「${studio.link}」，把倒计时链接粘贴到「${studio.link}」栏里。`,
    },
    {
      title: "把尺寸设为 1080 x 1920",
      body: `打开「${studio.customResolution}」，W 填 1080，H 填 1920。点击「${studio.preview}」确认倒计时正常，再把它添加到场景。`,
    },
    {
      title: "放好位置，检查手机上的效果",
      body: `把倒计时拖到合适的位置，放在摄像头或游戏画面上面。打开「${studio.mobileView}」，确认评论和礼物没有挡住数字。`,
    },
    {
      title: "准备好了再开始倒计时",
      body: `链接一加载完，倒计时就会开始走。想从头开始，选中这个来源，点击「${studio.reload}」。想在切到其他场景时让它继续走，就在来源设置里打开「${studio.keepActive}」。`,
    },
  ],
  choiceHeading: "用 LIVE Studio 自带的倒计时，还是 Time Overlay？",
  choiceItems: [
    {
      title: `用 LIVE Studio 的「${studio.countdown}」`,
      body: `LIVE Studio 自带「${studio.countdown}」来源。如果倒计时只在 LIVE Studio 里用，选它就很合适。想让观众送礼物来加时，也要用它：把「${studio.countdownMode}」设为「${studio.extendable}」。`,
    },
    {
      title: "用 Time Overlay",
      body: "喜欢我们的某个倒计时样式、想要 1080 x 1920 的透明画面，或者想把同一个链接也放进 OBS，就选 Time Overlay。归零后怎么办也由你定：停在 00:00、隐藏、显示一句话，或者重新开始。Time Overlay 只按时间走，礼物不会给它加时。",
    },
  ],
  obsHeading: "用 OBS 添加倒计时",
  obsIntro: "如果你用 OBS Studio 推流到 TikTok，就按这个方法做。",
  obsSteps: [
    {
      title: "把画布改成竖屏",
      body: `在 OBS 里打开「${obs.settings}」>「${obs.video}」，把「${obs.baseResolution}」和「${obs.outputResolution}」都设为 1080x1920。`,
    },
    {
      title: "添加浏览器来源",
      body: `在「${obs.sources}」面板点击 +，选择「${obs.browser}」。粘贴倒计时链接，「${obs.width}」填 1080，「${obs.height}」填 1920。想让倒计时在每次打开场景时重新开始，就勾选「${obs.refreshOnActive}」。`,
    },
    {
      title: "把 OBS 连接到 TikTok",
      body: `如果你的 TikTok 账号提供服务器地址和推流密钥，在 OBS 里打开「${obs.settings}」>「${obs.stream}」，选择「${obs.custom}」，把两项都粘贴进去。推流密钥不要给别人看。`,
    },
  ],
  phoneHeading: "用手机直播怎么办",
  phoneParagraphs: [
    `TikTok 的帮助页面把「${studio.link}」写成 LIVE Studio 的功能，而 LIVE Studio 要在电脑上运行。你仍然可以用手机拍摄：在 LIVE Studio 里点击「${studio.addSource}」，选择「${studio.phoneCamera}」。在手机上打开 TikTok，依次进入 ${studio.sharePath}，扫描二维码。然后把倒计时作为「${studio.link}」来源加在最上面。`,
    `如果只用手机 App 开播，可以在另一部手机、平板或笔记本上打开倒计时链接，把那块屏幕放进镜头里。复制链接前，把「${tool.backgroundLabel}」设为「${tool.solidLabel}」，数字在镜头里更容易看清。`,
  ],
  faqHeading: "常见问题",
  faqItems: [
    {
      question: "为什么 LIVE Studio 里看不到倒计时？",
      answer: `先在浏览器里打开这个链接。如果能看到倒计时，就在 LIVE Studio 里选中这个来源，点击「${studio.reload}」。再检查链接有没有粘贴完整，以及在来源列表里倒计时是否排在摄像头或游戏上面。`,
    },
    {
      question: "为什么倒计时的背景不透明？",
      answer: `把「${tool.backgroundLabel}」设为「${tool.transparentLabel}」，重新复制链接，替换原来的。背景设置保存在链接里。有些样式本身带线条、边框或淡淡的底色，这是设计的一部分。Center Mono 只显示数字。如果直播画面里出现棋盘格，说明粘贴的是预览页的地址，请改用「${tool.copyButton}」按钮。`,
    },
    {
      question: "为什么倒计时被裁掉，或者太小？",
      answer: `没有打开「${studio.customResolution}」时，LIVE Studio 会用 800 x 600 打开链接。打开它，W 填 1080，H 填 1920。如果只有观众看到左右被裁，打开「${studio.screenAdaptation}」，选择「${studio.fitToScreen}」，不要选「${studio.fillScreen}」。`,
    },
    {
      question: "倒计时归零后会怎样？",
      answer: `复制链接前，在「${tool.endBehaviorLabel}」里选择：「${tool.endHold}」「${tool.endHide}」「${tool.endMessage}」或「${tool.endLoop}」。想再用一次同样的倒计时，在来源上点击「${studio.reload}」。`,
    },
    {
      question: "添加之后还能改时间吗？",
      answer:
        "可以。在倒计时页面设好新时间，复制新链接，在来源设置里替换原来的链接。每个链接都保存自己的时间和样式。",
    },
    {
      question: "能倒计时到一个准确的开播时间吗？",
      answer: `可以。在倒计时页面选择「${tool.modeUntil}」，设好日期和时间。重新加载来源后，剩余时间仍然正确。`,
    },
  ],
  sourcesHeading: "官方帮助页面",
  sourcesIntro: "TikTok 或 OBS 更新后，菜单名称可能会变。",
  relatedHeading: "其他倒计时工具",
};
