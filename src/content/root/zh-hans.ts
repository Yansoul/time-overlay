import type { RootPageContent } from "@/content/root/types";

const zhHansRootPageContent = {
  metadata: {
    title: "透明倒计时叠加生成器 - 免费导出 PNG/WebM | Time Overlay",
    description:
      "Time Overlay 是免费的倒计时叠加生成器。在浏览器里预览透明计时器，并导出 PNG 序列或带 alpha 的 WebM，用于剪辑和直播。",
  },
  generatorHero: {
    eyebrow: "Time Overlay",
    heading: "制作透明倒计时叠加，实时预览，然后导出到你的视频项目。",
    intro: "第一次建议使用：`30s`、`PNG sequence`、`bottom-right`。",
  },
  siteChrome: {
    siteName: "Time Overlay",
    siteDescription:
      "Time Overlay 是面向创作者的免费倒计时叠加工具，适合在录屏、剪辑和直播中制作清晰易读的计时器素材。",
    header: {
      shellLabel: "公开界面",
      toolLinkLabel: "工具",
      faqLinkLabel: "FAQ",
      languagePickerLabel: "语言",
      primaryNavAriaLabel: "主导航",
    },
    footer: {
      systemRailLabel: "系统栏",
      publicStatusLabel: "公开状态",
      identityTitle: "身份",
      jumpTitle: "跳转",
      productTitle: "产品",
      navAriaLabel: "页脚导航",
      jumpLinks: [
        { anchorId: "tool", label: "生成器" },
        { anchorId: "faq", label: "FAQ" },
        { anchorId: "export-formats", label: "格式" },
      ],
      productDescription:
        "一个本地优先的 Time Overlay 页面，包含倒计时素材生成器、精简 FAQ 和透明导出格式说明。",
    },
  },
  generatorUi: {
    templateGallery: {
      title: "模板库",
      description: "从成熟版式开始，切换模板时保留时长和导出选项。",
      browseLabel: "浏览全部 48 款",
      searchPlaceholder: "搜索模板或使用场景",
      categoryLabels: {
        all: "全部",
        editing: "剪辑",
        streaming: "直播",
        social: "社交",
        events: "活动",
        fitness: "健身",
        cinematic: "电影感",
        minimal: "极简",
      },
      selectedLabel: "已选择",
      editedLabel: "已修改",
      resultTemplate: "{count} 款模板",
      noResults: "没有符合当前筛选条件的模板。",
      closeLabel: "关闭模板库",
    },
    themePresetPicker: {
      title: "主题预设",
      description: "先选一个起始风格，需要时再微调控制项。",
      presetLabels: {
        cyber: "赛博",
        minimal: "极简",
        mono: "等宽",
        neon: "霓虹",
        glow: "柔光",
        scanline: "扫描线",
        classic: "经典",
        retro: "复古 80s",
        glass: "玻璃",
        neumorphic: "拟物柔面",
      },
    },
    controlPanel: {
      title: "控制",
      subtitle: "输入面板",
      timerSetupTitle: "计时器设置",
      durationLabel: "时长（秒）",
      durationMinNotice: "时长最短为 {min} 秒，已调整为 {min} 秒。",
      displayFormatLabel: "显示格式",
      displayFormatOptions: {
        ss: "SS",
        "mm:ss": "MM:SS",
        "hh:mm:ss": "HH:MM:SS",
      },
      canvasTitle: "画布",
      resolutionPresetLabel: "分辨率预设",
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
      styleTitle: "样式",
      fontFamilyLabel: "字体",
      fontFamilyOptions: {
        "geist-mono": "Geist Mono",
        "geist-sans": "Geist Sans",
      },
      anchorLabel: "锚点",
      anchorOptions: {
        "top-left": "左上",
        "top-center": "上方居中",
        "top-right": "右上",
        "center-left": "左侧居中",
        center: "居中",
        "center-right": "右侧居中",
        "bottom-left": "左下",
        "bottom-center": "下方居中",
        "bottom-right": "右下",
      },
      transparentOptionLabel: "透明",
      solidOptionLabel: "纯色",
      audioTitle: "音频",
      audioVariantLabel: "音频提示",
      audioVariantOptions: {
        none: "无",
        tick: "每秒滴答",
        beep: "结束提示音",
        "tick-and-beep": "滴答 + 结束提示音",
      },
      audioNote: "音频会写入带 alpha 的 WebM 导出。PNG 序列不包含声音。",
    },
    previewPanel: {
      title: "预览",
      subtitle: "实时画布",
      playButton: "播放预览",
      pauseButton: "暂停",
      resetButton: "重置",
      safeAreaOnButton: "开启安全区",
      safeAreaOffButton: "关闭安全区",
      currentReadoutLabel: "当前读数",
    },
    exportPanel: {
      title: "导出",
      subtitle: "输出区",
      outputFormatTitle: "输出格式",
      pngSequenceLabel: "PNG 序列",
      pngSequenceDescription: "对剪辑软件和透明交付最稳妥。",
      webmLabel: "WebM（带 alpha）",
      webmDescription:
        "适用于 OBS 和 Streamlabs 的透明 VP8 视频，可作为背景已移除的媒体源添加。",
      vp9AlphaLabel: "WebM（VP9 + alpha）",
      vp9AlphaDescription:
        "适用于 OBS 及已验证 VP9 alpha 的流程，文件更小；不同剪辑软件的导入支持并不一致。",
      hevcAlphaLabel: "MOV（HEVC + alpha）",
      hevcAlphaDescription: "Apple 工作流友好的透明视频，最适合 Safari 和 macOS。",
      mp4Label: "MP4（绿幕）",
      mp4Description:
        "带纯绿色背景的 MP4，可直接导入 CapCut、InShot 等手机剪辑软件——导入后用色度抠像（Chroma Key）把绿色去掉即可。",
      fpsLabel: "帧率",
      fpsOptions: {
        24: "24 FPS",
        30: "30 FPS",
      },
      qualityLabel: "质量",
      launchNoteTitle: "发布说明",
      launchNoteFallback:
        "导出保持本地优先。如果当前浏览器不支持某种格式，界面会引导你改用 PNG 序列。",
      exportButtonIdle: "导出素材",
      exportButtonBusy: "正在导出...",
      exportStatusTitle: "导出状态",
      exportStatusIdle: "空闲。选择格式后开始本地导出。",
      qualityOptions: {
        standard: "标准",
        high: "高质量",
      },
      advisoryMessages: {
        workerSupportError:
          "这个浏览器无法启动后台 worker，因此本地视频导出已禁用。请在现代桌面浏览器中使用 PNG 序列。",
        webmUnavailableError:
          "当前浏览器不支持 WebM 导出（Safari 17 之前支持有限）。这里推荐使用 PNG 序列。",
        vp9AlphaUnavailableError:
          "当前浏览器不支持 WebM VP9 + alpha。请尝试 Chrome、Edge 或 Firefox 130+ 来导出透明视频。",
        hevcAlphaUnavailableError:
          "MOV HEVC + alpha 需要 macOS 上的 Safari 17.4+。其他平台请使用 WebM VP9 + alpha。",
        mobileExportLimitError:
          "这个导出任务太大，手机或平板无法稳定完成。MP4 最高 1080p 可以导出长计时器；WebM 在手机上最长 60 秒（720p）。4K 请在电脑上导出。",
        webmRealtimeWarning:
          "WebM 采用实时录制。下载开始前请保持此标签页可见，切换标签页或锁屏会中断录制。",
        heavyExportWarning:
          "这次导出可能会占用较多内存和 CPU。如果浏览器吃力，建议改用 720p、30 秒以内或 PNG 序列。",
        pngSequenceInfo:
          "PNG 序列是最可靠的本地优先剪辑交付格式，尤其适合需要透明通道的场景。",
        vp9AlphaInfo:
          "WebM VP9 + alpha 适用于 OBS 和已经验证过 VP9 alpha 的流程，透明且体积更紧凑。",
        hevcAlphaInfo:
          "MOV HEVC + alpha 是 Final Cut Pro 推荐的透明视频格式。",
      },
      runtimeMessages: {
        exportReadyTemplate: "导出完成：{fileName}",
        preparingWebm: "正在准备本地 WebM 导出",
        preparingPngSequence: "正在准备本地 PNG 序列导出",
        preparingAlphaVideo: "正在准备透明视频导出",
        preparingMp4: "正在准备本地 MP4 导出",
        exportWorkerUnavailable: "当前浏览器会话中无法使用导出 worker。",
        webmFailedUnexpectedly: "WebM 导出意外失败。",
        webmRecordingWarning:
          "请保持此标签页打开并可见。切换标签页或锁屏会中断 WebM 录制。",
        webmBackgroundedError:
          "由于此标签页被切到后台，WebM 录制已中断。保持此标签页可见即可重试，或切换到 PNG 序列以支持后台更快导出。",
        switchToPngSequenceButton: "切换到 PNG 序列",
        alphaVideoFailedUnexpectedly: "透明视频导出意外失败。",
        mp4FailedUnexpectedly: "MP4 导出意外失败。",
        mp4StorageUnavailable:
          "浏览器禁止了长 MP4 导出需要的本地存储（无痕模式可能会这样）。请换成普通浏览器窗口，或把时长控制在 5 分钟以内。",
        mp4StorageFull:
          "设备剩余存储空间不足，无法完成这次导出。请清理一些空间，或缩短时长、降低画质。",
        pngSequenceFailedUnexpectedly: "PNG 序列导出意外失败。",
      },
      png: {
        prepareTitle: "准备 PNG 序列",
        prepareIntro:
          "你正在导出透明 PNG 序列。选择帧的保存位置前，请先确认下面的方案。",
        prepareSummaryTemplate:
          "{duration} 秒 · {fps} fps · {frames} 帧 · {width}×{height}",
        estimateTemplate:
          "约 {size}，{parts} 个 ZIP 分片，导出大约需要 {time}。",
        estimateUnknown:
          "大小和时间的估算会在导出过程中显示。",
        sampleProgress: "正在渲染样本帧以估算大小和时间…",
        longJobTitle: "这是一次长时导出",
        longJobBody:
          "帧会分片依次写入磁盘，因此整个序列不会一直留在内存中。导入前必须解压并合并所有 ZIP 分片。",
        saveFolderButton: "选择保存文件夹并开始",
        saveFolderHint:
          "浏览器会请求一次写入权限。任务文件夹会在其中创建，已完成的分片会保留在磁盘上。",
        opfsButton: "在浏览器内生成，下载分片",
        opfsHint:
          "浏览器会保留临时文件，直到你下载并清理它们。请为临时副本、下载文件和解压后的帧预留空间。",
        continueButton: "在此标签页中继续",
        cancelPrepButton: "取消准备",
        adviceDesktopSafari:
          "Safari 无法保存这么大的导出——它的内置存储会在导出完成前被占满。这么长的计时器，请在电脑上使用 Chrome 或 Edge。",
        adviceMobile:
          "这么长的计时器请用电脑导出。手机和平板的存储常常撑不到导出完成。",
        capabilityMissing:
          "此浏览器无法保存导出文件。请关闭此页面的其他标签页后重试，或在电脑上使用 Chrome。",
        longStorageMissing:
          "你的浏览器无法创建保存帧的位置。请释放存储空间，或在电脑上使用 Chrome 后重试。",
        runTitle: "PNG 序列导出",
        modeDirectory: "保存文件夹",
        modeBrowserStorage: "保存在浏览器中",
        modeMemory: "保存在内存中",
        runFramesTemplate: "已处理帧数",
        runCommittedTemplate: "已安全保存帧数",
        runPartTemplate: "当前分片 · 已保存分片",
        runBytesTemplate: "已写入",
        stoppingButton: "正在停止…",
        cancelButton: "取消导出",
        cancelledMessage:
          "导出已停止。已完成的 ZIP 分片会保留，可从上次保存的分片继续。",
        resultTitle: "PNG 导出完成",
        directorySavedTemplate:
          "已将 {frames} 帧保存为 {parts} 个 ZIP 分片，位于 {folder}（{size}）。",
        opfsPartsTitle:
          "{parts} 个 ZIP 分片，{size}。请趁分片仍列在此处时逐个下载。",
        partDownloadButton: "下载",
        partRangeTemplate: "帧 {first}–{last} · {size}",
        mergeInstructionsTitle: "导入前须知",
        mergeInstructionsBody:
          "解压所有分片，把所有 frame-*.png 文件放到同一个文件夹，然后以所选 fps 将整个文件夹作为图像序列导入。不要将每个分片作为单独的倒计时导入。第一个 ZIP 中包含用于检查缺失帧的转换脚本。",
        autoDownloadNote:
          "浏览器已开始下载。请保持此标签页打开直到下载完成。",
        openFolderHint: "请在文件管理器中打开该文件夹。",
        cleanupButton: "删除临时文件",
        recoveryTitle: "发现未完成的 PNG 导出",
        recoveryBodyTemplate:
          "{total} 帧中有 {frames} 帧已安全保存到 {parts} 个分片中。未完成的分片将重做。",
        restoreButton: "继续导出",
        authorizeButton: "授权并继续",
        selectFolderButton: "选择导出文件夹",
        removeRecordButton: "删除恢复记录",
        fontRequired:
          "此导出使用了自定义字体。继续时需提供相同的字体文件。",
        fontButton: "选择字体文件",
        downloadFailed:
          "下载无法开始。完成的文件仍在上方可用，请重试。",
        errorTitle: "PNG 导出出现问题",
        errorMessages: {
          pngStorageUnavailable:
            "此浏览器阻止了 PNG 导出所需的本地存储。请使用桌面版 Chrome 的普通窗口。",
          pngDirectoryPermissionDenied:
            "未获得所选文件夹的写入权限。请重新选择文件夹并允许写入；导出尚未开始。",
          pngStorageFull:
            "没有足够的可用空间完成此 PNG 分片。请释放一些空间后继续；已保存的分片会保留。",
          pngWriteFailed:
            "保存 PNG 分片失败。已保存的分片会保留；请检查文件夹或存储后继续。",
          pngZipValidationFailed:
            "已保存的 ZIP 分片未通过校验。该分片将重做，更早的分片会保留。",
          pngFrameTooLarge:
            "单个 PNG 帧超过了分片上限。请降低分辨率或改用更简单的样式。",
          pngMemoryLimitExceeded:
            "此导出太大，此浏览器无法完成。请在电脑上使用 Chrome，并选择「保存文件夹」，让帧直接写入磁盘。",
          pngResumeVersionMismatch:
            "已保存的导出使用了不同的设置或旧版本，无法继续。请开始新的导出，现有分片会保留。",
          pngResumeFileMissing:
            "某个已保存的 ZIP 分片缺失或已更改。该分片将重做；请重新选择任务文件夹后继续。",
          pngLocked:
            "此导出已在另一个标签页中打开。请关闭其他标签页后重试。",
          pngCheckpointFailed:
            "此浏览器无法保存进度供稍后继续。请在电脑上使用 Chrome，或导出更短的计时器。",
          pngFailedUnexpectedly:
            "PNG 导出意外停止。已保存的分片（如有）会保留；你可以继续或开始新的导出。",
        },
      },
      progress: {
        remainingTemplate: "剩余 {time}",
        previewLabel: "实时预览",
        elapsedLabel: "正在生成叠加素材",
        tips: [
          "所有帧都在你的浏览器本地渲染，不会离开这台设备。",
          "PNG 可保留无损 alpha；长时间导出前，请先在目标剪辑软件中检查序列时序。",
          "保持当前标签页在前台，导出速度通常更快。",
          "透明导出可直接叠到素材上，不需要绿幕抠像。",
        ],
        desktopNote:
          "手机和平板上请导出 MP4（最高 1080p），长计时器也能导出。导出时请保持页面打开、屏幕常亮，直到开始下载。WebM 在手机上最长 60 秒（720p）；PNG 序列请按导出前的建议操作。",
        fallbackSuggestionTemplate: "建议：改试 {format}。",
        stageLabels: {
          validating: "正在准备导出",
          rendering: "正在渲染帧",
          encoding: "正在编码视频",
          packaging: "正在打包文件",
          complete: "完成",
        },
      },
    },
    pro: {
      durationUpsellHint: "已超过免费 5 分钟时长上限。解锁 Pro 后最长可到 60 分钟。",
      fps60Label: "60 FPS（Pro）",
      proEnabledLabel: "Pro 已启用",
      proBadgeLabel: "Pro",
      paywall: {
        title: "解锁 Time Overlay Pro",
        titleDuration: "导出最长 60 分钟的计时器",
        titleFps: "导出丝滑的 60 FPS 计时器",
        titleTemplate: "用这个 Pro 模板导出",
        benefitDuration: "时长最长 60 分钟",
        benefitFps: "60 FPS 导出",
        benefitTemplates: "12 个专属 Pro 模板",
        benefitFutureTemplates: "后续新增 Pro 模板免费获得",
        priceNote: "$9 一次付款，终身使用，无需订阅。",
        priceTemplate: "{price} 一次付款，终身使用，无需订阅。",
        regionalPriceNote: "已应用地区价格。",
        trustNote: "Stripe 安全支付 · 7 天内可全额退款",
        quoteLoading: "正在获取价格…",
        quoteRetry: "重新获取价格",
        quoteChanged: "价格已更新，请确认后再次点击解锁。",
        unlockButton: "解锁 Pro",
        unlockButtonTemplate: "{price} 终身解锁",
        unavailableMessage: "支付暂时不可用，请稍后再试。",
        errorMessage: "发起支付时出现问题，请重试。",
        restoreHeading: "已经买过？找回购买",
        restoreEmailLabel: "购买时使用的邮箱",
        restoreEmailPlaceholder: "you@example.com",
        restoreButton: "找回购买",
        restoreSuccessMessage: "已在此设备解锁 Pro。",
        restoreNotFoundMessage: "没有找到该邮箱对应的 Pro 购买记录。",
        restoreRateLimitedMessage: "尝试次数过多，请等 10 分钟后再试。",
        closeLabel: "关闭",
      },
    },
  },
  seoSection: {
    notesEyebrow: "工具说明",
    heading: "一个倒计时叠加工具，加上真正落地所需的格式判断。",
    description:
      "这是一个本地优先的倒计时叠加生成器，用来制作清晰易读的透明计时器素材。你可以在上方设置时长、样式、位置和导出格式，再根据下方说明选择适合真实剪辑项目的交付方式。",
    exportFormatsTitle: "导出格式",
    exportFormatsPngText:
      "当你需要透明帧或剪辑软件友好的图像素材时，PNG 序列是最可靠的倒计时叠加导出方式。",
    exportFormatsWebmText:
      "WebM（带 alpha）适合在 OBS 和 Streamlabs 中作为单文件透明素材使用。剪辑软件的支持情况并不一致；目标软件未明确支持时，请改用 PNG 序列。",
    workflowEyebrow: "工作方式",
    workflowHeading: "倒计时叠加导出如何工作",
    workflowSteps: [
      {
        title: "设置倒计时叠加的时长和布局",
        body:
          "从上方生成器开始。选择总时长，挑一个清晰的倒计时布局，并把叠加层放在不会遮挡游戏画面、产品素材或人物画面的区域。",
      },
      {
        title: "为画面选择合适的计时器样式",
        body:
          "调整字体、对比度、缩放和位置，让叠加层像是画面设计的一部分，而不是临时贴上去的元素。优秀的计时器通常使用醒目的数字、稳定的间距，并与画面边缘保持呼吸感。",
      },
      {
        title: "导出适合剪辑软件的透明格式",
        body:
          "需要更广泛的剪辑软件兼容性时，导出 PNG 序列，包括 Premiere 和 DaVinci Resolve。需要在 OBS 或 Streamlabs 中使用单个透明媒体文件时，再导出 WebM（带 alpha）。",
      },
    ],
    usageEyebrow: "使用方式",
    usageHeading: "如何在视频中使用 Time Overlay",
    usageNotes: [
      "打开生成器，设置计时器长度，并在导出前预览叠加效果。",
      "如果你要在 Premiere Pro、DaVinci Resolve 或接受图像素材的流程中使用透明计时器，优先选择 PNG 序列；正式制作前先确认目标软件的序列导入方式。",
      "如果你想得到一个用于 OBS 或 Streamlabs 的单文件透明倒计时视频，选择 WebM（带 alpha）。",
      "让叠加层保持简短、高对比，并避开字幕和人脸构图区域，这样在移动端观看时也能读清。",
    ],
    usageCta: {
      beforeFirstLink: "先从",
      firstLinkLabel: "实时倒计时叠加生成器",
      betweenLinks: "开始；如果还在比较透明帧和单文件视频，请继续看",
      secondLinkLabel: "倒计时叠加导出指南",
      afterSecondLink: "。",
    },
    aboutEyebrow: "关于",
    aboutHeading: "关于 Time Overlay",
    aboutPoints: [
      "Time Overlay 是一个本地优先的倒计时叠加生成器，适合不想把素材上传到远程渲染服务的创作者。",
      "生成器把操作控件、导出建议和故障排查放在一起，方便创作者既能制作素材，也能理解如何把素材交给其他应用。",
      "指南会区分官方文档支持与实践建议，列出核查过的资料，并标注最后复核日期，便于以后重新验证兼容性。",
    ],
    aboutCta: {
      beforeLink: "如需了解项目的本地优先原则与内容复核方法，请查看",
      linkLabel: "关于页面",
      afterLink: "。",
    },
    faqTitle: "FAQ",
    faqSubtitle: "倒计时叠加基础问题",
    faqItems: [
      {
        question: "如何给视频添加倒计时叠加？",
        answer:
          "在上方生成器里设置时长和样式，然后导出。需要较广泛的剪辑软件兼容性时选择 PNG 序列；需要在 OBS 或 Streamlabs 中使用单文件透明素材时选择 WebM（带 alpha）。导入后把素材放到原视频上方的图层。",
      },
      {
        question: "可以为 OBS 或 Twitch 制作透明倒计时叠加吗？",
        answer:
          "可以。导出 WebM（带 alpha），然后在 OBS 或 Streamlabs 中作为媒体源添加。背景已经被抠除，不需要额外绿幕抠像。Twitch 已在 2024 年 5 月 30 日后停止支持 Twitch Studio，因此这里不再把它列为当前方案。",
      },
      {
        question: "timer overlay 和 countdown overlay 有什么区别？",
        answer:
          "它们通常指同一类内容：叠在视频上方、从设定时长倒数到零的计时器。本工具生成的是倒计时叠加，你只要设置总秒数，选择 MM:SS 等显示格式，然后导出到剪辑软件即可。",
      },
      {
        question: "Time Overlay 可以导出带透明通道的素材吗？",
        answer:
          "可以。最稳妥的方式是 PNG 序列，因为剪辑软件通常比压缩视频更可靠地处理图像透明通道。WebM（带 alpha）则适合你想要一个单文件透明视频层的场景。",
      },
      {
        question: "第一次应该选择哪种导出格式？",
        answer:
          "如果你想要最可靠的交付，尤其是要叠到真实视频素材上，先选 PNG 序列。如果你想要一个用于 OBS 或 Streamlabs 的透明视频文件，再选 WebM（带 alpha）。",
      },
      {
        question: "这个计时器叠加是在服务器上渲染的吗？",
        answer:
          "不是。生成器是本地优先的。预览和导出都在你的设备上运行，所以它更像一个真实工具，而不是等待远程渲染队列的上传服务。",
      },
      {
        question: "什么样的计时器样式在视频里最清楚？",
        answer:
          "简单数字和强对比通常最好。等宽数字、克制的发光效果，以及谨慎的角落位置，比装饰性很强的皮肤更能在复杂画面上保持可读。",
      },
      {
        question: "它适合 TikTok、YouTube、CapCut 和 Premiere 吗？",
        answer:
          "导出的叠加素材不受发布平台限制，真正决定兼容性的是上传前使用的剪辑软件。PNG 序列通常是更稳妥的编辑器交付方式；WebM（带 alpha）主要用于 OBS 和 Streamlabs。长时间导出前，建议先在你的具体软件版本中测试短片段。",
      },
    ],
  },
  guidesSection: {
    eyebrow: "指南",
    heading: "如何在剪辑软件里添加倒计时叠加",
    intro:
      "这些分步指南会说明如何把透明倒计时叠加放进创作者真正使用的工具里。",
    links: [
      {
        slug: "add-countdown-to-obs",
        label: "在 OBS Studio 中添加倒计时叠加",
      },
      {
        slug: "add-countdown-to-premiere",
        label: "在 Premiere Pro 中添加透明计时器叠加",
      },
      {
        slug: "add-countdown-to-davinci-resolve",
        label: "在 DaVinci Resolve 中添加倒计时叠加",
      },
      {
        slug: "add-countdown-to-final-cut-pro",
        label: "在 Final Cut Pro 中添加倒计时叠加",
      },
      {
        slug: "transparent-overlay-for-twitch",
        label: "为 Twitch 制作透明倒计时叠加",
      },
      {
        slug: "png-to-prores",
        label: "把计时器 PNG 序列转换为 ProRes 4444",
      },
    ],
  },
} satisfies RootPageContent;

export default zhHansRootPageContent;
