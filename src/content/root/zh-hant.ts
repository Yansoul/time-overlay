import type { RootPageContent } from "@/content/root/types";

const zhHantRootPageContent = {
  metadata: {
    title: "影片與直播用倒數計時疊加工具",
    description:
      "在瀏覽器中建立乾淨清楚的倒數計時疊加效果，可即時預覽，並匯出透明 PNG 序列或 WebM，適合影片剪輯、直播與教學內容。",
  },
  generatorHero: {
    eyebrow: "Time Overlay",
    heading: "設定時長、預覽畫面，然後匯出你的計時器素材。",
    intro: "建議第一次先試：`30s`、`PNG sequence`、`center`。",
  },
  siteChrome: {
    siteName: "Time Overlay",
    siteDescription:
      "提供給創作者的 overlay timer 工具，適合需要在錄影與直播中使用清楚、易讀倒數計時的人。",
    header: {
      shellLabel: "公開介面",
      toolLinkLabel: "工具",
      faqLinkLabel: "FAQ",
    },
    footer: {
      systemRailLabel: "系統軌道",
      publicStatusLabel: "公開狀態",
      identityTitle: "識別",
      jumpTitle: "快速前往",
      productTitle: "產品",
      jumpLinks: [
        { anchorId: "tool", label: "產生器" },
        { anchorId: "faq", label: "FAQ" },
        { anchorId: "export-formats", label: "格式" },
      ],
      productDescription:
        "一個 local-first 的單頁工具，整合倒數 overlay、精簡 FAQ 與匯出格式說明。",
    },
  },
  generatorUi: {
    templateGallery: {
      title: "範本庫",
      description: "從成熟版型開始，切換範本時保留時長與匯出選項。",
      browseLabel: "瀏覽全部 48 款",
      searchPlaceholder: "搜尋範本或使用情境",
      categoryLabels: {
        all: "全部",
        editing: "剪輯",
        streaming: "直播",
        social: "社群",
        events: "活動",
        fitness: "健身",
        cinematic: "電影感",
        minimal: "極簡",
      },
      selectedLabel: "已選取",
      editedLabel: "已修改",
      resultTemplate: "{count} 款範本",
      noResults: "沒有符合目前篩選條件的範本。",
      closeLabel: "關閉範本庫",
    },
    themePresetPicker: {
      title: "主題預設",
      description: "先選一個起始風格，只有在需要時再微調控制項。",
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
      title: "控制項",
      subtitle: "輸入堆疊",
      timerSetupTitle: "計時器設定",
      durationLabel: "時長（秒）",
      durationMinNotice: "時長最短為 {min} 秒，已調整為 {min} 秒。",
      displayFormatLabel: "顯示格式",
      displayFormatOptions: {
        ss: "SS",
        "mm:ss": "MM:SS",
        "hh:mm:ss": "HH:MM:SS",
      },
      canvasTitle: "畫布",
      resolutionPresetLabel: "解析度預設",
      resolutionPresetOptions: {
        "landscape-720": "1280x720 / 16:9",
        "landscape-1080": "1920x1080 / 16:9",
        "landscape-2160": "3840x2160 / 16:9 (4K)",
        "portrait-720": "720x1280 / 9:16",
        "portrait-1080": "1080x1920 / 9:16",
        "portrait-2160": "2160x3840 / 9:16 (4K)",
        "square-1080": "1080x1080 / 1:1",
      },
      backgroundModeLabel: "背景模式",
      styleTitle: "樣式",
      fontFamilyLabel: "字型家族",
      fontFamilyOptions: {
        "geist-mono": "Geist Mono",
        "geist-sans": "Geist Sans",
      },
      anchorLabel: "錨點",
      anchorOptions: {
        "top-left": "左上",
        "top-center": "上方置中",
        "top-right": "右上",
        "center-left": "左側置中",
        center: "正中央",
        "center-right": "右側置中",
        "bottom-left": "左下",
        "bottom-center": "下方置中",
        "bottom-right": "右下",
      },
      transparentOptionLabel: "透明",
      solidOptionLabel: "實色",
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
      title: "預覽",
      subtitle: "即時畫布",
      playButton: "播放預覽",
      pauseButton: "暫停",
      resetButton: "重設",
      safeAreaOnButton: "安全區域已開啟",
      safeAreaOffButton: "安全區域已關閉",
      currentReadoutLabel: "目前顯示",
    },
    exportPanel: {
      title: "匯出",
      subtitle: "輸出區",
      outputFormatTitle: "輸出格式",
      pngSequenceLabel: "PNG Sequence",
      pngSequenceDescription: "對剪輯軟體與透明素材交接最穩定。",
      webmLabel: "WebM (with alpha)",
      webmDescription:
        "適用於 OBS 和 Streamlabs 的透明 VP8 影片，可直接加入為已移除背景的媒體來源。",
      vp9AlphaLabel: "WebM (VP9 + alpha)",
      vp9AlphaDescription:
        "適用於 OBS 與已驗證 VP9 alpha 流程的小容量透明影片；不同剪輯軟體的匯入支援並不一致。",
      hevcAlphaLabel: "MOV (HEVC + alpha)",
      hevcAlphaDescription: "Apple-friendly transparent video. Best on Safari and macOS.",
      fpsLabel: "FPS",
      fpsOptions: {
        24: "24 FPS",
        30: "30 FPS",
      },
      qualityLabel: "品質",
      launchNoteTitle: "提示",
      launchNoteFallback:
        "在 MVP 階段，匯出仍維持 local-first。如果目前瀏覽器不支援某個格式，介面會引導你改用 PNG Sequence。",
      exportButtonIdle: "匯出素材",
      exportButtonBusy: "匯出中…",
      exportStatusTitle: "匯出狀態",
      exportStatusIdle: "待命中。請選擇格式並開始本機匯出。",
      qualityOptions: {
        standard: "標準",
        high: "高",
      },
      advisoryMessages: {
        workerSupportError:
          "此瀏覽器無法啟動背景 worker，因此本機影片匯出已停用。請改用現代桌面瀏覽器搭配 PNG Sequence。",
        webmUnavailableError:
          "WebM export is not available in this browser (Safari before 17 has limited support). PNG sequence is the recommended path here.",
        vp9AlphaUnavailableError: "WebM VP9 + alpha is not available in this browser. Try Chrome, Edge, or Firefox 130+ for transparent video export.",
        hevcAlphaUnavailableError: "MOV HEVC + alpha needs Safari 17.4+ on macOS. Use WebM VP9 + alpha on other platforms.",
        webmRealtimeWarning:
          "WebM 採用即時錄製。下載開始前請保持此分頁可見，切換分頁或鎖定螢幕會中斷錄製。",
        heavyExportWarning:
          "這次匯出可能會吃掉較多記憶體與 CPU。如果瀏覽器開始吃力，請考慮 720p、30 秒或 PNG Sequence。",
        pngSequenceInfo:
          "PNG Sequence 是給剪輯軟體最可靠的 local-first 交接方式，特別是在透明度很重要時。",
      vp9AlphaInfo:
        "WebM VP9 + alpha 適合 OBS 與已驗證的 VP9 alpha 流程，能以較小檔案保留透明效果。",
      hevcAlphaInfo:
        "MOV HEVC + alpha 是相容 Mac 上 Final Cut Pro 建議的直接匯出格式。",
      },
      png: {
        prepareTitle: "準備 PNG 序列",
        prepareIntro:
          "你正在匯出透明 PNG 序列。選擇影格儲存位置前，請先確認下方的方案。",
        prepareSummaryTemplate:
          "{duration} 秒 · {fps} fps · {frames} 個影格 · {width}×{height}",
        estimateTemplate:
          "約 {size}，{parts} 個 ZIP 分段，匯出大約需要 {time}。",
        estimateUnknown:
          "大小與時間的估算會在匯出過程中顯示。",
        sampleProgress: "正在算繪樣本影格以估算大小與時間…",
        longJobTitle: "這是一次長時間匯出",
        longJobBody:
          "影格會分段依序寫入磁碟，因此整段序列不會一直留在記憶體中。匯入前必須解壓縮並合併所有 ZIP 分段。",
        saveFolderButton: "選擇儲存資料夾並開始",
        saveFolderHint:
          "瀏覽器會要求一次寫入權限。工作資料夾會在其中建立，已完成的分段會保留在磁碟上。",
        opfsButton: "在瀏覽器內產生，下載分段",
        opfsHint:
          "瀏覽器會保留暫存檔案，直到你下載並清理它們。請為暫存副本、下載檔案與解壓縮後的影格預留空間。",
        continueButton: "在此分頁繼續",
        cancelPrepButton: "取消準備",
        adviceDesktopSafari:
          "Safari 無法儲存這麼大的匯出——它的內建儲存空間會在匯出完成前被占滿。這麼長的計時器，請在電腦上使用 Chrome 或 Edge。",
        adviceMobile:
          "這麼長的計時器請用電腦匯出。手機與平板的儲存空間常常撐不到匯出完成。",
        capabilityMissing:
          "此瀏覽器無法儲存匯出檔案。請關閉此頁面的其他分頁後重試，或在電腦上使用 Chrome。",
        longStorageMissing:
          "你的瀏覽器無法建立儲存影格的位置。請釋放儲存空間，或在電腦上使用 Chrome 後重試。",
        runTitle: "PNG 序列匯出",
        modeDirectory: "儲存資料夾",
        modeBrowserStorage: "儲存在瀏覽器中",
        modeMemory: "儲存在記憶體中",
        runFramesTemplate: "已處理影格數",
        runCommittedTemplate: "已安全儲存影格數",
        runPartTemplate: "目前分段 · 已儲存分段",
        runBytesTemplate: "已寫入",
        stoppingButton: "正在停止…",
        cancelButton: "取消匯出",
        cancelledMessage:
          "匯出已停止。已完成的 ZIP 分段會保留，可從上次儲存的分段繼續。",
        resultTitle: "PNG 匯出完成",
        directorySavedTemplate:
          "已將 {frames} 個影格存成 {parts} 個 ZIP 分段，位於 {folder}（{size}）。",
        opfsPartsTitle:
          "{parts} 個 ZIP 分段，{size}。請在分段仍列於此處時，一次下載一個。",
        partDownloadButton: "下載",
        partRangeTemplate: "影格 {first}–{last} · {size}",
        mergeInstructionsTitle: "匯入前須知",
        mergeInstructionsBody:
          "解壓縮所有分段，把所有 frame-*.png 檔案放到同一個資料夾，再以所選 fps 將整個資料夾匯入為影像序列。請勿將每個分段當成各自的倒數計時匯入。第一個 ZIP 內含用於檢查缺漏影格的轉換腳本。",
        autoDownloadNote:
          "瀏覽器已開始下載。請保持此分頁開啟直到下載完成。",
        openFolderHint: "請在檔案總管中開啟該資料夾。",
        cleanupButton: "刪除暫存檔案",
        recoveryTitle: "發現未完成的 PNG 匯出",
        recoveryBodyTemplate:
          "{total} 個影格中有 {frames} 個已安全儲存於 {parts} 個分段。未完成的分段將會重做。",
        restoreButton: "繼續匯出",
        authorizeButton: "授權並繼續",
        selectFolderButton: "選擇匯出資料夾",
        removeRecordButton: "移除復原記錄",
        fontRequired:
          "此匯出使用了自訂字型。繼續時需提供相同的字型檔案。",
        fontButton: "選擇字型檔案",
        downloadFailed:
          "下載無法開始。完成的檔案仍在上方可用，請再試一次。",
        errorTitle: "PNG 匯出發生問題",
        errorMessages: {
          pngStorageUnavailable:
            "此瀏覽器封鎖了 PNG 匯出所需的本機儲存空間。請使用桌面版 Chrome 的一般視窗。",
          pngDirectoryPermissionDenied:
            "未取得所選資料夾的寫入權限。請重新選擇資料夾並允許寫入；匯出尚未開始。",
          pngStorageFull:
            "可用空間不足以完成此 PNG 分段。請釋放一些空間後繼續；已儲存的分段會保留。",
          pngWriteFailed:
            "儲存 PNG 分段失敗。已儲存的分段會保留；請檢查資料夾或儲存空間後繼續。",
          pngZipValidationFailed:
            "已儲存的 ZIP 分段未通過驗證。該分段會重做，較早的分段會保留。",
          pngFrameTooLarge:
            "單一 PNG 影格超過每個分段的上限。請降低解析度或改用更簡單的樣式。",
          pngMemoryLimitExceeded:
            "此匯出太大，此瀏覽器無法完成。請在電腦上使用 Chrome，並選擇「儲存資料夾」，讓影格直接寫入磁碟。",
          pngResumeVersionMismatch:
            "已儲存的匯出使用了不同的設定或舊版本，無法繼續。請開始新的匯出，現有分段會保留。",
          pngResumeFileMissing:
            "某個已儲存的 ZIP 分段遺失或已變更。該分段將會重做；請重新選擇工作資料夾後繼續。",
          pngLocked:
            "此匯出已在另一個分頁中開啟。請關閉其他分頁後重試。",
          pngCheckpointFailed:
            "此瀏覽器無法儲存進度供稍後繼續。請在電腦上使用 Chrome，或匯出更短的計時器。",
          pngFailedUnexpectedly:
            "PNG 匯出意外停止。已儲存的分段（如有）會保留；請繼續或開始新的匯出。",
        },
      },
      runtimeMessages: {
        exportReadyTemplate: "匯出完成：{fileName}",
        preparingWebm: "正在準備本機 WebM 匯出",
        preparingPngSequence: "正在準備本機 PNG Sequence 匯出",
        preparingAlphaVideo: "Preparing transparent video export",
        exportWorkerUnavailable: "此瀏覽器工作階段無法使用匯出 worker。",
        webmFailedUnexpectedly: "WebM 匯出發生未預期錯誤。",
        webmRecordingWarning:
          "請保持此分頁開啟並可見。切換分頁或鎖定螢幕會中斷 WebM 錄製。",
        webmBackgroundedError:
          "因為此分頁切換到背景，WebM 錄製已中斷。保持此分頁可見即可重試，或切換到 PNG Sequence 以支援背景更快匯出。",
        switchToPngSequenceButton: "切換到 PNG Sequence",
        alphaVideoFailedUnexpectedly: "Transparent video export failed unexpectedly.",
        pngSequenceFailedUnexpectedly: "PNG Sequence 匯出發生未預期錯誤。",
      },
    },
  },
  seoSection: {
    notesEyebrow: "工具說明",
    heading: "一個工具頁面，加上真正用得上的最少必要說明。",
    description:
      "Time Overlay 是本機優先的倒數計時產生器。你可以在上方設定時長、樣式、位置與格式，再從下方了解如何保留透明效果，以及正式製作前該驗證哪些項目。",
    exportFormatsTitle: "匯出格式",
    exportFormatsPngText:
      "如果你需要透明 overlay 或方便剪輯的素材，PNG Sequence 是最可靠的本機匯出方式。",
    exportFormatsWebmText:
      "如果目前環境支援穩定，WebM 可作為瀏覽器原生、較方便的輸出選項。",
    workflowEyebrow: "運作方式",
    workflowHeading: "Overlay timer 匯出怎麼做",
    workflowSteps: [
      {
        title: "設定倒數長度與版面",
        body:
          "先從上方產生器開始。決定總時長、挑選乾淨的時鐘版面，並把 overlay 放在不論是遊戲畫面、產品影片還是 talking-head 影片上都能清楚閱讀的位置。",
      },
      {
        title: "選擇適合素材的計時器樣式",
        body:
          "調整字體、對比、大小與位置，讓倒數看起來像是刻意設計的一部分，而不是事後硬貼上去的元素。好的 overlay timer 通常會使用清楚的數字、穩定的節奏與足夠的邊界留白。",
      },
      {
        title: "匯出適合你剪輯流程的格式",
        body:
          "當你需要最穩定的透明素材流程時，使用 PNG Sequence；如果較輕量的本機影片檔就夠用，則可以選擇 WebM。",
      },
    ],
    usageEyebrow: "使用方式",
    usageHeading: "如何使用 Time Overlay",
    usageNotes: [
      "打開產生器，先設定計時長度，再決定是否要匯出。",
      "如果你要在 CapCut、Premiere Pro、Final Cut Pro、DaVinci Resolve 或其他偏好圖片素材的流程中使用透明 overlay，請選 PNG Sequence。",
      "如果你只想快速在瀏覽器中匯出做 mockup、rough cut 或較輕量的社群剪輯，使用 WebM 即可。",
      "請保持計時器短、對比高，並避開字幕與人臉區域，這樣在手機上也會比較好讀。",
    ],
    usageCta: {
      beforeFirstLink: "先從",
      firstLinkLabel: "即時產生器",
      betweenLinks: "開始，再搭配下方的",
      secondLinkLabel: "匯出指南",
      afterSecondLink: "判斷你需要的是透明影格還是瀏覽器影片輸出。",
    },
    aboutEyebrow: "關於",
    aboutHeading: "關於 Time Overlay",
    aboutPoints: [
      "Time Overlay 是為了那些想製作倒數圖形、但不想把影片上傳到遠端渲染服務的創作者而打造的 local-first overlay timer 產生器。",
      "產生器把操作、匯出建議與問題排查放在一起，讓你不只完成素材，也能正確交給其他應用程式。",
      "指南會區分官方文件支援與實務建議，列出查核來源與最後檢視日期，方便日後重新確認相容性。",
    ],
    aboutCta: {
      beforeLink: "如果你想先處理實務上的疑問，請直接查看",
      linkLabel: "overlay timer FAQ",
      afterLink: "。",
    },
    faqTitle: "FAQ",
    faqSubtitle: "Overlay timer 重點整理",
    faqItems: [
      {
        question: "我可以匯出帶透明背景的 overlay timer 嗎？",
        answer:
          "可以。最穩妥的 local-first 路徑是 PNG Sequence，因為剪輯軟體通常比起壓縮影片更能穩定處理帶透明度的圖片素材。若瀏覽器支援也可以用 WebM，但在透明度很重要的情境下，PNG Sequence 仍然更保險。",
      },
      {
        question: "我應該先選哪個匯出格式？",
        answer:
          "如果你最在意的是穩定交接到剪輯軟體，尤其是要疊在真實影片上做 compositing，先從 PNG Sequence 開始。若你需要較輕量的本機影片檔，而且瀏覽器支援良好，就可以選 WebM。",
      },
      {
        question: "這個工具是伺服器端渲染嗎？",
        answer:
          "不是。核心體驗是 local-first。預覽與匯出都在使用者裝置上完成，因此首頁表現得像一個真正的工具，而不是依賴遠端渲染佇列。",
      },
      {
        question: "哪種計時器樣式在影片裡最易讀？",
        answer:
          "通常是高對比、簡單俐落的數字最容易讀。等寬數字、節制的發光效果與謹慎的角落位置，往往比裝飾性較強的樣式更適合複雜畫面。",
      },
      {
        question: "這可以用在 TikTok、YouTube，以及像 CapCut 或 Premiere 這類剪輯器嗎？",
        answer:
          "可以，但交接路徑會不同。短影音與剪輯流程通常更適合透明素材或圖片序列；如果你只需要一個輕量檔案，本機 WebM 匯出也很實用。",
      },
    ],
  },
} satisfies RootPageContent;

export default zhHantRootPageContent;
