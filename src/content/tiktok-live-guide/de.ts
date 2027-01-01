import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.de;
const tool = streamToolUiLabels.de;

export const deTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "TikTok LIVE Timer einbauen: Countdown in LIVE Studio",
  description:
    "So bekommst du einen transparenten Countdown in dein TikTok LIVE: Link im Format 9:16 kopieren, in LIVE Studio einfügen, Größe auf 1080 x 1920 stellen.",
  eyebrow: "TikTok LIVE Anleitung",
  h1: "TikTok LIVE Timer einbauen: So fügst du einen Countdown hinzu",
  intro: `Wähle den vertikalen Timer im Format 9:16, stell die Zeit ein und kopiere den Live-Link. Klick in TikTok LIVE Studio auf „${studio.addSource}“, wähle „${studio.link}“ und füge ihn ein. Schalte „${studio.customResolution}“ ein und gib bei W 1080 und bei H 1920 ein.`,
  ctaLabel: "Countdown für TikTok LIVE erstellen",
  ctaNote:
    "Kostenlos, ohne Wasserzeichen. Öffnet sich in 1080 x 1920 mit transparentem Hintergrund.",
  reviewedLabel: "Namen der Schaltflächen mit LIVE Studio 1.41.2 abgeglichen am",
  cardLabel: "TikTok LIVE Timer einbauen: Anleitung für LIVE Studio",
  imageAlt:
    "Time Overlay Timer in 1080 x 1920 mit einem Countdown von 05:00 in der Vorschau und dem Live-Link zum Kopieren",
  imageCaption: `Der Button oben öffnet diese Seite. Stell die Zeit ein und klick auf „${tool.copyButton}“.`,
  studioHeading: "Countdown in TikTok LIVE Studio hinzufügen",
  studioIntro: "Damit du live gehen kannst, braucht dein TikTok-Konto LIVE-Zugang.",
  studioAccessLinkLabel: "LIVE-Zugang beantragen",
  studioSteps: [
    {
      title: "Link des vertikalen Timers kopieren",
      body: `Prüfe auf der Timer-Seite, ob bei „${tool.resolutionLabel}“ 1080x1920 steht. Wähle eine Schnellauswahl oder gib eigene Minuten und Sekunden ein. Leg unter „${tool.endBehaviorLabel}“ fest, was bei null zu sehen ist, und klick auf „${tool.copyButton}“.`,
    },
    {
      title: "Szene im Hochformat öffnen",
      body: `Wechsle im Szenenbereich von LIVE Studio zu „${studio.portrait}“. Wähle deine Szene aus oder klick auf „${studio.addScene}“, um eine neue anzulegen.`,
    },
    {
      title: "Timer als Link hinzufügen",
      body: `Klick unter der Szene auf „${studio.addSource}“ und wähle „${studio.link}“. Füge den Timer-Link in das Feld „${studio.link}“ ein.`,
    },
    {
      title: "Größe auf 1080 x 1920 stellen",
      body: `Schalte „${studio.customResolution}“ ein. Gib bei W 1080 und bei H 1920 ein. Prüfe den Timer mit „${studio.preview}“ und füge die Quelle dann zur Szene hinzu.`,
    },
    {
      title: "Timer platzieren und Handyansicht prüfen",
      body: `Zieh den Timer an die gewünschte Stelle, über deine Kamera oder dein Spiel. Öffne die „${studio.mobileView}“ und prüfe, ob Kommentare und Geschenke die Zahlen frei lassen.`,
    },
    {
      title: "Countdown starten, wenn du so weit bist",
      body: `Der Countdown läuft los, sobald der Link geladen ist. Um von vorn zu beginnen, wähle die Timer-Quelle aus und klick auf „${studio.reload}“. Soll er weiterlaufen, während du eine andere Szene zeigst, schalte in den Einstellungen der Quelle „${studio.keepActive}“ ein.`,
    },
  ],
  choiceHeading: "Countdown von LIVE Studio oder Time Overlay?",
  choiceItems: [
    {
      title: `Die Quelle „${studio.countdown}“ in LIVE Studio`,
      body: `LIVE Studio hat eine eigene Quelle namens „${studio.countdown}“. Sie passt gut, wenn du den Timer nur in LIVE Studio brauchst. Nimm sie auch, wenn Zuschauer mit Geschenken Zeit hinzufügen sollen: Stell dafür „${studio.countdownMode}“ auf „${studio.extendable}“.`,
    },
    {
      title: "Time Overlay",
      body: "Nimm Time Overlay, wenn dir einer der Stile gefällt, du ein transparentes Layout in 1080 x 1920 willst oder denselben Link auch in OBS nutzen möchtest. Du bestimmst auch, was bei null passiert: bei 00:00 bleiben, ausblenden, einen Text zeigen oder neu starten. Time Overlay richtet sich nur nach der Uhr, Geschenke verlängern die Zeit also nicht.",
    },
  ],
  obsHeading: "Countdown mit OBS hinzufügen",
  obsIntro: "Dieser Weg passt, wenn du aus OBS Studio auf TikTok streamst.",
  obsSteps: [
    {
      title: "Leinwand ins Hochformat bringen",
      body: `Öffne in OBS ${obs.settings} > ${obs.video}. Stell „${obs.baseResolution}“ und „${obs.outputResolution}“ auf 1080x1920.`,
    },
    {
      title: "Browserquelle hinzufügen",
      body: `Klick unter „${obs.sources}“ auf + und wähle „${obs.browser}“. Füge den Timer-Link ein und stell „${obs.width}“ auf 1080 und „${obs.height}“ auf 1920. Soll der Countdown bei jedem Öffnen der Szene neu starten, schalte „${obs.refreshOnActive}“ ein.`,
    },
    {
      title: "OBS mit TikTok verbinden",
      body: `Wenn dein TikTok-Konto dir eine Server-URL und einen Streamschlüssel anzeigt, öffne in OBS ${obs.settings} > ${obs.stream}, wähle „${obs.custom}“ und füge beides ein. Gib den Schlüssel nicht weiter.`,
    },
  ],
  phoneHeading: "Mit dem Handy live gehen",
  phoneParagraphs: [
    `Die TikTok-Hilfe beschreibt die Quelle „${studio.link}“ für LIVE Studio, und das läuft auf dem Computer. Filmen kannst du trotzdem mit dem Handy: Klick in LIVE Studio auf „${studio.addSource}“ und wähle „${studio.phoneCamera}“. Öffne auf dem Handy TikTok, geh zu ${studio.sharePath} und scanne den QR-Code. Leg dann den Timer als Quelle „${studio.link}“ darüber.`,
    `Wenn du nur mit der Handy-App live gehst, öffne den Timer-Link auf einem zweiten Handy, Tablet oder Laptop und stell den Bildschirm mit ins Bild. Wähle vor dem Kopieren bei „${tool.backgroundLabel}“ die Option „${tool.solidLabel}“, damit die Zahlen vor der Kamera gut lesbar sind.`,
  ],
  faqHeading: "Häufige Fragen",
  faqItems: [
    {
      question: "Warum wird mein Countdown in LIVE Studio nicht angezeigt?",
      answer: `Öffne den Link zuerst in einem Browser. Wenn der Timer dort erscheint, wähle die Quelle in LIVE Studio aus und klick auf „${studio.reload}“. Prüfe auch, ob du den ganzen Link eingefügt hast und ob der Timer in der Quellenliste über Kamera oder Spiel liegt.`,
    },
    {
      question: "Warum ist der Hintergrund nicht transparent?",
      answer: `Stell „${tool.backgroundLabel}“ auf „${tool.transparentLabel}“, kopiere den Link noch einmal und ersetze den alten. Der Hintergrund ist im Link gespeichert. Manche Stile haben Linien, einen Rahmen oder eine leichte Tönung, das gehört zum Design. Center Mono zeigt nur die Zahlen. Wenn in deinem LIVE ein Schachbrettmuster zu sehen ist, hast du die Adresse der Vorschau eingefügt. Nutze den Button „${tool.copyButton}“.`,
    },
    {
      question: "Warum ist der Timer abgeschnitten oder zu klein?",
      answer: `LIVE Studio öffnet den Link in 800 x 600, bis du „${studio.customResolution}“ einschaltest. Schalte es ein und gib bei W 1080 und bei H 1920 ein. Wenn nur bei den Zuschauern die Seiten fehlen, öffne „${studio.screenAdaptation}“ und wähle „${studio.fitToScreen}“ statt „${studio.fillScreen}“.`,
    },
    {
      question: "Was passiert, wenn der Countdown bei null ist?",
      answer: `Das legst du vor dem Kopieren unter „${tool.endBehaviorLabel}“ fest: „${tool.endHold}“, „${tool.endHide}“, „${tool.endMessage}“ oder „${tool.endLoop}“. Um denselben Countdown noch einmal laufen zu lassen, klick bei der Quelle auf „${studio.reload}“.`,
    },
    {
      question: "Kann ich die Zeit später noch ändern?",
      answer:
        "Ja. Stell die neue Zeit auf der Timer-Seite ein, kopiere den neuen Link und ersetze damit den alten in den Einstellungen der Quelle. Jeder Link behält seine eigene Zeit und seinen Stil.",
    },
    {
      question: "Kann der Timer bis zu einer genauen Uhrzeit laufen?",
      answer: `Ja. Wähle auf der Timer-Seite „${tool.modeUntil}“ und stell Datum und Uhrzeit ein. Die Restzeit stimmt auch nach dem Neuladen der Quelle.`,
    },
  ],
  sourcesHeading: "Offizielle Hilfeseiten",
  sourcesIntro: "Menünamen können sich mit Updates von TikTok oder OBS ändern.",
  relatedHeading: "Weitere Timer",
};
