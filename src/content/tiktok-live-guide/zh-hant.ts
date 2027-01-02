import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels["zh-hant"];
const tool = streamToolUiLabels["zh-hant"];

export const zhHantTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "TikTok 直播倒數計時器怎麼設定（LIVE Studio 教學）",
  description:
    "幫 TikTok 直播加上透明背景的倒數計時器：複製直式 9:16 連結，在 LIVE Studio 新增連結來源，尺寸填 1080 x 1920。",
  eyebrow: "TikTok 直播教學",
  h1: "TikTok 直播怎麼加倒數計時器",
  intro: `先選直式 9:16 的計時器，設定時間，複製直播連結。在 TikTok LIVE Studio 點選「${studio.addSource}」，選擇「${studio.link}」，把連結貼上。開啟「${studio.customResolution}」，W 填 1080，H 填 1920。`,
  ctaLabel: "製作 TikTok 直播倒數計時器",
  ctaNote: "免費，沒有浮水印。開啟就是 1080 x 1920 透明背景。",
  reviewedLabel: "按鈕名稱已對照 LIVE Studio 1.41.2，確認日期：",
  cardLabel: "TikTok 直播怎麼加倒數計時器",
  imageAlt:
    "Time Overlay 直播計時器頁面，尺寸為 1080 x 1920，預覽顯示 05:00，下方是可以複製的直播連結",
  imageCaption: `點選上面的按鈕會開啟這個頁面。設定時間，再點選「${tool.copyButton}」。`,
  studioHeading: "在 TikTok LIVE Studio 加入倒數計時",
  studioIntro: "開播前，你的 TikTok 帳號要先有直播權限。",
  studioAccessLinkLabel: "申請直播權限",
  studioSteps: [
    {
      title: "複製直式計時器連結",
      body: `在計時器頁面確認「${tool.resolutionLabel}」是 1080x1920。選一個常用時間，或自己輸入分和秒。在「${tool.endBehaviorLabel}」選好歸零後要顯示什麼，再點選「${tool.copyButton}」。`,
    },
    {
      title: "開啟直式場景",
      body: `在 LIVE Studio 的場景區切換到「${studio.portrait}」。選取你的場景，或點選「${studio.addScene}」建立新的。`,
    },
    {
      title: "用連結來源加入計時器",
      body: `在場景下方點選「${studio.addSource}」，選擇「${studio.link}」，把計時器連結貼到「${studio.link}」欄位。`,
    },
    {
      title: "把尺寸設為 1080 x 1920",
      body: `開啟「${studio.customResolution}」，W 填 1080，H 填 1920。點選「${studio.preview}」確認計時器正常，再把來源加入場景。`,
    },
    {
      title: "放好位置，檢查手機上的畫面",
      body: `把計時器拖到想要的位置，放在鏡頭或遊戲畫面上面。開啟「${studio.mobileView}」，確認留言和禮物沒有擋住數字。`,
    },
    {
      title: "準備好再開始倒數",
      body: `連結一載入完成，倒數就會開始。想從頭開始，選取這個來源，點選「${studio.reload}」。想在切換到其他場景時讓它繼續跑，就在來源設定開啟「${studio.keepActive}」。`,
    },
  ],
  choiceHeading: "用 LIVE Studio 內建的倒數計時，還是 Time Overlay？",
  choiceItems: [
    {
      title: `用 LIVE Studio 的「${studio.countdown}」`,
      body: `LIVE Studio 內建「${studio.countdown}」來源。如果計時器只在 LIVE Studio 裡用，選它就很適合。想讓觀眾送禮物加時，也要用它：把「${studio.countdownMode}」設為「${studio.extendable}」。`,
    },
    {
      title: "用 Time Overlay",
      body: "喜歡我們的某個計時器樣式、想要 1080 x 1920 的透明畫面，或想把同一個連結也放進 OBS，就選 Time Overlay。歸零後怎麼處理也由你決定：停在 00:00、隱藏、顯示一句話，或重新開始。Time Overlay 只照時間走，禮物不會幫它加時。",
    },
  ],
  obsHeading: "用 OBS 加入倒數計時",
  obsIntro: "如果你用 OBS Studio 串流到 TikTok，就照這個方法做。",
  obsSteps: [
    {
      title: "把畫布改成直式",
      body: `在 OBS 開啟「${obs.settings}」>「${obs.video}」，把「${obs.baseResolution}」和「${obs.outputResolution}」都設為 1080x1920。`,
    },
    {
      title: "加入瀏覽器來源",
      body: `在「${obs.sources}」面板點選 +，選擇「${obs.browser}」。貼上計時器連結，「${obs.width}」填 1080，「${obs.height}」填 1920。想在每次開啟場景時重新倒數，就勾選「${obs.refreshOnActive}」。`,
    },
    {
      title: "把 OBS 連到 TikTok",
      body: `如果你的 TikTok 帳號提供伺服器網址和串流金鑰，在 OBS 開啟「${obs.settings}」>「${obs.stream}」，選擇「${obs.custom}」，把兩項都貼上。串流金鑰不要給別人看。`,
    },
  ],
  phoneHeading: "用手機直播怎麼辦",
  phoneParagraphs: [
    `TikTok 的說明頁面把「${studio.link}」寫成 LIVE Studio 的功能，而 LIVE Studio 要在電腦上執行。你還是可以用手機拍攝：在 LIVE Studio 點選「${studio.addSource}」，選擇「${studio.phoneCamera}」。在手機開啟 TikTok，依序進入 ${studio.sharePath}，掃描 QR 碼。接著把計時器用「${studio.link}」來源加在最上層。`,
    `如果只用手機 App 開播，可以在另一支手機、平板或筆電開啟計時器連結，讓那個螢幕入鏡。複製連結前，先把「${tool.backgroundLabel}」設為「${tool.solidLabel}」，數字在鏡頭裡會比較清楚。`,
  ],
  faqHeading: "常見問題",
  faqItems: [
    {
      question: "為什麼 LIVE Studio 看不到倒數計時？",
      answer: `先在瀏覽器開啟這個連結。如果看得到計時器，就在 LIVE Studio 選取這個來源，點選「${studio.reload}」。再檢查連結有沒有貼完整，以及計時器在來源清單裡是否排在鏡頭或遊戲上面。`,
    },
    {
      question: "為什麼計時器的背景不透明？",
      answer: `把「${tool.backgroundLabel}」設為「${tool.transparentLabel}」，重新複製連結，換掉原本的。背景設定存在連結裡。有些樣式本來就有線條、外框或淡淡的底色，這是設計的一部分。Center Mono 只顯示數字。如果直播畫面出現棋盤格，表示貼到的是預覽頁的網址，請改用「${tool.copyButton}」按鈕。`,
    },
    {
      question: "為什麼計時器被裁掉，或太小？",
      answer: `還沒開啟「${studio.customResolution}」時，LIVE Studio 會用 800 x 600 開啟連結。開啟它，W 填 1080，H 填 1920。如果只有觀眾看到左右被裁，開啟「${studio.screenAdaptation}」，選擇「${studio.fitToScreen}」，不要選「${studio.fillScreen}」。`,
    },
    {
      question: "倒數歸零後會怎樣？",
      answer: `複製連結前，在「${tool.endBehaviorLabel}」選擇：「${tool.endHold}」「${tool.endHide}」「${tool.endMessage}」或「${tool.endLoop}」。想再跑一次同樣的倒數，在來源上點選「${studio.reload}」。`,
    },
    {
      question: "加入之後還能改時間嗎？",
      answer:
        "可以。在計時器頁面設定新的時間，複製新連結，在來源設定換掉原本的連結。每個連結都保存自己的時間和樣式。",
    },
    {
      question: "能倒數到準確的開播時間嗎？",
      answer: `可以。在計時器頁面選擇「${tool.modeUntil}」，設定日期和時間。重新載入來源後，剩餘時間還是正確的。`,
    },
  ],
  sourcesHeading: "官方說明頁面",
  sourcesIntro: "TikTok 或 OBS 更新後，選單名稱可能會改變。",
  relatedHeading: "其他計時器",
};
