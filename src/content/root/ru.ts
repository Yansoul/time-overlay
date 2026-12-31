import type { RootPageContent } from "@/content/root/types";

const ruRootPageContent = {
  metadata: {
    title: "Генератор таймера-оверлея с обратным отсчётом для видео и стримов",
    description:
      "Создавайте аккуратные таймеры-оверлеи в браузере. Сразу смотрите превью и экспортируйте прозрачную PNG-последовательность или WebM для монтажа.",
  },
  generatorHero: {
    eyebrow: "Time Overlay",
    heading:
      "Задайте длительность, проверьте кадр в предпросмотре и экспортируйте готовый таймер.",
    intro:
      "Рекомендуемый первый запуск: `30s`, `PNG sequence`, `bottom-right`.",
  },
  siteChrome: {
    siteName: "Time Overlay",
    siteDescription:
      "Инструменты таймера-оверлея для авторов, которым нужны чистые и читаемые обратные отсчеты в роликах и стримах.",
    header: {
      shellLabel: "Публичная оболочка",
      toolLinkLabel: "Инструмент",
      faqLinkLabel: "FAQ",
    },
    footer: {
      systemRailLabel: "Системная линия",
      publicStatusLabel: "Публичный статус",
      identityTitle: "Идентичность",
      jumpTitle: "Переходы",
      productTitle: "Продукт",
      jumpLinks: [
        { anchorId: "tool", label: "Генератор" },
        { anchorId: "faq", label: "FAQ" },
        { anchorId: "export-formats", label: "Форматы" },
      ],
      productDescription:
        "Одна local-first страница инструмента для оверлеев с таймером, компактного FAQ и рекомендаций по форматам экспорта.",
    },
  },
  generatorUi: {
    templateGallery: {
      title: "Библиотека шаблонов",
      description:
        "Начните с проверенного макета. Длительность и параметры экспорта сохранятся.",
      browseLabel: "Смотреть все 48",
      searchPlaceholder: "Поиск шаблонов или сценариев",
      categoryLabels: {
        all: "Все",
        editing: "Монтаж",
        streaming: "Стриминг",
        social: "Соцсети",
        events: "События",
        fitness: "Фитнес",
        cinematic: "Кино",
        minimal: "Минимализм",
      },
      selectedLabel: "Выбран",
      editedLabel: "Изменён",
      resultTemplate: "Шаблоны: {count}",
      noResults: "Нет шаблонов, соответствующих этому фильтру.",
      closeLabel: "Закрыть библиотеку шаблонов",
    },
    themePresetPicker: {
      title: "Пресет темы",
      description:
        "Выберите стартовый стиль, а затем при необходимости подстройте параметры.",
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
      title: "Управление",
      subtitle: "Входные настройки",
      timerSetupTitle: "Настройка таймера",
      durationLabel: "Длительность (секунды)",
      durationMinNotice: "Минимальная длительность {min} секунды. Установлено {min} с.",
      displayFormatLabel: "Формат отображения",
      displayFormatOptions: {
        ss: "SS",
        "mm:ss": "MM:SS",
        "hh:mm:ss": "HH:MM:SS",
      },
      canvasTitle: "Холст",
      resolutionPresetLabel: "Пресет разрешения",
      resolutionPresetOptions: {
        "landscape-720": "1280x720 / 16:9",
        "landscape-1080": "1920x1080 / 16:9",
        "landscape-2160": "3840x2160 / 16:9 (4K)",
        "portrait-720": "720x1280 / 9:16",
        "portrait-1080": "1080x1920 / 9:16",
        "portrait-2160": "2160x3840 / 9:16 (4K)",
        "square-1080": "1080x1080 / 1:1",
      },
      backgroundModeLabel: "Режим фона",
      styleTitle: "Стиль",
      fontFamilyLabel: "Семейство шрифта",
      fontFamilyOptions: {
        "geist-mono": "Geist Mono",
        "geist-sans": "Geist Sans",
      },
      anchorLabel: "Якорь",
      anchorOptions: {
        "top-left": "Верх слева",
        "top-center": "Верх по центру",
        "top-right": "Верх справа",
        "center-left": "Центр слева",
        center: "Центр",
        "center-right": "Центр справа",
        "bottom-left": "Низ слева",
        "bottom-center": "Низ по центру",
        "bottom-right": "Низ справа",
      },
      transparentOptionLabel: "Прозрачный",
      solidOptionLabel: "Сплошной",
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
      title: "Предпросмотр",
      subtitle: "Живой холст",
      playButton: "Запустить предпросмотр",
      pauseButton: "Пауза",
      resetButton: "Сброс",
      safeAreaOnButton: "Безопасная зона включена",
      safeAreaOffButton: "Безопасная зона выключена",
      currentReadoutLabel: "Текущее значение",
    },
    exportPanel: {
      title: "Экспорт",
      subtitle: "Зона выдачи",
      outputFormatTitle: "Формат вывода",
      pngSequenceLabel: "PNG Sequence",
      pngSequenceDescription:
        "Самый надежный вариант для редакторов и передачи с прозрачностью.",
      webmLabel: "WebM (with alpha)",
      webmDescription:
        "Прозрачное видео VP8 для OBS и Streamlabs. Добавьте его как медиаисточник — фон уже удалён.",
      vp9AlphaLabel: "WebM (VP9 + alpha)",
      vp9AlphaDescription:
        "Более компактное прозрачное видео для OBS и проверенных процессов с VP9 alpha; поддержка импорта зависит от редактора.",
      hevcAlphaLabel: "MOV (HEVC + alpha)",
      hevcAlphaDescription: "Apple-friendly transparent video. Best on Safari and macOS.",
      fpsLabel: "FPS",
      fpsOptions: {
        24: "24 FPS",
        30: "30 FPS",
      },
      qualityLabel: "Качество",
      launchNoteTitle: "Примечание",
      launchNoteFallback:
        "В MVP экспорт остается local-first. Если формат не поддерживается текущим браузером, интерфейс подскажет перейти на PNG Sequence.",
      exportButtonIdle: "Экспортировать файл",
      exportButtonBusy: "Идет экспорт...",
      exportStatusTitle: "Статус экспорта",
      exportStatusIdle:
        "Ожидание. Выберите формат и запустите локальный экспорт.",
      qualityOptions: {
        standard: "Стандарт",
        high: "Высокое",
      },
      advisoryMessages: {
        workerSupportError:
          "Этот браузер не может запустить фоновый worker, поэтому локальный видеоэкспорт отключен. Используйте PNG Sequence в современном настольном браузере.",
        webmUnavailableError:
          "WebM export is not available in this browser (Safari before 17 has limited support). PNG sequence is the recommended path here.",
        vp9AlphaUnavailableError: "WebM VP9 + alpha is not available in this browser. Try Chrome, Edge, or Firefox 130+ for transparent video export.",
        hevcAlphaUnavailableError: "MOV HEVC + alpha needs Safari 17.4+ on macOS. Use WebM VP9 + alpha on other platforms.",
        webmRealtimeWarning:
          "WebM записывается в реальном времени. Держите эту вкладку видимой до начала загрузки, иначе переключение вкладок или блокировка экрана остановит запись.",
        heavyExportWarning:
          "Этот экспорт, вероятно, будет сильно нагружать память и CPU. Попробуйте 720p, 30 секунд или PNG Sequence, если браузер начинает тормозить.",
        pngSequenceInfo:
          "PNG Sequence — самый надежный local-first формат передачи в редакторы, особенно когда важна прозрачность.",
      vp9AlphaInfo:
        "WebM VP9 + alpha — компактный прозрачный формат для OBS и уже проверенных процессов с VP9 alpha.",
      hevcAlphaInfo:
        "MOV HEVC + alpha — рекомендуемый прямой экспорт для Final Cut Pro на совместимом Mac.",
      },
      runtimeMessages: {
        exportReadyTemplate: "Экспорт готов: {fileName}",
        preparingWebm: "Подготовка локального экспорта WebM",
        preparingPngSequence: "Подготовка локального экспорта PNG Sequence",
        preparingAlphaVideo: "Preparing transparent video export",
        exportWorkerUnavailable:
          "Worker экспорта недоступен в этой сессии браузера.",
        webmFailedUnexpectedly: "Экспорт WebM неожиданно завершился ошибкой.",
        webmRecordingWarning:
          "Держите эту вкладку открытой и видимой. Переключение вкладок или блокировка экрана останавливает запись WebM.",
        webmBackgroundedError:
          "Запись WebM остановилась, так как вкладка была скрыта. Оставьте вкладку видимой и повторите попытку, или переключитесь на PNG Sequence для более быстрого экспорта в фоне.",
        switchToPngSequenceButton: "Переключиться на PNG Sequence",
        alphaVideoFailedUnexpectedly: "Transparent video export failed unexpectedly.",
        pngSequenceFailedUnexpectedly:
          "Экспорт PNG Sequence неожиданно завершился ошибкой.",
      },
      png: {
        prepareTitle: "Подготовка PNG-последовательности",
        prepareIntro:
          "Вы экспортируете прозрачную PNG-последовательность. Проверьте план ниже, прежде чем выбирать папку для кадров.",
        prepareSummaryTemplate:
          "{duration} с · {fps} fps · кадров: {frames} · {width}×{height}",
        estimateTemplate:
          "Примерно {size} в частях ZIP: {parts}, около {time} на экспорт.",
        estimateUnknown:
          "Оценки размера и времени появятся во время экспорта.",
        sampleProgress: "Рендерим пробные кадры для оценки размера и времени…",
        longJobTitle: "Это длинный экспорт",
        longJobBody:
          "Кадры записываются на диск по частям, поэтому вся последовательность никогда не хранится в памяти. Перед импортом нужно распаковать и объединить все части ZIP.",
        saveFolderButton: "Выбрать папку и начать",
        saveFolderHint:
          "Браузер один раз запросит доступ на запись. Внутри будет создана папка задачи, а готовые части останутся на диске.",
        opfsButton: "Создать в браузере и скачать части",
        opfsHint:
          "Браузер хранит временные файлы, пока вы их не скачаете и не очистите. Оставьте место для временной копии, загрузок и распакованных кадров.",
        continueButton: "Продолжить в этой вкладке",
        cancelPrepButton: "Отменить подготовку",
        adviceDesktopSafari:
          "Safari не может сохранить экспорт такого размера — его встроенное хранилище заполнится раньше, чем он завершится. Для такого длинного таймера используйте Chrome или Edge на компьютере.",
        adviceMobile:
          "Для такого длинного таймера используйте компьютер. На телефонах и планшетах память часто заканчивается раньше, чем завершается экспорт.",
        capabilityMissing:
          "Этот браузер не может сохранять файлы экспорта. Закройте другие вкладки этой страницы и повторите попытку или используйте Chrome на компьютере.",
        longStorageMissing:
          "Браузеру не удалось создать место для сохранения кадров. Освободите память или используйте Chrome на компьютере, затем повторите попытку.",
        runTitle: "Экспорт PNG-последовательности",
        modeDirectory: "Папка сохранения",
        modeBrowserStorage: "Сохранено в браузере",
        modeMemory: "Хранится в памяти",
        runFramesTemplate: "Обработано кадров",
        runCommittedTemplate: "Надёжно сохранено кадров",
        runPartTemplate: "Текущая часть · сохранённые части",
        runBytesTemplate: "Записано",
        stoppingButton: "Останавливаем…",
        cancelButton: "Отменить экспорт",
        cancelledMessage:
          "Экспорт остановлен. Готовые части ZIP сохранены; продолжите с последней сохранённой части.",
        resultTitle: "Экспорт PNG завершён",
        directorySavedTemplate:
          "Сохранено {frames} кадров в виде частей ZIP ({parts}) в {folder} ({size}).",
        opfsPartsTitle:
          "Частей ZIP: {parts}, {size}. Скачивайте каждую часть, пока она в списке.",
        partDownloadButton: "Скачать",
        partRangeTemplate: "кадры {first}–{last} · {size}",
        mergeInstructionsTitle: "Перед импортом",
        mergeInstructionsBody:
          "Распакуйте все части, перенесите файлы frame-*.png в одну папку и импортируйте её как последовательность изображений с выбранным fps. Не импортируйте каждую часть как отдельный отсчёт. Первый ZIP содержит скрипты проверки пропущенных кадров.",
        autoDownloadNote:
          "Загрузка в браузере началась. Не закрывайте вкладку до её завершения.",
        openFolderHint: "Откройте папку в файловом менеджере.",
        cleanupButton: "Удалить временные файлы",
        recoveryTitle: "Найден незавершённый экспорт PNG",
        recoveryBodyTemplate:
          "Надёжно сохранено {frames} из {total} кадров в {parts} частях. Незавершённая часть будет переделана.",
        restoreButton: "Продолжить экспорт",
        authorizeButton: "Разрешить и продолжить",
        selectFolderButton: "Выбрать папку экспорта",
        removeRecordButton: "Удалить запись восстановления",
        fontRequired:
          "В этом экспорте использовался свой шрифт. Чтобы продолжить, укажите тот же файл шрифта.",
        fontButton: "Выбрать файл шрифта",
        downloadFailed:
          "Не удалось начать скачивание. Готовые файлы по-прежнему доступны выше; попробуйте ещё раз.",
        errorTitle: "Проблема с экспортом PNG",
        errorMessages: {
          pngStorageUnavailable:
            "Браузер заблокировал локальное хранилище, необходимое для экспорта PNG. Используйте обычное окно Chrome на компьютере.",
          pngDirectoryPermissionDenied:
            "Доступ на запись в выбранную папку не выдан. Выберите папку снова и разрешите запись; экспорт не начинался.",
          pngStorageFull:
            "Не хватает свободного места, чтобы завершить эту часть PNG. Освободите место и продолжите; сохранённые части останутся.",
          pngWriteFailed:
            "Не удалось сохранить часть PNG. Сохранённые части останутся; проверьте папку или хранилище и продолжите.",
          pngZipValidationFailed:
            "Сохранённая часть ZIP не прошла проверку. Она будет переделана; предыдущие части останутся.",
          pngFrameTooLarge:
            "Один кадр PNG превышает лимит одной части. Уменьшите разрешение или выберите более простой стиль.",
          pngMemoryLimitExceeded:
            "Этот экспорт слишком велик, чтобы завершиться в этом браузере. Используйте Chrome на компьютере и выберите «Папка сохранения», чтобы кадры записывались прямо на диск.",
          pngResumeVersionMismatch:
            "Сохранённый экспорт был создан с другими настройками или более старой версией. Продолжить его нельзя; начните новый экспорт и сохраните существующие части.",
          pngResumeFileMissing:
            "Сохранённая часть ZIP отсутствует или изменена. Эта часть будет переделана; выберите папку задачи заново и продолжите.",
          pngLocked:
            "Этот экспорт открыт в другой вкладке. Закройте другую вкладку и повторите попытку.",
          pngCheckpointFailed:
            "Этот браузер не может сохранять прогресс для последующего продолжения. Используйте Chrome на компьютере или экспортируйте более короткий таймер.",
          pngFailedUnexpectedly:
            "Экспорт PNG неожиданно остановился. Сохранённые части, если есть, остаются; продолжите или начните новый экспорт.",
        },
      },
    },
  },
  seoSection: {
    notesEyebrow: "Заметки по инструменту",
    heading:
      "Одна страница инструмента и только минимальный контекст для уверенной работы.",
    description:
      "Time Overlay — local-first генератор. Настройте длительность, стиль, позицию и формат выше, а ниже проверьте, как сохранить прозрачность и что протестировать перед использованием файла в проекте.",
    exportFormatsTitle: "Форматы экспорта",
    exportFormatsPngText:
      "PNG Sequence — самый надежный локальный экспорт, когда нужны прозрачные оверлеи и удобная передача в монтаж.",
    exportFormatsWebmText:
      "WebM доступен как нативный браузерный вариант, если текущее окружение поддерживает его стабильно.",
    workflowEyebrow: "Как это работает",
    workflowHeading: "Как работает экспорт overlay-таймера",
    workflowSteps: [
      {
        title: "Задайте длительность и расположение таймера",
        body:
          "Начните с генератора выше. Выберите общую длительность, аккуратный макет часов и место, где оверлей останется читаемым поверх геймплея, продукта или talking-head видео.",
      },
      {
        title: "Подберите стиль таймера под ваш материал",
        body:
          "Настройте типографику, контраст, масштаб и позицию так, чтобы отсчет выглядел осознанной частью кадра, а не случайной наклейкой. Лучшие overlay-таймеры обычно используют крупные цифры, стабильный ритм и достаточный отступ от края.",
      },
      {
        title: "Экспортируйте формат, подходящий вашему редактору",
        body:
          "Используйте PNG Sequence, когда нужен самый безопасный прозрачный ассет, или WebM, если для вашего монтажа достаточно более легкого локального видеофайла.",
      },
    ],
    usageEyebrow: "Как использовать",
    usageHeading: "Как пользоваться Time Overlay",
    usageNotes: [
      "Откройте генератор, задайте длину таймера и посмотрите превью отсчета до любого экспорта.",
      "Используйте PNG Sequence для прозрачных оверлеев в CapCut, Premiere Pro, Final Cut Pro, DaVinci Resolve и любых сценариях монтажа, где удобнее работать с изображениями.",
      "Используйте WebM, когда нужен быстрый браузерный экспорт для мокапов, черновых монтажей или легких социальных роликов.",
      "Держите таймер коротким, контрастным и вдали от субтитров или лицевого кадрирования, чтобы он оставался читаемым на мобильных экранах.",
    ],
    usageCta: {
      beforeFirstLink: "Начните с ",
      firstLinkLabel: "живого генератора",
      betweenLinks: "и используйте ",
      secondLinkLabel: "гайд по экспорту",
      afterSecondLink:
        "ниже, когда выбираете между прозрачными кадрами и браузерным видеовыводом.",
    },
    aboutEyebrow: "О проекте",
    aboutHeading: "О Time Overlay",
    aboutPoints: [
      "Time Overlay — это local-first генератор overlay-таймера для авторов, которым нужны графические таймеры без загрузки видео в удаленный сервис рендера.",
      "Генератор объединяет настройки, рекомендации по экспорту и устранение неполадок, чтобы вы могли создать графику и правильно передать её в другое приложение.",
      "Руководства отделяют документированную поддержку от практических советов, указывают проверенные источники и дату последней редакции, чтобы совместимость можно было перепроверить.",
    ],
    aboutCta: {
      beforeLink:
        "Если вам сначала нужно закрыть практические возражения, перейдите в ",
      linkLabel: "FAQ по overlay-таймеру",
      afterLink: ".",
    },
    faqTitle: "FAQ",
    faqSubtitle: "Главное об overlay-таймере",
    faqItems: [
      {
        question: "Как добавить таймер-оверлей в видео?",
        answer:
          "Задайте длительность и стиль в генераторе выше, затем экспортируйте. Выберите PNG Sequence для самого надёжного прозрачного таймера-оверлея или WebM для одного прозрачного видеофайла и поместите его на слой поверх вашего видео в CapCut, Premiere Pro, Final Cut Pro, DaVinci Resolve или OBS.",
      },
      {
        question: "Можно ли сделать прозрачный таймер-оверлей для OBS или Twitch?",
        answer:
          "Да. Экспортируйте WebM с прозрачностью и добавьте его как медиаисточник в OBS или Streamlabs. Фон уже удалён, дополнительный хромакей не нужен. Twitch прекратил поддержку Twitch Studio после 30 мая 2024 года.",
      },
      {
        question:
          "Чем таймер-оверлей отличается от оверлея с обратным отсчётом?",
        answer:
          "Обычно это одно и то же: таймер-оверлей, который ведёт обратный отсчёт от заданной длительности до нуля поверх вашего видео. Этот инструмент создаёт таймер-оверлей с обратным отсчётом, поэтому задайте общее число секунд, выберите формат отображения вроде MM:SS и экспортируйте его для своего редактора.",
      },
      {
        question: "Можно ли экспортировать таймер-оверлей с прозрачностью?",
        answer:
          "Да. Самый безопасный local-first путь — PNG Sequence, потому что монтажные программы надежнее работают с прозрачными изображениями, чем со сжатыми видеопотоками. WebM тоже доступен при поддержке браузера, но при критичной прозрачности PNG Sequence остается лучшей передачей.",
      },
      {
        question: "Какой формат экспорта выбрать первым?",
        answer:
          "Начните с PNG Sequence, если нужна максимально предсказуемая передача в редакторы, особенно для композитинга поверх реального видео. WebM выбирайте, когда нужен более легкий локальный видеофайл и браузер уже поддерживает этот путь.",
      },
      {
        question: "Инструмент рендерится на сервере?",
        answer:
          "Нет. Основной опыт local-first: предпросмотр и экспорт выполняются на устройстве пользователя, чтобы страница работала как реальный инструмент, а не зависела от удаленной очереди рендера.",
      },
      {
        question: "Какой стиль таймера лучше читается в видео?",
        answer:
          "Обычно выигрывают простые цифры с высоким контрастом. Моноширинные символы, умеренное свечение и аккуратное размещение в углу читаются лучше на сложном фоне, чем декоративные варианты.",
      },
      {
        question:
          "Подходит ли это для TikTok, YouTube и редакторов вроде CapCut или Premiere?",
        answer:
          "Да, но путь передачи зависит от задачи. Для коротких роликов и монтажа чаще полезны прозрачные или покадровые экспорты, а быстрый локальный WebM уместен, когда нужен легкий файл без сложного композитинга.",
      },
    ],
  },
} satisfies RootPageContent;

export default ruRootPageContent;
