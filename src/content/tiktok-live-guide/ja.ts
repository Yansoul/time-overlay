import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.ja;
const tool = streamToolUiLabels.ja;

export const jaTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "TikTok LIVEにカウントダウンタイマーを表示する方法（LIVE Studio）",
  description:
    "TikTok LIVEに背景が透明なカウントダウンタイマーを表示する方法。縦型9:16のURLをコピーし、LIVE Studioに追加して、サイズを1080 x 1920にします。",
  eyebrow: "TikTok LIVE ガイド",
  h1: "TikTok LIVEにカウントダウンタイマーを表示する方法",
  intro: `縦型9:16のタイマーを選び、時間を決めてURLをコピーします。TikTok LIVE Studioで「${studio.addSource}」をクリックし、「${studio.link}」を選んで貼り付けます。「${studio.customResolution}」をオンにして、Wに1080、Hに1920を入力してください。`,
  ctaLabel: "TikTok LIVE用タイマーを作る",
  ctaNote: "無料、透かしなし。1080 x 1920、透明な背景で開きます。",
  reviewedLabel: "LIVE Studio 1.41.2でボタン名を確認した日：",
  cardLabel: "TikTok LIVEにカウントダウンタイマーを表示する方法",
  imageAlt:
    "1080 x 1920に設定したTime Overlayのタイマー。プレビューに05:00のカウントダウンが表示され、URLをコピーできる画面",
  imageCaption: `上のボタンでこのページが開きます。時間を決めて「${tool.copyButton}」をクリックしてください。`,
  studioHeading: "TikTok LIVE Studioにカウントダウンを追加する",
  studioIntro: "配信を始めるには、TikTokアカウントにLIVEの利用権限が必要です。",
  studioAccessLinkLabel: "LIVEの利用権限を申請する",
  studioSteps: [
    {
      title: "縦型タイマーのURLをコピーする",
      body: `タイマーのページで「${tool.resolutionLabel}」が1080x1920になっていることを確認します。用意された時間を選ぶか、分と秒を入力します。「${tool.endBehaviorLabel}」で終了時の表示を選び、「${tool.copyButton}」をクリックします。`,
    },
    {
      title: "縦向きのシーンを開く",
      body: `LIVE Studioのシーン欄で「${studio.portrait}」に切り替えます。使うシーンを選ぶか、「${studio.addScene}」をクリックして新しく作ります。`,
    },
    {
      title: "タイマーをリンクとして追加する",
      body: `シーンの下にある「${studio.addSource}」をクリックし、「${studio.link}」を選びます。「${studio.link}」の欄にタイマーのURLを貼り付けます。`,
    },
    {
      title: "サイズを1080 x 1920にする",
      body: `「${studio.customResolution}」をオンにします。Wに1080、Hに1920を入力します。「${studio.preview}」をクリックしてタイマーを確認し、ソースをシーンに追加します。`,
    },
    {
      title: "位置を決めて、スマホでの見え方を確認する",
      body: `タイマーをカメラやゲーム画面の上の好きな場所にドラッグします。「${studio.mobileView}」を開き、コメントやギフトが数字に重ならないか確認します。`,
    },
    {
      title: "準備ができたらカウントダウンを始める",
      body: `カウントダウンはURLが読み込まれるとすぐに始まります。最初からやり直すには、タイマーのソースを選んで「${studio.reload}」をクリックします。別のシーンを表示している間も進めたいときは、ソースの設定で「${studio.keepActive}」をオンにします。`,
    },
  ],
  choiceHeading: "LIVE StudioのカウントダウンとTime Overlay、どちらを使う？",
  choiceItems: [
    {
      title: `LIVE Studioの「${studio.countdown}」ソース`,
      body: `LIVE Studioには専用の「${studio.countdown}」ソースがあります。LIVE Studioの中だけで使うなら、これで十分です。視聴者がギフトで時間を延ばせるようにしたいときも、こちらを使います。「${studio.countdownMode}」を「${studio.extendable}」に設定してください。`,
    },
    {
      title: "Time Overlay",
      body: "好みのタイマースタイルがあるとき、1080 x 1920の透明なレイアウトがほしいとき、同じURLをOBSでも使いたいときはTime Overlayがおすすめです。0になったあとに00:00で止める、隠す、メッセージを出す、もう一度始める、のどれにするかも選べます。Time Overlayは時計どおりに進むため、ギフトで時間が延びることはありません。",
    },
  ],
  obsHeading: "OBSでカウントダウンを追加する",
  obsIntro: "OBS StudioからTikTokに配信している場合は、この方法を使います。",
  obsSteps: [
    {
      title: "キャンバスを縦向きにする",
      body: `OBSで「${obs.settings}」>「${obs.video}」を開きます。「${obs.baseResolution}」と「${obs.outputResolution}」を1080x1920にします。`,
    },
    {
      title: "ブラウザソースを追加する",
      body: `「${obs.sources}」で + をクリックし、「${obs.browser}」を選びます。タイマーのURLを貼り付け、「${obs.width}」を1080、「${obs.height}」を1920にします。シーンを開くたびに最初から数えたいときは、「${obs.refreshOnActive}」をオンにします。`,
    },
    {
      title: "OBSをTikTokにつなぐ",
      body: `TikTokアカウントにサーバーURLとストリームキーが表示される場合は、OBSで「${obs.settings}」>「${obs.stream}」を開き、「${obs.custom}」を選んで両方を貼り付けます。ストリームキーは他の人に見せないでください。`,
    },
  ],
  phoneHeading: "スマホで配信する場合",
  phoneParagraphs: [
    `TikTokのヘルプでは、「${studio.link}」ソースはパソコンで動くLIVE Studioの機能として説明されています。撮影にはスマホを使えます。LIVE Studioで「${studio.addSource}」をクリックし、「${studio.phoneCamera}」を選びます。スマホでTikTokを開き、${studio.sharePath} と進んでQRコードを読み取ります。そのあと、タイマーを「${studio.link}」ソースとして一番上に追加します。`,
    `スマホアプリだけで配信する場合は、別のスマホ、タブレット、ノートパソコンでタイマーのURLを開き、その画面をカメラに映します。URLをコピーする前に「${tool.backgroundLabel}」を「${tool.solidLabel}」にしておくと、カメラ越しでも数字が読みやすくなります。`,
  ],
  faqHeading: "よくある質問",
  faqItems: [
    {
      question: "LIVE Studioにカウントダウンが表示されないのはなぜですか？",
      answer: `まずブラウザでURLを開いてください。そこでタイマーが表示されるなら、LIVE Studioでソースを選んで「${studio.reload}」をクリックします。URLをすべて貼り付けたか、ソース一覧でタイマーがカメラやゲームより上にあるかも確認してください。`,
    },
    {
      question: "タイマーの背景が透明にならないのはなぜですか？",
      answer: `「${tool.backgroundLabel}」を「${tool.transparentLabel}」にしてURLをもう一度コピーし、古いURLと入れ替えてください。背景の設定はURLに保存されます。スタイルによっては、デザインとして線や枠、薄い色が入っています。Center Monoは数字だけを表示します。配信に市松模様が見える場合は、プレビュー画面のアドレスを貼り付けています。「${tool.copyButton}」ボタンを使ってください。`,
    },
    {
      question: "タイマーが切れる、または小さすぎるのはなぜですか？",
      answer: `「${studio.customResolution}」をオンにするまで、LIVE StudioはURLを800 x 600で開きます。オンにして、Wに1080、Hに1920を入力してください。視聴者側でだけ左右が切れる場合は、「${studio.screenAdaptation}」を開き、「${studio.fillScreen}」ではなく「${studio.fitToScreen}」を選びます。`,
    },
    {
      question: "カウントダウンが0になるとどうなりますか？",
      answer: `URLをコピーする前に「${tool.endBehaviorLabel}」で選びます。選べるのは「${tool.endHold}」「${tool.endHide}」「${tool.endMessage}」「${tool.endLoop}」です。同じカウントダウンをもう一度使うには、ソースの「${studio.reload}」をクリックします。`,
    },
    {
      question: "タイマーを追加したあとで時間を変えられますか？",
      answer:
        "はい。タイマーのページで新しい時間を設定し、新しいURLをコピーして、ソースの設定で古いURLと入れ替えてください。時間とスタイルはURLごとに保存されます。",
    },
    {
      question: "決まった時刻に向けてカウントダウンできますか？",
      answer: `はい。タイマーのページで「${tool.modeUntil}」を選び、日付と時刻を設定します。ソースを再読み込みしても、残り時間は正しく表示されます。`,
    },
  ],
  sourcesHeading: "公式ヘルプ",
  sourcesIntro: "TikTokやOBSの更新で、メニュー名が変わることがあります。",
  relatedHeading: "ほかのタイマー",
};
