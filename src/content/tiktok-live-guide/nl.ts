import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.nl;
const tool = streamToolUiLabels.nl;

export const nlTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Countdown timer toevoegen aan TikTok LIVE (LIVE Studio)",
  description:
    "Zet een transparante countdown timer in je TikTok LIVE: kopieer de verticale 9:16-link, voeg hem toe in LIVE Studio en stel 1080 x 1920 in.",
  eyebrow: "TikTok LIVE-uitleg",
  h1: "Zo voeg je een countdown timer toe aan TikTok LIVE",
  intro: `Kies de verticale 9:16-timer, stel de tijd in en kopieer de link. Klik in TikTok LIVE Studio op '${studio.addSource}', kies '${studio.link}' en plak hem. Zet '${studio.customResolution}' aan en vul 1080 in bij W en 1920 bij H.`,
  ctaLabel: "Maak een countdown voor TikTok LIVE",
  ctaNote:
    "Gratis, zonder watermerk. Opent in 1080 x 1920 met een transparante achtergrond.",
  reviewedLabel: "Knopnamen gecontroleerd in LIVE Studio 1.41.2 op",
  cardLabel: "Countdown timer toevoegen aan TikTok LIVE",
  imageAlt:
    "Time Overlay-timer in 1080 x 1920 met een countdown van 05:00 in het voorbeeld en de link klaar om te kopiëren",
  imageCaption: `De knop hierboven opent deze pagina. Stel de tijd in en klik op '${tool.copyButton}'.`,
  studioHeading: "De countdown toevoegen in TikTok LIVE Studio",
  studioIntro: "Je TikTok-account heeft LIVE-toegang nodig voordat je live kunt gaan.",
  studioAccessLinkLabel: "LIVE-toegang aanvragen",
  studioSteps: [
    {
      title: "Kopieer de link van je verticale timer",
      body: `Controleer op de timerpagina of '${tool.resolutionLabel}' op 1080x1920 staat. Kies een snelle tijd of typ zelf minuten en seconden. Kies bij '${tool.endBehaviorLabel}' wat kijkers zien als de tijd om is en klik op '${tool.copyButton}'.`,
    },
    {
      title: "Open een staande scène",
      body: `Ga in LIVE Studio bij de scènes naar '${studio.portrait}'. Selecteer je scène of klik op '${studio.addScene}' om er een te maken.`,
    },
    {
      title: "Voeg de timer toe als link",
      body: `Klik onder de scène op '${studio.addSource}' en kies '${studio.link}'. Plak de timerlink in het veld '${studio.link}'.`,
    },
    {
      title: "Stel het formaat in op 1080 x 1920",
      body: `Zet '${studio.customResolution}' aan. Vul 1080 in bij W en 1920 bij H. Klik op '${studio.preview}' om de timer te bekijken en voeg de bron daarna toe aan je scène.`,
    },
    {
      title: "Zet de timer op zijn plek en check de weergave op een telefoon",
      body: `Sleep de timer naar de juiste plek, boven je camera of game. Open '${studio.mobileView}' om te zien of reacties en Cadeaus de cijfers niet bedekken.`,
    },
    {
      title: "Start de countdown wanneer je klaar bent",
      body: `De countdown begint zodra de link is geladen. Wil je opnieuw beginnen, selecteer dan de timerbron en klik op '${studio.reload}'. Moet hij doorlopen terwijl je een andere scène toont, zet dan '${studio.keepActive}' aan in de instellingen van de bron.`,
    },
  ],
  choiceHeading: "De countdown van LIVE Studio of Time Overlay?",
  choiceItems: [
    {
      title: `De bron '${studio.countdown}' in LIVE Studio`,
      body: `LIVE Studio heeft een eigen bron met de naam '${studio.countdown}'. Die is handig als je de timer alleen in LIVE Studio nodig hebt. Gebruik hem ook als kijkers met Cadeaus tijd moeten kunnen toevoegen: zet '${studio.countdownMode}' op '${studio.extendable}'.`,
    },
    {
      title: "Time Overlay",
      body: "Kies Time Overlay als je een van de stijlen mooi vindt, een transparante indeling van 1080 x 1920 wilt of dezelfde link ook in OBS wilt gebruiken. Je bepaalt ook wat er bij nul gebeurt: op 00:00 blijven staan, verdwijnen, een bericht tonen of opnieuw beginnen. Time Overlay volgt alleen de klok, dus Cadeaus voegen er geen tijd aan toe.",
    },
  ],
  obsHeading: "De countdown toevoegen met OBS",
  obsIntro: "Gebruik deze manier als je vanuit OBS Studio naar TikTok streamt.",
  obsSteps: [
    {
      title: "Zet het canvas verticaal",
      body: `Open in OBS ${obs.settings} > ${obs.video}. Zet '${obs.baseResolution}' en '${obs.outputResolution}' op 1080x1920.`,
    },
    {
      title: "Voeg een browserbron toe",
      body: `Klik bij '${obs.sources}' op + en kies '${obs.browser}'. Plak de timerlink en zet '${obs.width}' op 1080 en '${obs.height}' op 1920. Moet de countdown opnieuw beginnen zodra je de scène opent, zet dan '${obs.refreshOnActive}' aan.`,
    },
    {
      title: "Verbind OBS met TikTok",
      body: `Krijg je in je TikTok-account een server-URL en streamsleutel, open dan ${obs.settings} > ${obs.stream} in OBS, kies '${obs.custom}' en plak ze allebei. Deel de streamsleutel met niemand.`,
    },
  ],
  phoneHeading: "Live gaan met je telefoon",
  phoneParagraphs: [
    `De hulppagina's van TikTok beschrijven de bron '${studio.link}' in LIVE Studio, en dat draait op een computer. Filmen kan gewoon met je telefoon: klik in LIVE Studio op '${studio.addSource}' en kies '${studio.phoneCamera}'. Open TikTok op je telefoon, ga naar ${studio.sharePath} en scan de QR-code. Zet de timer er daarna bovenop als bron '${studio.link}'.`,
    `Ga je alleen met de app op je telefoon live, open de timerlink dan op een tweede telefoon, tablet of laptop en zet dat scherm in beeld. Zet '${tool.backgroundLabel}' op '${tool.solidLabel}' voordat je de link kopieert, zodat de cijfers goed leesbaar zijn op camera.`,
  ],
  faqHeading: "Veelgestelde vragen",
  faqItems: [
    {
      question: "Waarom zie ik mijn countdown niet in LIVE Studio?",
      answer: `Open de link eerst in een browser. Zie je de timer daar wel, selecteer dan de bron in LIVE Studio en klik op '${studio.reload}'. Controleer ook of je de hele link hebt geplakt en of de timer in de bronnenlijst boven je camera of game staat.`,
    },
    {
      question: "Waarom is de achtergrond niet transparant?",
      answer: `Zet '${tool.backgroundLabel}' op '${tool.transparentLabel}', kopieer de link opnieuw en vervang de oude. De achtergrond zit in de link. Sommige stijlen hebben lijnen, een kader of een lichte tint, dat hoort bij het ontwerp. Center Mono toont alleen de cijfers. Zie je een dambordpatroon in je LIVE, dan heb je het adres van het voorbeeld geplakt. Gebruik de knop '${tool.copyButton}'.`,
    },
    {
      question: "Waarom is de timer afgesneden of te klein?",
      answer: `LIVE Studio opent een link in 800 x 600 totdat je '${studio.customResolution}' aanzet. Zet het aan en vul 1080 in bij W en 1920 bij H. Zien alleen kijkers dat de zijkanten wegvallen, open dan '${studio.screenAdaptation}' en kies '${studio.fitToScreen}' in plaats van '${studio.fillScreen}'.`,
    },
    {
      question: "Wat gebeurt er als de countdown op nul staat?",
      answer: `Dat kies je bij '${tool.endBehaviorLabel}' voordat je de link kopieert: '${tool.endHold}', '${tool.endHide}', '${tool.endMessage}' of '${tool.endLoop}'. Wil je dezelfde countdown nog een keer, klik dan bij de bron op '${studio.reload}'.`,
    },
    {
      question: "Kan ik de tijd later nog aanpassen?",
      answer:
        "Ja. Stel de nieuwe tijd in op de timerpagina, kopieer de nieuwe link en plak die over de oude in de instellingen van de bron. Elke link bewaart zijn eigen tijd en stijl.",
    },
    {
      question: "Kan de timer aftellen tot een exact tijdstip?",
      answer: `Ja. Kies '${tool.modeUntil}' op de timerpagina en stel datum en tijd in. De resterende tijd klopt ook nadat je de bron opnieuw hebt geladen.`,
    },
  ],
  sourcesHeading: "Officiële hulppagina's",
  sourcesIntro: "Menunamen kunnen veranderen als TikTok of OBS de app bijwerkt.",
  relatedHeading: "Andere timers",
};
