import type { StreamToolPageCopy } from "@/content/stream-tools/types";

export type TierBLocale = "de" | "sv" | "zh-hans" | "nl" | "fr";

export const tierBStreamToolPages: Record<
  TierBLocale,
  { obs: StreamToolPageCopy; stream: StreamToolPageCopy }
> = {
  de: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "B",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS Timer | transparenter Countdown für den Stream",
      description:
        "Erstelle in Sekunden einen transparenten OBS Timer als Browserquelle. Dauer wählen, Link kopieren und ohne Greenscreen direkt in OBS Studio einbinden.",
      h1: "OBS Timer",
      heroLead:
        "Dauer wählen, transparente Vorschau prüfen und den Browser-Quellen-Link direkt in OBS Studio einfügen. Kein Videoexport und kein Chroma Key nötig.",
      showVisualSetup: true,
      setupHeading: "In 3 Schritten als OBS Browserquelle einbinden",
      setupSteps: [
        {
          title: "1. Dauer wählen und Link kopieren",
          body: "Wähle 2m, 5m, 10m, 15m oder eine eigene Zeit. Stil und transparenter Hintergrund bleiben direkt im Link gespeichert.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS Timer Vorschau und Link-Kopierleiste",
        },
        {
          title: "2. Browserquelle in OBS Studio hinzufügen",
          body: "Klicke unter Quellen auf +, wähle Browser, füge die URL ein und stelle Breite und Höhe auf deine Szene ein (z. B. 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Browserquellen-Einstellungen mit URL und 1920x1080",
        },
        {
          title: "3. Direkt transparent live gehen",
          body: "Der Countdown liegt sauber ohne schwarzen Hintergrund über deiner Szene. Aktiviere das automatische Aktualisieren beim Szenenwechsel für frische Starts.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparenter Countdown über einer OBS Stream-Szene",
        },
      ],
      bodyHeading: "Transparenter Timer für OBS ohne Plugin",
      bodyParagraphs: [
        "Dieser OBS Timer läuft direkt als Browserquelle in OBS Studio und spart dir den Export einzelner Videodateien. Ob 5-Minuten-Startbildschirm, Pause oder Countdown bis zu einer festen Uhrzeit: Der Countdown für OBS rendert mit echtem transparentem Hintergrund, bleibt bei Stream-Bitraten scharf lesbar und startet auf Wunsch bei jedem Szenenwechsel automatisch neu.",
      ],
      relatedHeading: "Weitere Tools für deinen Stream",
      otherToolLabel: "Timer für Stream (OBS, Twitch & TikTok LIVE)",
      guideLabel: "OBS Browser-Quellen-Anleitung ansehen",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Kompletten PNG- und WebM-Generator öffnen",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "B",
      defaultTemplateId: "twitch-neon",
      title: "Timer für Stream | transparenter Countdown für OBS",
      description:
        "Kostenloser Timer für Stream mit transparentem Hintergrund für OBS Studio, Twitch, YouTube Live und TikTok LIVE. Link kopieren und sofort live schalten.",
      h1: "Timer für Stream",
      heroLead:
        "Transparentes Countdown-Overlay für OBS Studio, Twitch, YouTube Live und TikTok LIVE. Wähle 16:9 oder 9:16 und kopiere deinen Live-Link.",
      showVisualSetup: false,
      setupHeading: "In 3 Schritten im Stream einrichten",
      setupSteps: [
        {
          title: "1. Format und Zeit wählen",
          body: "Nutze 1920x1080 für Twitch und YouTube oder Vertical Stream (1080x1920) für TikTok LIVE.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Stream-Timer konfigurieren und Link kopieren",
        },
        {
          title: "2. Link als Browserquelle einfügen",
          body: "Füge die kopierte URL in OBS, Streamlabs oder TikTok LIVE Studio als Browserquelle hinzu.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Browserquelle mit Live-Timer-Link einrichten",
        },
        {
          title: "3. Transparent über jeder Szene nutzen",
          body: "Der Timer liegt ohne Greenscreen sauber über Webcam, Gameplay oder Pausenbildschirm.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparenter Stream-Timer in einer Live-Szene",
        },
      ],
      bodyHeading: "Flexibler Countdown für Stream-Szenen",
      bodyParagraphs: [
        "Mit diesem Timer für Stream erstellst du im Handumdrehen einen klaren Countdown für Stream-Starts, Pausen oder Challenges auf Twitch, YouTube und TikTok LIVE. Alle Einstellungen sitzen im Browser-Quellen-Link, sodass dein Stream-Timer ohne Anmeldung, ohne Chroma Key und im passenden 16:9- oder 9:16-Format sofort einsatzbereit ist.",
      ],
      relatedHeading: "Weitere Tools und Anleitungen",
      otherToolLabel: "OBS Timer (3-Schritte-Setup für OBS)",
      guideLabel: "Twitch-Overlay-Guide lesen",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Kompletten PNG- und WebM-Generator öffnen",
    },
  },
  sv: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "B",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS-timer | transparent nedräkning för din stream",
      description:
        "Skapa en transparent OBS-timer på några sekunder. Välj tid, kopiera Browser Source-länken och lägg in en tydlig nedräkning i OBS Studio utan chroma key.",
      h1: "OBS-timer",
      heroLead:
        "Välj tid, förhandsgranska den transparenta bakgrunden och kopiera din Browser Source-länk direkt till OBS Studio. Ingen videoexport behövs.",
      showVisualSetup: true,
      setupHeading: "Lägg till din OBS-timer i 3 steg",
      setupSteps: [
        {
          title: "1. Välj tid och kopiera länken",
          body: "Använd snabbvalen 2m, 5m, 10m, 15m eller ange egen tid. Stil och transparent bakgrund sparas i länken.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS-timer förhandsvisning och kopiera länk",
        },
        {
          title: "2. Lägg till Browser Source i OBS Studio",
          body: "Klicka på + under Källor i OBS, välj Webbläsare, klistra in URL och ställ in bredd och höjd (t.ex. 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Browser Source-inställningar med URL och 1920x1080",
        },
        {
          title: "3. Gå live med transparent bakgrund",
          body: "Nedräkningen visas direkt över din scen utan grön skärm. Kryssa i uppdatering vid scenbyte om timern ska starta om automatiskt.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparent nedräkning över en live-scen i OBS",
        },
      ],
      bodyHeading: "Snabb timer för stream i OBS Studio",
      bodyParagraphs: [
        "Den här OBS-timern körs direkt i en vanlig Browser Source i OBS Studio utan plugins eller videoexport. Du får en skarp och transparent nedräkning för startskärmar, pauser eller utmaningar, och kan när som helst byta till uppräkning eller ett fast klockslag genom att kopiera en ny länk.",
      ],
      relatedHeading: "Fler verktyg för din stream",
      otherToolLabel: "Stream-timer (OBS, Twitch & TikTok LIVE)",
      guideLabel: "Läs guiden för OBS Browser Source",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Öppna hela PNG- och WebM-generatorn",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "B",
      defaultTemplateId: "twitch-neon",
      title: "Stream-timer | transparent nedräkning för OBS",
      description:
        "Gratis stream-timer med transparent bakgrund för OBS, Twitch, YouTube Live och TikTok LIVE. Anpassa din nedräkning och kopiera länken direkt.",
      h1: "Stream-timer",
      heroLead:
        "Bygg en transparent nedräkning för stream i 16:9 eller stående 9:16 och klistra in länken i OBS Studio, Streamlabs eller TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "Kom igång på 3 steg",
      setupSteps: [
        {
          title: "1. Välj format och tid",
          body: "Välj 1920x1080 för Twitch och YouTube eller Vertical Stream (1080x1920) för TikTok LIVE.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Anpassa stream-timer och kopiera live-länk",
        },
        {
          title: "2. Klistra in i Browser Source",
          body: "Lägg till en webbläsarkälla i OBS eller TikTok LIVE Studio och ange rätt storlek.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Browser Source-fönster med timerlänk",
        },
        {
          title: "3. Lägg över vilken scen som helst",
          body: "Den transparenta bakgrunden gör att siffrorna sitter rent över kamera och spel.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparent stream-timer i direktsändning",
        },
      ],
      bodyHeading: "Nedräkning för stream på alla plattformar",
      bodyParagraphs: [
        "En tydlig stream-timer håller tittarna kvar under startskärmar och korta pauser på Twitch, YouTube och TikTok LIVE. Med äkta transparens och stöd för både liggande och stående format får du en ren nedräkning för stream som fungerar direkt via Browser Source utan inloggning.",
      ],
      relatedHeading: "Relaterade verktyg och guider",
      otherToolLabel: "OBS-timer (3-stegsguide för OBS)",
      guideLabel: "Läs guiden om transparent Twitch-overlay",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Öppna hela PNG- och WebM-generatorn",
    },
  },
  "zh-hans": {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "B",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS 倒计时｜透明背景倒计时，浏览器源直接用",
      description:
        "免费在线 OBS 倒计时工具，默认透明背景，选好时长一键复制浏览器源链接粘贴进 OBS Studio 即可使用，无需插件与绿幕抠像。",
      h1: "OBS 倒计时",
      heroLead:
        "选好时长、预览透明效果，一键复制 OBS 浏览器源链接直接上屏。不用导出视频文件，也不用装插件或设色键。",
      showVisualSetup: true,
      setupHeading: "3 步把 OBS 倒计时添加到场景",
      setupSteps: [
        {
          title: "1. 选择时长并复制链接",
          body: "点击 2m、5m、10m、15m 快捷预设或输入自定义时长，所有样式与透明背景参数都会保存在实时链接中。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS 倒计时透明预览与一键复制链接界面",
        },
        {
          title: "2. 在 OBS 添加浏览器源并粘贴 URL",
          body: "在 OBS「来源」点击「+」→「浏览器」，粘贴链接，并将宽度和高度设为与你的画布一致（例如 1920 x 1080）。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Studio 浏览器源属性设置界面示意图",
        },
        {
          title: "3. 透明背景直接开播",
          body: "倒计时直接透明叠在游戏或摄像头画面上。勾选「场景激活时刷新浏览器」，每次切回该场景都会自动重新开始计时。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "透明背景倒计时叠加在 OBS 直播画面上",
        },
      ],
      bodyHeading: "免导出的透明 OBS 计时器与直播倒计时方案",
      bodyParagraphs: [
        "这款 OBS 倒计时工具通过 OBS Studio 内置浏览器源直接运行，默认透明背景且采用等宽数字，适合开播前等待、中场休息、抽奖和计时挑战。你可以自由切换倒计时、倒计时到指定时刻或正计时，并在结束时显示自定义提示文案，无需每次改时间都重新导出视频。",
      ],
      relatedHeading: "继续配置你的直播间",
      otherToolLabel: "直播倒计时（适配 OBS、Twitch 与 TikTok LIVE）",
      guideLabel: "查看 OBS 浏览器源 3 步详细教程",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "打开完整 PNG 序列 / WebM 视频导出生成器",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "B",
      defaultTemplateId: "twitch-neon",
      title: "直播倒计时｜透明背景计时器，OBS 与 TikTok LIVE 直接用",
      description:
        "透明背景实时直播倒计时工具，支持横屏 16:9 与竖屏 9:16，一键复制浏览器源链接即可用于 OBS、Twitch、YouTube 与 TikTok LIVE。",
      h1: "直播倒计时",
      heroLead:
        "支持 16:9 横屏与 9:16 竖屏直播的透明直播计时器，选好时长复制链接即可粘贴进 OBS Studio、Streamlabs 或 TikTok LIVE Studio。",
      showVisualSetup: false,
      setupHeading: "3 步上线直播倒计时",
      setupSteps: [
        {
          title: "1. 选择画布比例与时间",
          body: "横屏直播选 1920x1080，TikTok LIVE 竖屏选 Vertical Stream（1080x1920），再选 2 到 15 分钟。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "配置直播倒计时并复制实时链接",
        },
        {
          title: "2. 粘贴到直播软件浏览器源",
          body: "在 OBS、Streamlabs 或 TikTok LIVE Studio 中新建浏览器源并粘贴链接。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "在直播软件浏览器源中粘贴链接和尺寸",
        },
        {
          title: "3. 透明叠加在直播画面上",
          body: "无需绿幕抠像，即可清晰叠在摄像头、待机图或游戏画面上方。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "直播画面上的透明倒计时叠加层",
        },
      ],
      bodyHeading: "适用于多平台的透明直播计时器",
      bodyParagraphs: [
        "无论是在 OBS、Twitch、YouTube 还是 TikTok LIVE 开播，这款直播倒计时都能帮你快速做好开播预热、中场休息和限时互动。所有样式与结束文案都保存在浏览器源链接里，兼顾横竖屏清晰度，也能随时跳转到完整工具导出透明 PNG 或 WebM 素材。",
      ],
      relatedHeading: "相关直播工具与指南",
      otherToolLabel: "OBS 倒计时（3 步 OBS 浏览器源配置）",
      guideLabel: "阅读 Twitch 与 Streamlabs 透明叠加指南",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "打开完整 PNG 序列 / WebM 视频导出生成器",
    },
  },
  nl: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "B",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS-timer | transparante aftelling voor je stream",
      description:
        "Maak binnen enkele seconden een transparante OBS-timer met Browser Source-link. Kies een duur, kopieer de URL en voeg hem zonder chroma key toe in OBS.",
      h1: "OBS-timer",
      heroLead:
        "Kies je tijd, bekijk het transparante voorbeeld en kopieer direct een live Browser Source-link voor OBS Studio. Geen video-export en geen greenscreen nodig.",
      showVisualSetup: true,
      setupHeading: "Voeg je OBS-timer toe in 3 stappen",
      setupSteps: [
        {
          title: "1. Kies een duur en kopieer de link",
          body: "Selecteer 2m, 5m, 10m, 15m of een eigen tijd. Alle stijl- en transparantie-instellingen zitten direct in de link.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS-timer voorbeeld en knop om link te kopiëren",
        },
        {
          title: "2. Voeg een Browser Source toe in OBS Studio",
          body: "Klik bij Bronnen op +, kies Browser, plak de URL en stel breedte en hoogte in op je canvas (bijvoorbeeld 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Browser Source eigenschappen met URL en 1920x1080",
        },
        {
          title: "3. Ga live met transparante achtergrond",
          body: "De aftelling zweeft zonder zwart vlak over je webcam of game. Vink vernieuwen bij scène-activatie aan om automatisch opnieuw te starten.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparante OBS-timer over een livestream-scène",
        },
      ],
      bodyHeading: "Transparante timer voor stream in OBS Studio",
      bodyParagraphs: [
        "Met deze OBS-timer zet je zonder plugins of video-exports een strakke aftelling in je start- of pauzescherm. De timer voor stream werkt direct via een OBS Browser Source met echte transparantie, vaste cijferbreedte en keuze uit aftellen, tellen tot een tijdstip of optellen vanaf 00:00.",
      ],
      relatedHeading: "Meer tools voor je stream",
      otherToolLabel: "Stream timer (OBS, Twitch & TikTok LIVE)",
      guideLabel: "Lees de OBS Browser Source-handleiding",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Open de volledige PNG- en WebM-generator",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "B",
      defaultTemplateId: "twitch-neon",
      title: "Stream timer | transparante aftelling voor OBS",
      description:
        "Gratis transparante stream timer voor OBS, Twitch, YouTube Live en TikTok LIVE. Pas je aftelklok voor stream aan en kopieer direct je Browser Source-link.",
      h1: "Stream timer",
      heroLead:
        "Stel een transparante aftelklok voor stream in voor 16:9 of verticaal 9:16 en plak de live link in OBS Studio, Streamlabs of TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "In 3 stappen live in je uitzending",
      setupSteps: [
        {
          title: "1. Kies formaat en tijd",
          body: "Gebruik 1920x1080 voor Twitch en YouTube of Vertical Stream (1080x1920) voor TikTok LIVE.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Stream timer instellen en link kopiëren",
        },
        {
          title: "2. Plak de link als Browser Source",
          body: "Voeg de URL toe in OBS, Streamlabs of TikTok LIVE Studio en vul het juiste formaat in.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Browser Source instellen met stream timer URL",
        },
        {
          title: "3. Plaats transparant over je scène",
          body: "Zonder chroma key direct leesbaar over camera, gameplay of pauzescherm.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparante stream timer op een livestream",
        },
      ],
      bodyHeading: "Eén aftelklok voor stream op Twitch, OBS en TikTok LIVE",
      bodyParagraphs: [
        "Deze stream timer geeft kijkers meteen duidelijkheid bij je startscherm, pauze of uitdaging. Doordat je met een directe Browser Source-link werkt, past de aftelklok voor stream net zo makkelijk in OBS en Twitch als in verticale TikTok LIVE-uitzendingen zonder extra software.",
      ],
      relatedHeading: "Gerelateerde tools en gidsen",
      otherToolLabel: "OBS-timer (3-stappen OBS setup)",
      guideLabel: "Lees de Twitch transparante overlay-gids",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Open de volledige PNG- en WebM-generator",
    },
  },
  fr: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "B",
      defaultTemplateId: "obs-starting-soon",
      title: "Minuteur OBS | compte à rebours transparent avec lien",
      description:
        "Créez un minuteur OBS transparent en quelques secondes. Choisissez la durée, copiez le lien Source Navigateur et ajoutez-le dans OBS sans fond vert.",
      h1: "Minuteur OBS",
      heroLead:
        "Réglez votre durée, vérifiez l'aperçu transparent et copiez le lien Source Navigateur pour OBS Studio. Sans export vidéo, sans plugin et sans chroma key.",
      showVisualSetup: true,
      setupHeading: "Ajouter votre minuteur OBS en 3 étapes",
      setupSteps: [
        {
          title: "1. Choisissez la durée et copiez le lien",
          body: "Sélectionnez 2m, 5m, 10m, 15m ou une durée personnalisée. Le style et le fond transparent sont enregistrés dans le lien.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Aperçu transparent du minuteur OBS et bouton de copie du lien",
        },
        {
          title: "2. Ajoutez une Source Navigateur dans OBS Studio",
          body: "Dans Sources, cliquez sur +, choisissez Navigateur, collez l'URL et indiquez la largeur et la hauteur de votre scène (ex. 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Propriétés de Source Navigateur OBS avec URL et dimensions 1920x1080",
        },
        {
          title: "3. Passez en direct sur fond transparent",
          body: "Le compte à rebours s'affiche sans cadre noir sur votre scène. Cochez l'actualisation à l'activation de la scène pour qu'il redémarre tout seul.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Compte à rebours transparent affiché sur une scène OBS",
        },
      ],
      bodyHeading: "Un minuteur pour OBS et chronomètre OBS prêt en un clic",
      bodyParagraphs: [
        "Ce minuteur OBS fonctionne directement via une Source Navigateur d'OBS Studio, sans exporter de fichier vidéo à chaque changement d'horaire. Que vous ayez besoin d'un compte à rebours d'attente, d'une pause ou d'un chronomètre OBS qui compte à partir de 00:00, le fond reste réellement transparent et les chiffres restent nets à l'écran.",
      ],
      relatedHeading: "Autres outils pour votre live",
      otherToolLabel: "Minuteur pour stream (OBS, Twitch & TikTok LIVE)",
      guideLabel: "Lire le tutoriel Source Navigateur OBS",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Ouvrir le générateur complet PNG et WebM",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "B",
      defaultTemplateId: "twitch-neon",
      title: "Minuteur pour stream | compte à rebours transparent OBS",
      description:
        "Minuteur pour stream gratuit à fond transparent pour OBS, Twitch, YouTube Live et TikTok LIVE. Copiez votre lien Source Navigateur en un clic.",
      h1: "Minuteur pour stream",
      heroLead:
        "Créez un compte à rebours stream transparent en 16:9 ou vertical 9:16 et collez le lien dans OBS Studio, Streamlabs ou TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "Installer votre minuteur pour stream en 3 étapes",
      setupSteps: [
        {
          title: "1. Réglez le format et le temps",
          body: "Prenez 1920x1080 pour Twitch et YouTube, ou Vertical Stream (1080x1920) pour TikTok LIVE.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Configuration du minuteur pour stream et copie du lien",
        },
        {
          title: "2. Collez le lien dans une Source Navigateur",
          body: "Ajoutez la source dans OBS, Streamlabs ou TikTok LIVE Studio avec les dimensions affichées.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Fenêtre de Source Navigateur avec l'URL du minuteur",
        },
        {
          title: "3. Superposez proprement sur votre scène",
          body: "L'arrière-plan transparent se place directement au-dessus de votre caméra ou de votre jeu.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Compte à rebours transparent affiché sur un stream",
        },
      ],
      bodyHeading: "Minuteur Twitch et compte à rebours stream sans fond vert",
      bodyParagraphs: [
        "Conçu pour lancer un live, gérer une pause ou rythmer un défi, ce minuteur pour stream s'intègre par simple lien dans OBS, Twitch et TikTok LIVE. Vous gardez un compte à rebours stream transparent, lisible sur ordinateur comme sur mobile et modifiable à la volée sans inscription.",
      ],
      relatedHeading: "Outils et guides associés",
      otherToolLabel: "Minuteur OBS (installation OBS en 3 étapes)",
      guideLabel: "Lire le guide d'overlay transparent pour Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Ouvrir le générateur complet PNG et WebM",
    },
  },
};
