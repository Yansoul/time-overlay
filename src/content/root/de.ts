import type { RootPageContent } from "@/content/root/types";

const deRootPageContent = {
  metadata: {
    title: "Countdown-Overlay-Timer für Videos und Livestreams",
    description:
      "Erstelle saubere Countdown-Overlays im Browser. Sieh sofort die Vorschau und exportiere transparente PNG-Sequenzen oder WebM für Videoschnitt und Livestreams.",
  },
  generatorHero: {
    eyebrow: "Time Overlay",
    heading:
      "Lege die Dauer fest, prüfe den Frame in der Vorschau und exportiere dann dein Timer-Asset.",
    intro:
      "Empfohlener erster Test: `30s`, `PNG sequence`, `bottom-right`.",
  },
  siteChrome: {
    siteName: "Time Overlay",
    siteDescription:
      "Overlay-Timer-Tools für Creator, die gut lesbare Countdowns in Aufnahmen und Livestreams brauchen.",
    header: {
      shellLabel: "Öffentliche Shell",
      toolLinkLabel: "Tool",
      faqLinkLabel: "FAQ",
    },
    footer: {
      systemRailLabel: "Systemleiste",
      publicStatusLabel: "Öffentlicher Status",
      identityTitle: "Identität",
      jumpTitle: "Sprungziele",
      productTitle: "Produkt",
      jumpLinks: [
        { anchorId: "tool", label: "Generator" },
        { anchorId: "faq", label: "FAQ" },
        { anchorId: "export-formats", label: "Formate" },
      ],
      productDescription:
        "Eine Local-First-Toolseite für Countdown-Overlays, kompaktes FAQ und Hinweise zu Exportformaten.",
    },
  },
  generatorUi: {
    templateGallery: {
      title: "Vorlagenbibliothek",
      description:
        "Starte mit einem bewährten Layout. Dauer und Exportauswahl bleiben erhalten.",
      browseLabel: "Alle 48 durchsuchen",
      searchPlaceholder: "Vorlagen oder Einsatzzwecke suchen",
      categoryLabels: {
        all: "Alle",
        editing: "Bearbeitung",
        streaming: "Streaming",
        social: "Social Media",
        events: "Events",
        fitness: "Fitness",
        cinematic: "Kino",
        minimal: "Minimal",
      },
      selectedLabel: "Ausgewählt",
      editedLabel: "Bearbeitet",
      resultTemplate: "{count} Vorlagen",
      noResults: "Keine Vorlagen entsprechen diesem Filter.",
      closeLabel: "Vorlagenbibliothek schließen",
    },
    themePresetPicker: {
      title: "Theme-Preset",
      description:
        "Wähle einen Start-Look und passe die Controls nur bei Bedarf an.",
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
      title: "Steuerung",
      subtitle: "Eingabestapel",
      timerSetupTitle: "Timer-Setup",
      durationLabel: "Dauer (Sekunden)",
      durationMinNotice: "Die Mindestdauer beträgt {min} Sekunden. Auf {min} s angepasst.",
      displayFormatLabel: "Anzeigeformat",
      displayFormatOptions: {
        ss: "SS",
        "mm:ss": "MM:SS",
        "hh:mm:ss": "HH:MM:SS",
      },
      canvasTitle: "Canvas",
      resolutionPresetLabel: "Auflösungs-Preset",
      resolutionPresetOptions: {
        "landscape-720": "1280x720 / 16:9",
        "landscape-1080": "1920x1080 / 16:9",
        "landscape-2160": "3840x2160 / 16:9 (4K)",
        "portrait-720": "720x1280 / 9:16",
        "portrait-1080": "1080x1920 / 9:16",
        "portrait-2160": "2160x3840 / 9:16 (4K)",
        "square-1080": "1080x1080 / 1:1",
      },
      backgroundModeLabel: "Hintergrundmodus",
      styleTitle: "Stil",
      fontFamilyLabel: "Schriftfamilie",
      fontFamilyOptions: {
        "geist-mono": "Geist Mono",
        "geist-sans": "Geist Sans",
      },
      anchorLabel: "Anker",
      anchorOptions: {
        "top-left": "Oben links",
        "top-center": "Oben Mitte",
        "top-right": "Oben rechts",
        "center-left": "Mitte links",
        center: "Mitte",
        "center-right": "Mitte rechts",
        "bottom-left": "Unten links",
        "bottom-center": "Unten Mitte",
        "bottom-right": "Unten rechts",
      },
      transparentOptionLabel: "Transparent",
      solidOptionLabel: "Vollfarbe",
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
      title: "Vorschau",
      subtitle: "Live-Canvas",
      playButton: "Vorschau starten",
      pauseButton: "Pausieren",
      resetButton: "Zurücksetzen",
      safeAreaOnButton: "Sicherheitsbereich an",
      safeAreaOffButton: "Sicherheitsbereich aus",
      currentReadoutLabel: "Aktuelle Anzeige",
    },
    exportPanel: {
      title: "Export",
      subtitle: "Ausgabezone",
      outputFormatTitle: "Ausgabeformat",
      pngSequenceLabel: "PNG Sequence",
      pngSequenceDescription:
        "Am zuverlässigsten für Schnittprogramme und transparente Übergabe.",
      webmLabel: "WebM (with alpha)",
      webmDescription:
        "Transparentes VP8-Video für OBS und Streamlabs. Als Medienquelle hinzufügen; der Hintergrund ist bereits entfernt.",
      vp9AlphaLabel: "WebM (VP9 + alpha)",
      vp9AlphaDescription:
        "Kompakteres transparentes Video für OBS und geprüfte VP9-Alpha-Workflows; die Editor-Unterstützung ist unterschiedlich.",
      hevcAlphaLabel: "MOV (HEVC + alpha)",
      hevcAlphaDescription: "Apple-friendly transparent video. Best on Safari and macOS.",
      fpsLabel: "FPS",
      fpsOptions: {
        24: "24 FPS",
        30: "30 FPS",
      },
      qualityLabel: "Qualität",
      launchNoteTitle: "Hinweis",
      launchNoteFallback:
        "Export bleibt im MVP local-first. Wenn ein Format im aktuellen Browser nicht unterstützt wird, leitet die UI zu PNG Sequence.",
      exportButtonIdle: "Asset exportieren",
      exportButtonBusy: "Export läuft...",
      exportStatusTitle: "Exportstatus",
      exportStatusIdle:
        "Leerlauf. Wähle ein Format und starte einen lokalen Export.",
      qualityOptions: {
        standard: "Standard",
        high: "Hoch",
      },
      advisoryMessages: {
        workerSupportError:
          "Dieser Browser kann keinen Hintergrund-Worker starten, daher ist lokaler Videoexport deaktiviert. Nutze PNG Sequence in einem modernen Desktop-Browser.",
        webmUnavailableError:
          "WebM export is not available in this browser (Safari before 17 has limited support). PNG sequence is the recommended path here.",
        vp9AlphaUnavailableError: "WebM VP9 + alpha is not available in this browser. Try Chrome, Edge, or Firefox 130+ for transparent video export.",
        hevcAlphaUnavailableError: "MOV HEVC + alpha needs Safari 17.4+ on macOS. Use WebM VP9 + alpha on other platforms.",
        webmRealtimeWarning:
          "WebM wird in Echtzeit aufgenommen. Lass diesen Tab sichtbar, bis der Download startet, da ein Tabwechsel oder Sperrbildschirm die Aufnahme stoppt.",
        heavyExportWarning:
          "Dieser Export wird voraussichtlich viel Speicher und CPU beanspruchen. Erwäge 720p, 30 Sekunden oder PNG Sequence, wenn der Browser ins Straucheln gerät.",
        pngSequenceInfo:
          "PNG Sequence ist der zuverlässigste Local-First-Handoff für Editoren, besonders wenn Transparenz wichtig ist.",
      vp9AlphaInfo:
        "WebM VP9 + Alpha ist ein kompaktes Transparenzformat für OBS und bereits geprüfte VP9-Alpha-Workflows.",
      hevcAlphaInfo:
        "MOV HEVC + Alpha ist auf einem kompatiblen Mac die empfohlene Direktausgabe für Final Cut Pro.",
      },
      runtimeMessages: {
        exportReadyTemplate: "Export bereit: {fileName}",
        preparingWebm: "Lokalen WebM-Export vorbereiten",
        preparingPngSequence: "Lokalen PNG-Sequence-Export vorbereiten",
        preparingAlphaVideo: "Preparing transparent video export",
        exportWorkerUnavailable:
          "Der Export-Worker ist in dieser Browser-Sitzung nicht verfügbar.",
        webmFailedUnexpectedly: "Der WebM-Export ist unerwartet fehlgeschlagen.",
        webmRecordingWarning:
          "Lass diesen Tab offen und sichtbar. Ein Tabwechsel oder gesperrter Bildschirm stoppt die WebM-Aufnahme.",
        webmBackgroundedError:
          "Die WebM-Aufnahme wurde gestoppt, weil dieser Tab ausgeblendet wurde. Lass diesen Tab sichtbar und versuche es erneut, oder wechsle zu PNG Sequence für schnelleren Export im Hintergrund.",
        switchToPngSequenceButton: "Zu PNG Sequence wechseln",
        alphaVideoFailedUnexpectedly: "Transparent video export failed unexpectedly.",
        pngSequenceFailedUnexpectedly:
          "Der PNG-Sequence-Export ist unerwartet fehlgeschlagen.",
      },
      png: {
        prepareTitle: "PNG-Sequenz vorbereiten",
        prepareIntro:
          "Du exportierst eine transparente PNG-Sequenz. Prüfe den Plan unten, bevor du wählst, wo die Frames gespeichert werden.",
        prepareSummaryTemplate:
          "{duration} s · {fps} fps · {frames} Frames · {width}×{height}",
        estimateTemplate:
          "Etwa {size} in {parts} ZIP-Teil(en), ungefähr {time} für den Export.",
        estimateUnknown:
          "Größen- und Zeitschätzung erscheinen, während der Export läuft.",
        sampleProgress:
          "Beispielframes werden gerendert, um Größe und Zeit zu schätzen…",
        longJobTitle: "Dieser Export dauert lange",
        longJobBody:
          "Frames werden Teil für Teil auf die Festplatte geschrieben, die ganze Sequenz liegt also nie im Speicher. Jeder ZIP-Teil muss vor dem Import entpackt und zusammengeführt werden.",
        saveFolderButton: "Ordner wählen und starten",
        saveFolderHint:
          "Der Browser fragt einmal nach Schreibzugriff. Darin wird ein Aufgabenordner angelegt, und fertige Teile bleiben auf der Festplatte.",
        opfsButton: "Im Browser erzeugen, Teile herunterladen",
        opfsHint:
          "Der Browser hält temporäre Dateien, bis du sie herunterlädst und bereinigst. Plane Platz für die temporäre Kopie, deine Downloads und die entpackten Frames ein.",
        continueButton: "In diesem Tab fortfahren",
        cancelPrepButton: "Vorbereitung abbrechen",
        adviceDesktopSafari:
          "Safari kann einen so großen Export nicht speichern — sein eingebauter Speicher ist voll, bevor er fertig ist. Nutze für einen so langen Timer Chrome oder Edge auf deinem Computer.",
        adviceMobile:
          "Nutze für einen so langen Timer einen Computer. Auf Smartphones und Tablets geht oft der Speicher aus, bevor der Export fertig ist.",
        capabilityMissing:
          "Dieser Browser kann keine Exportdateien speichern. Schließe andere Tabs dieser Seite und versuche es erneut, oder nutze Chrome auf deinem Computer.",
        longStorageMissing:
          "Dein Browser konnte keinen Ort zum Speichern der Frames anlegen. Gib Speicher frei oder nutze Chrome auf einem Computer und versuche es dann erneut.",
        runTitle: "PNG-Sequenz-Export",
        modeDirectory: "Speicherordner",
        modeBrowserStorage: "Im Browser gespeichert",
        modeMemory: "Im Speicher gehalten",
        runFramesTemplate: "Verarbeitete Frames",
        runCommittedTemplate: "Sicher gespeicherte Frames",
        runPartTemplate: "Aktueller Teil · gespeicherte Teile",
        runBytesTemplate: "Geschrieben",
        stoppingButton: "Wird gestoppt…",
        cancelButton: "Export abbrechen",
        cancelledMessage:
          "Export gestoppt. Fertige ZIP-Teile bleiben erhalten; setze beim zuletzt gespeicherten Teil fort.",
        resultTitle: "PNG-Export abgeschlossen",
        directorySavedTemplate:
          "{frames} Frames als {parts} ZIP-Teil(e) in {folder} gespeichert ({size}).",
        opfsPartsTitle:
          "{parts} ZIP-Teil(e), {size}. Lade jeden Teil herunter, solange er hier aufgeführt ist.",
        partDownloadButton: "Herunterladen",
        partRangeTemplate: "Frames {first}–{last} · {size}",
        mergeInstructionsTitle: "Vor dem Import",
        mergeInstructionsBody:
          "Entpacke alle Teile, verschiebe alle frame-*.png-Dateien in einen Ordner und importiere diesen Ordner als Bildsequenz mit den gewählten fps. Importiere die Teile nicht als einzelne Countdowns. Das erste ZIP enthält Konvertierungsskripte, die fehlende Frames prüfen.",
        autoDownloadNote:
          "Der Browser-Download wurde gestartet. Lass diesen Tab offen, bis er fertig ist.",
        openFolderHint: "Öffne den Ordner in deinem Dateimanager.",
        cleanupButton: "Temporäre Dateien löschen",
        recoveryTitle: "Unfertiger PNG-Export gefunden",
        recoveryBodyTemplate:
          "{frames} von {total} Frames sind über {parts} Teil(e) sicher gespeichert. Der unfertige Teil wird wiederholt.",
        restoreButton: "Export fortsetzen",
        authorizeButton: "Zugriff erlauben und fortfahren",
        selectFolderButton: "Exportordner auswählen",
        removeRecordButton: "Wiederherstellungseintrag entfernen",
        fontRequired:
          "Dieser Export nutzte eine eigene Schrift. Wähle dieselbe Schriftdatei, um fortzusetzen.",
        fontButton: "Schriftdatei auswählen",
        downloadFailed:
          "Der Download konnte nicht starten. Die fertigen Dateien sind oben weiter verfügbar; versuche es erneut.",
        errorTitle: "Problem beim PNG-Export",
        errorMessages: {
          pngStorageUnavailable:
            "Dieser Browser hat den lokalen Speicher blockiert, den PNG-Exporte brauchen. Nutze ein normales Chrome-Fenster auf dem Desktop.",
          pngDirectoryPermissionDenied:
            "Der Schreibzugriff auf den gewählten Ordner wurde nicht erteilt. Wähle den Ordner erneut und erlaube Schreiben; es wurde kein Export gestartet.",
          pngStorageFull:
            "Es ist nicht genug freier Speicher, um diesen PNG-Teil fertigzustellen. Gib Speicher frei und setze dann fort; gespeicherte Teile bleiben erhalten.",
          pngWriteFailed:
            "Das Speichern eines PNG-Teils ist fehlgeschlagen. Gespeicherte Teile bleiben erhalten; prüfe Ordner oder Speicher und setze fort.",
          pngZipValidationFailed:
            "Ein gespeicherter ZIP-Teil hat die Prüfung nicht bestanden. Er wird wiederholt; frühere Teile bleiben erhalten.",
          pngFrameTooLarge:
            "Ein einzelner PNG-Frame ist größer als das Limit pro Teil. Reduziere die Auflösung oder wähle einen einfacheren Stil.",
          pngMemoryLimitExceeded:
            "Dieser Export ist zu groß, um in diesem Browser fertig zu werden. Nutze Chrome auf deinem Computer und wähle „Speicherordner“, damit die Frames direkt auf die Festplatte geschrieben werden.",
          pngResumeVersionMismatch:
            "Der gespeicherte Export wurde mit anderen Einstellungen oder einer älteren Version erstellt. Er kann nicht fortgesetzt werden; starte einen neuen Export und behalte die vorhandenen Teile.",
          pngResumeFileMissing:
            "Ein gespeicherter ZIP-Teil fehlt oder wurde geändert. Dieser Teil wird wiederholt; wähle den Aufgabenordner erneut und setze fort.",
          pngLocked:
            "Dieser Export ist in einem anderen Tab geöffnet. Schließe den anderen Tab und versuche es erneut.",
          pngCheckpointFailed:
            "Dieser Browser kann keinen Fortschritt zum späteren Fortsetzen speichern. Nutze Chrome auf deinem Computer oder exportiere einen kürzeren Timer.",
          pngFailedUnexpectedly:
            "Der PNG-Export wurde unerwartet beendet. Gespeicherte Teile, falls vorhanden, bleiben erhalten; setze fort oder starte einen neuen Export.",
        },
      },
    },
  },
  seoSection: {
    notesEyebrow: "Tool-Hinweise",
    heading:
      "Eine Toolseite plus genau der Kontext, den man für den Einsatz braucht.",
    description:
      "Time Overlay ist ein Local-First-Generator. Stellen Sie oben Dauer, Stil, Position und Format ein; unten erfahren Sie, wie Transparenz erhalten bleibt und was vor dem Produktionseinsatz geprüft werden sollte.",
    exportFormatsTitle: "Exportformate",
    exportFormatsPngText:
      "PNG Sequence ist der verlässlichste lokale Export, wenn transparente Overlays oder editorfreundliche Assets gefragt sind.",
    exportFormatsWebmText:
      "WebM ist als browsernativer Komfortpfad verfügbar, wenn die aktuelle Umgebung ihn stabil unterstützt.",
    workflowEyebrow: "So funktioniert es",
    workflowHeading: "So funktioniert der Export eines Overlay-Timers",
    workflowSteps: [
      {
        title: "Countdown-Dauer und Layout festlegen",
        body:
          "Starte im Generator oben. Wähle die Gesamtdauer, entscheide dich für ein sauberes Uhr-Layout und platziere das Overlay dort, wo es über Gameplay, Produktaufnahmen oder Talking-Head-Szenen gut lesbar bleibt.",
      },
      {
        title: "Einen Timer-Stil für dein Footage wählen",
        body:
          "Passe Typografie, Kontrast, Größe und Position so an, dass der Countdown bewusst gestaltet wirkt statt aufgeklebt. Die stärksten Overlay-Timer arbeiten meist mit klaren Ziffern, stabilem Rhythmus und genug Abstand zum Bildrand.",
      },
      {
        title: "Das passende Format für deinen Editor exportieren",
        body:
          "Nutze PNG Sequence, wenn du den sichersten transparenten Asset-Workflow brauchst, oder WebM, wenn für deinen Schnitt ein leichter lokaler Videofile genügt.",
      },
    ],
    usageEyebrow: "Anwendung",
    usageHeading: "So nutzt du Time Overlay",
    usageNotes: [
      "Öffne den Generator, stelle die Timer-Länge ein und prüfe die Vorschau, bevor du irgendetwas exportierst.",
      "Nutze PNG Sequence für transparente Overlays in CapCut, Premiere Pro, Final Cut Pro, DaVinci Resolve oder jedem Workflow, der lieber mit Bild-Assets arbeitet.",
      "Nutze WebM, wenn du einen schnellen Browser-Export für Mockups, Rough Cuts oder leichte Social-Edits brauchst.",
      "Halte den Timer kurz, kontrastreich und fern von Untertiteln oder Gesichtsausschnitten, damit er auf Mobilgeräten lesbar bleibt.",
    ],
    usageCta: {
      beforeFirstLink: "Starte im ",
      firstLinkLabel: "Live-Generator",
      betweenLinks: "und nutze den ",
      secondLinkLabel: "Export-Guide",
      afterSecondLink:
        "darunter, wenn du zwischen transparenten Frames und Browser-Videoausgabe abwägst.",
    },
    aboutEyebrow: "Über",
    aboutHeading: "Über Time Overlay",
    aboutPoints: [
      "Time Overlay ist ein Local-First-Overlay-Timer-Generator für Creator, die Countdown-Grafiken brauchen, ohne Material an einen entfernten Render-Service hochzuladen.",
      "Der Generator verbindet Bedienelemente, Exporthinweise und Fehlerbehebung, damit Sie das Asset erstellen und korrekt an eine andere Anwendung übergeben können.",
      "Die Anleitungen trennen dokumentierte Unterstützung von praktischen Empfehlungen, nennen geprüfte Quellen und zeigen das letzte Prüfdatum, damit sich Kompatibilitätsangaben später nachvollziehen lassen.",
    ],
    aboutCta: {
      beforeLink:
        "Wenn du zuerst die praktischen Einwände klären willst, springe zum ",
      linkLabel: "Overlay-Timer-FAQ",
      afterLink: ".",
    },
    faqTitle: "FAQ",
    faqSubtitle: "Overlay-Timer Grundlagen",
    faqItems: [
      {
        question: "Wie füge ich einem Video einen Overlay-Timer hinzu?",
        answer:
          "Stelle Dauer und Stil im Generator oben ein und exportiere dann. Wähle PNG Sequence für den zuverlässigsten transparenten Overlay-Timer oder WebM für eine einzelne transparente Videodatei und lege sie als Ebene über dein Footage in CapCut, Premiere Pro, Final Cut Pro, DaVinci Resolve oder OBS.",
      },
      {
        question:
          "Kann ich einen transparenten Overlay-Timer für OBS oder Twitch erstellen?",
        answer:
          "Ja. Exportieren Sie WebM mit Alpha und fügen Sie es in OBS oder Streamlabs als Medienquelle hinzu. Der Hintergrund ist bereits entfernt. Twitch unterstützt Twitch Studio seit dem 30. Mai 2024 nicht mehr.",
      },
      {
        question:
          "Was ist der Unterschied zwischen einem Overlay-Timer und einem Countdown-Overlay?",
        answer:
          "Meist ist es dasselbe: ein Overlay-Timer, der über deinem Video von einer festgelegten Dauer auf null herunterzählt. Dieses Tool erstellt einen Countdown-Overlay-Timer, also lege die Gesamtsekunden fest, wähle ein Anzeigeformat wie MM:SS und exportiere ihn für deinen Editor.",
      },
      {
        question: "Kann ich einen Overlay-Timer mit Transparenz exportieren?",
        answer:
          "Ja. Der sicherste Local-First-Weg ist PNG Sequence, weil Schnittprogramme bildbasierte transparente Assets zuverlässiger verarbeiten als komprimierte Video-Workflows. WebM ist verfügbar, wenn der Browser es unterstützt, aber bei Transparenz bleibt PNG Sequence meist die robusteste Übergabe.",
      },
      {
        question: "Welches Exportformat sollte ich zuerst wählen?",
        answer:
          "Starte mit PNG Sequence, wenn du die stabilste Übergabe in Schnittprogramme willst, besonders fürs Compositing über Realmaterial. Nimm WebM, wenn du einen leichteren lokalen Videoexport brauchst und dein Browser den Weg sauber unterstützt.",
      },
      {
        question: "Wird dieses Tool auf dem Server gerendert?",
        answer:
          "Nein. Das Kernerlebnis ist local-first. Vorschau und Export laufen auf dem Gerät der Nutzer, sodass sich die Startseite wie ein echtes Tool anfühlt statt wie eine entfernte Render-Warteschlange.",
      },
      {
        question: "Welcher Timer-Stil ist im Video am besten lesbar?",
        answer:
          "Einfache Ziffern mit starkem Kontrast funktionieren meist am besten. Monospace-Zahlen, zurückhaltendes Glow und saubere Eckplatzierung sind über unruhigem Footage besser lesbar als dekorative Timer-Skins.",
      },
      {
        question:
          "Kann ich das für TikTok, YouTube und Editoren wie CapCut oder Premiere nutzen?",
        answer:
          "Ja, aber der Übergabepfad variiert. Short-Form- und Editor-Workflows profitieren oft von transparenten oder bildsequenzbasierten Exports; schneller lokaler WebM-Export passt, wenn nur ein leichtes Asset nötig ist.",
      },
    ],
  },
} satisfies RootPageContent;

export default deRootPageContent;
