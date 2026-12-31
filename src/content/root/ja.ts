import type { RootPageContent } from "@/content/root/types";

const jaRootPageContent = {
  metadata: {
    title: "動画・配信向けカウントダウンタイマーオーバーレイ作成ツール",
    description:
      "ブラウザで見やすいカウントダウンオーバーレイをすぐ作成。すぐにプレビューでき、動画編集・配信・チュートリアル向けに透過PNG連番やWebMを書き出せます。",
  },
  generatorHero: {
    eyebrow: "Time Overlay",
    heading:
      "長さを設定してフレームをプレビューし、タイマー素材を書き出しましょう。",
    intro: "最初の推奨設定: `30s`, `PNG sequence`, `bottom-right`.",
  },
  siteChrome: {
    siteName: "Time Overlay",
    siteDescription:
      "録画やライブ配信で見やすいカウントダウンを必要とするクリエイター向けのオーバーレイタイマーツールです。",
    header: {
      shellLabel: "パブリックシェル",
      toolLinkLabel: "ツール",
      faqLinkLabel: "FAQ",
    },
    footer: {
      systemRailLabel: "システムレール",
      publicStatusLabel: "公開ステータス",
      identityTitle: "アイデンティティ",
      jumpTitle: "ジャンプ",
      productTitle: "プロダクト",
      jumpLinks: [
        { anchorId: "tool", label: "ジェネレーター" },
        { anchorId: "faq", label: "FAQ" },
        { anchorId: "export-formats", label: "形式" },
      ],
      productDescription:
        "カウントダウンオーバーレイ、コンパクトなFAQ、書き出し形式のガイドを1ページにまとめたローカルファーストツールです。",
    },
  },
  generatorUi: {
    templateGallery: {
      title: "テンプレートライブラリ",
      description:
        "実績のあるレイアウトから始められます。長さと書き出し設定は維持されます。",
      browseLabel: "48件すべてを見る",
      searchPlaceholder: "テンプレートや用途を検索",
      categoryLabels: {
        all: "すべて",
        editing: "編集",
        streaming: "配信",
        social: "ソーシャル",
        events: "イベント",
        fitness: "フィットネス",
        cinematic: "シネマティック",
        minimal: "ミニマル",
      },
      selectedLabel: "選択中",
      editedLabel: "編集済み",
      resultTemplate: "{count}件のテンプレート",
      noResults: "この条件に一致するテンプレートはありません。",
      closeLabel: "テンプレートライブラリを閉じる",
    },
    themePresetPicker: {
      title: "テーマプリセット",
      description:
        "まずは見た目のプリセットを選び、必要なときだけコントロールを微調整してください。",
      presetLabels: {
        cyber: "Cyber",
        minimal: "Minimal",
        mono: "Mono",
        neon: "Neon",
        glow: "Glow",
        scanline: "Scanline",
        classic: "Classic",
        retro: "Retro 80s",
        glass: "Glass",
        neumorphic: "Neumorphic",
      },
    },
    controlPanel: {
      title: "コントロール",
      subtitle: "入力スタック",
      timerSetupTitle: "タイマー設定",
      durationLabel: "長さ（秒）",
      durationMinNotice: "最短の長さは{min}秒です。{min}秒に調整しました。",
      displayFormatLabel: "表示フォーマット",
      displayFormatOptions: {
        ss: "SS",
        "mm:ss": "MM:SS",
        "hh:mm:ss": "HH:MM:SS",
      },
      canvasTitle: "キャンバス",
      resolutionPresetLabel: "解像度プリセット",
      resolutionPresetOptions: {
        "landscape-720": "1280x720 / 16:9",
        "landscape-1080": "1920x1080 / 16:9",
        "landscape-2160": "3840x2160 / 16:9 (4K)",
        "portrait-720": "720x1280 / 9:16",
        "portrait-1080": "1080x1920 / 9:16",
        "portrait-2160": "2160x3840 / 9:16 (4K)",
        "square-1080": "1080x1080 / 1:1",
      },
      backgroundModeLabel: "背景モード",
      styleTitle: "スタイル",
      fontFamilyLabel: "フォントファミリー",
      fontFamilyOptions: {
        "geist-mono": "Geist Mono",
        "geist-sans": "Geist Sans",
      },
      anchorLabel: "アンカー",
      anchorOptions: {
        "top-left": "左上",
        "top-center": "上中央",
        "top-right": "右上",
        "center-left": "左中央",
        center: "中央",
        "center-right": "右中央",
        "bottom-left": "左下",
        "bottom-center": "下中央",
        "bottom-right": "右下",
      },
      transparentOptionLabel: "透明",
      solidOptionLabel: "単色",
    audioTitle: "Audio",
    audioVariantLabel: "Audio cues",
    audioVariantOptions: {
      none: "None",
      tick: "Tick every second",
      beep: "Final beep only",
      "tick-and-beep": "Tick + final beep",
    },
    audioNote: "Audio is embedded in WebM (with alpha) exports. PNG sequence is silent.",
  },
    previewPanel: {
      title: "プレビュー",
      subtitle: "ライブキャンバス",
      playButton: "プレビュー再生",
      pauseButton: "一時停止",
      resetButton: "リセット",
      safeAreaOnButton: "セーフエリア ON",
      safeAreaOffButton: "セーフエリア OFF",
      currentReadoutLabel: "現在の表示",
    },
    exportPanel: {
      title: "書き出し",
      subtitle: "デリバリーベイ",
      outputFormatTitle: "出力形式",
      pngSequenceLabel: "PNGシーケンス",
      pngSequenceDescription:
        "編集ソフト連携や透過素材の受け渡しで最も信頼性が高い形式です。",
      webmLabel: "WebM (with alpha)",
      webmDescription:
        "OBS と Streamlabs 向けの透過 VP8 動画です。背景を除いた状態でメディアソースとして追加できます。",
      vp9AlphaLabel: "WebM (VP9 + alpha)",
      vp9AlphaDescription:
        "OBS や動作確認済みの VP9 alpha ワークフロー向けの小容量な透過動画です。編集ソフトの読み込み対応は製品ごとに異なります。",
      hevcAlphaLabel: "MOV (HEVC + alpha)",
      hevcAlphaDescription: "Apple-friendly transparent video. Best on Safari and macOS.",
      fpsLabel: "FPS",
      fpsOptions: {
        24: "24 FPS",
        30: "30 FPS",
      },
      qualityLabel: "品質",
      launchNoteTitle: "リリースノート",
      launchNoteFallback:
        "MVPでは書き出しはローカルファーストのままです。現在のブラウザで形式が未対応の場合、UIがPNGシーケンスへ案内します。",
      exportButtonIdle: "アセットを書き出す",
      exportButtonBusy: "書き出し中...",
      exportStatusTitle: "書き出しステータス",
      exportStatusIdle:
        "待機中です。形式を選んでローカル書き出しを開始してください。",
      qualityOptions: {
        standard: "標準",
        high: "高品質",
      },
      advisoryMessages: {
        workerSupportError:
          "このブラウザではバックグラウンド worker を起動できないため、ローカル動画書き出しは無効です。最新のデスクトップブラウザで PNG シーケンスを利用してください。",
        webmUnavailableError:
          "WebM export is not available in this browser (Safari before 17 has limited support). PNG sequence is the recommended path here.",
        vp9AlphaUnavailableError: "WebM VP9 + alpha is not available in this browser. Try Chrome, Edge, or Firefox 130+ for transparent video export.",
        hevcAlphaUnavailableError: "MOV HEVC + alpha needs Safari 17.4+ on macOS. Use WebM VP9 + alpha on other platforms.",
        webmRealtimeWarning:
          "WebMはリアルタイムで録画されます。タブを切り替えたり画面をロックしたりすると録画が停止するため、ダウンロードが始まるまでこのタブを表示したままにしてください。",
        heavyExportWarning:
          "この書き出しはメモリと CPU に大きな負荷をかける可能性があります。ブラウザが重くなる場合は 720p、30 秒、または PNG シーケンスを検討してください。",
        pngSequenceInfo:
          "PNG シーケンスは、特に透過が重要なときに編集ソフトへ渡す最も信頼できるローカルファースト形式です。",
      vp9AlphaInfo:
        "WebM VP9 + alpha は、OBS や動作確認済みの VP9 alpha ワークフロー向けの小容量な透過形式です。",
      hevcAlphaInfo:
        "MOV HEVC + alpha は、対応する Mac の Final Cut Pro に適した直接書き出し形式です。",
      },
      png: {
        prepareTitle: "PNG シーケンスの準備",
        prepareIntro:
          "透明 PNG シーケンスを書き出します。フレームの保存先を選ぶ前に、下のプランを確認してください。",
        prepareSummaryTemplate:
          "{duration}秒 · {fps} fps · {frames} フレーム · {width}×{height}",
        estimateTemplate:
          "約 {size}、ZIP {parts} 個、書き出しに約 {time}。",
        estimateUnknown:
          "サイズと時間の推定値は書き出しの実行中に表示されます。",
        sampleProgress: "サイズと時間を見積もるためサンプルフレームを描画中…",
        longJobTitle: "長時間の書き出しです",
        longJobBody:
          "フレームは分割して順にディスクへ書き出されるため、シーケンス全体をメモリに保持しません。読み込む前に、各 ZIP パートを解凍して結合する必要があります。",
        saveFolderButton: "保存先を選んで開始",
        saveFolderHint:
          "ブラウザが一度だけ書き込み権限を求めます。その中にタスクフォルダーが作成され、完了したパートはディスクに残ります。",
        opfsButton: "ブラウザ内で生成し、パートをダウンロード",
        opfsHint:
          "一時ファイルは、ダウンロードして削除するまでブラウザが保持します。一時コピー、ダウンロード、解凍後のフレーム分の空き容量を確保してください。",
        continueButton: "このタブで続行",
        cancelPrepButton: "準備を中止",
        adviceDesktopSafari:
          "この大きさの書き出しは Safari では保存できません。完了する前に内蔵ストレージがいっぱいになります。これほど長いタイマーにはパソコンの Chrome または Edge をお使いください。",
        adviceMobile:
          "これほど長いタイマーにはパソコンをお使いください。スマートフォンやタブレットでは、書き出しが終わる前にストレージが足りなくなることがよくあります。",
        capabilityMissing:
          "このブラウザでは書き出しファイルを保存できません。このページの他のタブを閉じて再試行するか、パソコンの Chrome をお使いください。",
        longStorageMissing:
          "ブラウザがフレームを保存する場所を作れませんでした。ストレージの空きを増やすか、パソコンの Chrome を使って、もう一度お試しください。",
        runTitle: "PNG シーケンス書き出し",
        modeDirectory: "保存フォルダー",
        modeBrowserStorage: "ブラウザーに保存",
        modeMemory: "メモリーに保持",
        runFramesTemplate: "処理済みフレーム",
        runCommittedTemplate: "保存済みフレーム",
        runPartTemplate: "現在のパート · 保存済みパート",
        runBytesTemplate: "書き込み済み",
        stoppingButton: "停止中…",
        cancelButton: "書き出しを中止",
        cancelledMessage:
          "書き出しを停止しました。完了した ZIP パートは保持されます。最後に保存されたパートから再開できます。",
        resultTitle: "PNG 書き出し完了",
        directorySavedTemplate:
          "{folder} に {frames} フレームを ZIP {parts} 個（{size}）として保存しました。",
        opfsPartsTitle:
          "ZIP {parts} 個、{size}。一覧に表示されている間に各パートをダウンロードしてください。",
        partDownloadButton: "ダウンロード",
        partRangeTemplate: "フレーム {first}–{last} · {size}",
        mergeInstructionsTitle: "読み込み前の確認",
        mergeInstructionsBody:
          "すべてのパートを解凍し、frame-*.png を 1 つのフォルダーにまとめてから、選んだ fps で画像シーケンスとして読み込んでください。各パートを別々のカウントダウンとして読み込まないでください。最初の ZIP には、欠落フレームを確認する変換スクリプトが含まれています。",
        autoDownloadNote:
          "ブラウザのダウンロードが開始されました。完了するまでこのタブを閉じないでください。",
        openFolderHint: "ファイルマネージャーでフォルダーを開いてください。",
        cleanupButton: "一時ファイルを削除",
        recoveryTitle: "未完了の PNG 書き出しが見つかりました",
        recoveryBodyTemplate:
          "{total} フレーム中 {frames} フレームが {parts} 個のパートに分けて安全に保存されています。未完了のパートはやり直されます。",
        restoreButton: "書き出しを再開",
        authorizeButton: "許可して続行",
        selectFolderButton: "書き出し先フォルダーを選択",
        removeRecordButton: "復元記録を削除",
        fontRequired:
          "この書き出しはカスタムフォントを使用しています。再開するには同じフォントファイルを指定してください。",
        fontButton: "フォントファイルを選択",
        downloadFailed:
          "ダウンロードを開始できませんでした。完成したファイルは上に残っています。もう一度お試しください。",
        errorTitle: "PNG 書き出しの問題",
        errorMessages: {
          pngStorageUnavailable:
            "このブラウザは PNG 書き出しに必要なローカルストレージをブロックしました。デスクトップ版 Chrome の通常ウィンドウを使用してください。",
          pngDirectoryPermissionDenied:
            "選択したフォルダーへの書き込み権限が許可されませんでした。フォルダーを選び直して書き込みを許可してください。書き出しは開始されていません。",
          pngStorageFull:
            "この PNG パートを完了するための空き容量が足りません。容量を確保してから再開してください。保存済みのパートは保持されます。",
          pngWriteFailed:
            "PNG パートの保存に失敗しました。保存済みのパートは保持されます。フォルダーまたはストレージを確認して再開してください。",
          pngZipValidationFailed:
            "保存された ZIP パートが検証に失敗しました。そのパートはやり直されます。それ以前のパートは保持されます。",
          pngFrameTooLarge:
            "1 枚の PNG フレームがパートごとの上限を超えています。解像度を下げるか、より単純なスタイルを使用してください。",
          pngMemoryLimitExceeded:
            "この書き出しは大きすぎて、このブラウザでは完了できません。パソコンの Chrome を使い、「保存フォルダー」を選んでフレームを直接ディスクに書き出してください。",
          pngResumeVersionMismatch:
            "保存された書き出しは、設定が異なるか古いバージョンで作成されたため、続行できません。新しい書き出しを開始し、既存のパートはそのまま保管してください。",
          pngResumeFileMissing:
            "保存された ZIP パートが見つからないか変更されています。そのパートはやり直されます。タスクフォルダーを選び直して再開してください。",
          pngLocked:
            "この書き出しは別のタブで開かれています。そのタブを閉じて再試行してください。",
          pngCheckpointFailed:
            "このブラウザでは、あとで再開するための進行状況を保存できません。パソコンの Chrome を使うか、より短いタイマーを書き出してください。",
          pngFailedUnexpectedly:
            "PNG 書き出しが予期せず停止しました。保存済みのパートがあれば保持されます。再開するか、新しい書き出しを開始してください。",
        },
      },
      runtimeMessages: {
        exportReadyTemplate: "書き出し完了: {fileName}",
        preparingWebm: "ローカル WebM 書き出しを準備中",
        preparingPngSequence: "ローカル PNG シーケンス書き出しを準備中",
        preparingAlphaVideo: "Preparing transparent video export",
        exportWorkerUnavailable:
          "このブラウザセッションでは export worker を利用できません。",
        webmFailedUnexpectedly: "WebM 書き出しが予期せず失敗しました。",
        webmRecordingWarning:
          "このタブを開いたまま表示してください。タブの切り替えや画面ロックでWebMの録画が停止します。",
        webmBackgroundedError:
          "このタブが非表示になったため、WebMの録画が停止しました。タブを表示したまま再試行するか、バックグラウンドで高速に書き出せるPNGシーケンスに切り替えてください。",
        switchToPngSequenceButton: "PNGシーケンスに切り替え",
        alphaVideoFailedUnexpectedly: "Transparent video export failed unexpectedly.",
        pngSequenceFailedUnexpectedly:
          "PNG シーケンス書き出しが予期せず失敗しました。",
      },
    },
  },
  seoSection: {
    notesEyebrow: "ツールノート",
    heading:
      "1つのツールページに、実運用で必要な最小限のコンテキストだけを載せました。",
    description:
      "Time Overlay はローカルファーストのジェネレーターです。上部で長さ・スタイル・位置・形式を設定し、下部で透過を保つ方法と本番利用前の確認項目を確認できます。",
    exportFormatsTitle: "書き出し形式",
    exportFormatsPngText:
      "透過オーバーレイや編集しやすい素材が必要な場合、PNGシーケンスが最も安定したローカル書き出しです。",
    exportFormatsWebmText:
      "現在の環境で安定して対応している場合は、WebMをブラウザ標準の簡易ルートとして利用できます。",
    workflowEyebrow: "仕組み",
    workflowHeading: "オーバーレイタイマーの書き出し手順",
    workflowSteps: [
      {
        title: "カウントダウン時間とレイアウトを決める",
        body:
          "上のジェネレーターから始めます。全体の長さを決め、見やすい時計レイアウトを選び、ゲームプレイや商品映像、talking-head 動画の上でも読みやすい位置にオーバーレイを配置します。",
      },
      {
        title: "映像に合うタイマースタイルを選ぶ",
        body:
          "タイポグラフィ、コントラスト、サイズ、配置を調整して、タイマーが後付けではなく意図された要素に見えるようにします。強い overlay timer は、はっきりした数字、安定した余白、フレーム端からの十分な距離を使うことが多いです。",
      },
      {
        title: "編集環境に合う形式で書き出す",
        body:
          "最も安全な透過アセットの流れが必要なら PNG シーケンスを、より軽いローカル動画ファイルで十分なら WebM を選んでください。",
      },
    ],
    usageEyebrow: "使い方",
    usageHeading: "Time Overlay の使い方",
    usageNotes: [
      "ジェネレーターを開き、タイマーの長さを設定し、何かを書き出す前にカウントダウンを確認します。",
      "CapCut、Premiere Pro、Final Cut Pro、DaVinci Resolve など、画像アセットを好むワークフローでは PNG シーケンスを使います。",
      "モックアップ、ラフカット、軽い SNS 編集では、ブラウザから素早く書き出せる WebM を使います。",
      "モバイルでも読みやすいように、タイマーは短く、コントラストを高く保ち、字幕や顔のフレーミングから離して配置します。",
    ],
    usageCta: {
      beforeFirstLink: "",
      firstLinkLabel: "ライブジェネレーター",
      betweenLinks: "から始めて、下の ",
      secondLinkLabel: "書き出しガイド",
      afterSecondLink:
        "を使いながら、透過フレームとブラウザ動画出力のどちらが適切か判断してください。",
    },
    aboutEyebrow: "概要",
    aboutHeading: "Time Overlay について",
    aboutPoints: [
      "Time Overlay は、映像を遠隔レンダーサービスにアップロードせずにカウントダウン素材を作りたいクリエイター向けのローカルファーストなオーバーレイタイマージェネレーターです。",
      "操作、書き出しの判断材料、トラブル対処を一か所にまとめ、素材を作るだけでなく別のアプリへ正しく渡せるようにしています。",
      "ガイドでは公式文書で確認できる対応と実務上の推奨を分け、参照元と最終確認日を明記しています。互換性が変わったときも再確認できます。",
    ],
    aboutCta: {
      beforeLink: "実務上の疑問を先に確認したい場合は、",
      linkLabel: "オーバーレイタイマー FAQ",
      afterLink: "へ進んでください。",
    },
    faqTitle: "FAQ",
    faqSubtitle: "オーバーレイタイマーの要点",
    faqItems: [
      {
        question: "動画にオーバーレイタイマーを追加するには？",
        answer:
          "上の生成ツールで長さとスタイルを設定し、書き出します。最も確実な透過オーバーレイタイマーが必要ならPNGシーケンス、単一の透過動画ファイルが必要ならWebMを選び、CapCut、Premiere Pro、Final Cut Pro、DaVinci Resolve、OBS などで映像の上のレイヤーに重ねてください。",
      },
      {
        question: "OBS や Twitch 向けの透過オーバーレイタイマーは作れますか？",
        answer:
          "はい。WebM（透過）で書き出し、OBS または Streamlabs にメディアソースとして追加します。背景はすでに除かれているため、クロマキーは不要です。Twitch Studio は 2024 年 5 月 30 日をもってサポートが終了しています。",
      },
      {
        question:
          "オーバーレイタイマーとカウントダウンオーバーレイの違いは何ですか？",
        answer:
          "通常は同じものを指します。設定した長さからゼロまで動画の上でカウントダウンするオーバーレイタイマーです。このツールはカウントダウン式のオーバーレイタイマーを作成するので、合計秒数を設定し、MM:SS などの表示形式を選んで、編集ソフト向けに書き出してください。",
      },
      {
        question: "透過付きのオーバーレイタイマーを書き出せますか？",
        answer:
          "はい。最も安全なローカルファーストの手段はPNGシーケンスです。圧縮動画ワークフローよりも、画像ベースの透過素材のほうが編集ソフトで安定して扱えるためです。ブラウザが対応していればWebMも使えますが、透過が重要な場合はPNGシーケンスがより確実です。",
      },
      {
        question: "最初に選ぶべき書き出し形式はどれですか？",
        answer:
          "実写への合成など、編集ソフトへの受け渡しを重視するならまずPNGシーケンスがおすすめです。より軽いローカル動画出力が必要で、ブラウザ対応が十分ならWebMを選んでください。",
      },
      {
        question: "このツールはサーバー側でレンダリングしますか？",
        answer:
          "いいえ。中心となる体験はローカルファーストです。プレビューと書き出しはユーザー端末で実行されるため、リモートレンダーキューを待たずに実際の制作ツールとして動作します。",
      },
      {
        question: "動画で最も読みやすいタイマースタイルは？",
        answer:
          "一般的には、コントラストの高いシンプルな数字が最も読みやすいです。等幅数字、控えめなグロー、丁寧なコーナー配置は、装飾的なスキンよりも複雑な映像上で判読性を保ちやすくなります。",
      },
      {
        question:
          "TikTok や YouTube、CapCut・Premiere のような編集ワークフローでも使えますか？",
        answer:
          "はい。ただし受け渡し経路は用途で変わります。ショート動画や編集ワークフローでは透過または画像シーケンスが有利なことが多く、軽量素材だけが必要な場合はローカルWebM出力が実用的です。",
      },
    ],
  },
} satisfies RootPageContent;

export default jaRootPageContent;
