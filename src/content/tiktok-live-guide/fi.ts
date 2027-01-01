import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.fi;
const tool = streamToolUiLabels.fi;

export const fiTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Ajastin TikTok LIVEen: lisää lähtölaskenta LIVE Studiossa",
  description:
    "Lisää läpinäkyvä lähtölaskenta TikTok LIVE -lähetykseen: kopioi 9:16-pystyajastimen linkki, lisää se LIVE Studioon ja aseta kooksi 1080 x 1920.",
  eyebrow: "TikTok LIVE -opas",
  h1: "Näin lisäät ajastimen TikTok LIVE -lähetykseen",
  intro: `Valitse 9:16-pystyajastin, aseta aika ja kopioi linkki. Napsauta TikTok LIVE Studiossa ”${studio.addSource}”, valitse ”${studio.link}” ja liitä linkki. Ota ”${studio.customResolution}” käyttöön ja kirjoita kohtaan W 1080 ja kohtaan H 1920.`,
  ctaLabel: "Luo lähtölaskenta TikTok LIVEen",
  ctaNote: "Ilmainen, ei vesileimaa. Avautuu koossa 1080 x 1920 läpinäkyvällä taustalla.",
  reviewedLabel: "Painikkeiden nimet tarkistettu LIVE Studion versiosta 1.41.2, päiväys",
  cardLabel: "Näin lisäät ajastimen TikTok LIVE -lähetykseen",
  imageAlt:
    "Time Overlayn ajastin koossa 1080 x 1920: esikatselussa lähtölaskenta 05:00 ja linkki valmiina kopioitavaksi",
  imageCaption: `Yllä oleva painike avaa tämän sivun. Aseta aika ja napsauta ”${tool.copyButton}”.`,
  studioHeading: "Lisää lähtölaskenta TikTok LIVE Studiossa",
  studioIntro: "TikTok-tililläsi on oltava LIVE-käyttöoikeus, ennen kuin voit aloittaa lähetyksen.",
  studioAccessLinkLabel: "Hae LIVE-käyttöoikeutta",
  studioSteps: [
    {
      title: "Kopioi pystyajastimen linkki",
      body: `Tarkista ajastinsivulla, että ”${tool.resolutionLabel}” on 1080x1920. Valitse valmis aika tai kirjoita omat minuutit ja sekunnit. Valitse kohdasta ”${tool.endBehaviorLabel}”, mitä katsojat näkevät ajan loputtua, ja napsauta ”${tool.copyButton}”.`,
    },
    {
      title: "Avaa pystysuuntainen kohtaus",
      body: `Valitse LIVE Studion kohtauksista ”${studio.portrait}”. Valitse oma kohtauksesi tai luo uusi napsauttamalla ”${studio.addScene}”.`,
    },
    {
      title: "Lisää ajastin linkkinä",
      body: `Napsauta kohtauksen alla ”${studio.addSource}” ja valitse ”${studio.link}”. Liitä ajastimen linkki kenttään ”${studio.link}”.`,
    },
    {
      title: "Aseta kooksi 1080 x 1920",
      body: `Ota ”${studio.customResolution}” käyttöön. Kirjoita kohtaan W 1080 ja kohtaan H 1920. Tarkista ajastin painikkeella ”${studio.preview}” ja lisää lähde kohtaukseen.`,
    },
    {
      title: "Sijoita ajastin ja tarkista näkymä puhelimessa",
      body: `Vedä ajastin haluamaasi kohtaan kameran tai pelin päälle. Avaa ”${studio.mobileView}” ja varmista, etteivät kommentit ja Lahjat peitä numeroita.`,
    },
    {
      title: "Käynnistä lähtölaskenta, kun olet valmis",
      body: `Lähtölaskenta alkaa heti, kun linkki on latautunut. Aloita alusta valitsemalla ajastimen lähde ja napsauttamalla ”${studio.reload}”. Jos haluat ajan kuluvan myös toisen kohtauksen aikana, ota lähteen asetuksista käyttöön ”${studio.keepActive}”.`,
    },
  ],
  choiceHeading: "LIVE Studion laskuri vai Time Overlay?",
  choiceItems: [
    {
      title: `LIVE Studion lähde ”${studio.countdown}”`,
      body: `LIVE Studiossa on oma lähde nimeltä ”${studio.countdown}”. Se sopii hyvin, jos tarvitset ajastinta vain LIVE Studiossa. Käytä sitä myös, jos haluat katsojien lisäävän aikaa Lahjoilla: valitse kohdassa ”${studio.countdownMode}” vaihtoehto ”${studio.extendable}”.`,
    },
    {
      title: "Time Overlay",
      body: "Valitse Time Overlay, jos pidät jostakin sen tyylistä, haluat läpinäkyvän 1080 x 1920 -asettelun tai aiot käyttää samaa linkkiä OBS:ssä. Päätät myös, mitä nollassa tapahtuu: aika jää lukemaan 00:00, ajastin piiloutuu, näkyviin tulee viesti tai laskenta alkaa alusta. Time Overlay seuraa vain kelloa, joten Lahjat eivät lisää siihen aikaa.",
    },
  ],
  obsHeading: "Lisää lähtölaskenta OBS:llä",
  obsIntro: "Käytä tätä tapaa, jos lähetät TikTokiin OBS Studiosta.",
  obsSteps: [
    {
      title: "Tee piirtoalueesta pystysuuntainen",
      body: `Avaa OBS:ssä ${obs.settings} > ${obs.video}. Aseta ”${obs.baseResolution}” ja ”${obs.outputResolution}” arvoon 1080x1920.`,
    },
    {
      title: "Lisää selainlähde",
      body: `Napsauta kohdassa ”${obs.sources}” plusmerkkiä (+) ja valitse ”${obs.browser}”. Liitä ajastimen linkki ja aseta ”${obs.width}” arvoon 1080 ja ”${obs.height}” arvoon 1920. Jos haluat laskennan alkavan alusta aina, kun avaat näkymän, ota käyttöön ”${obs.refreshOnActive}”.`,
    },
    {
      title: "Yhdistä OBS TikTokiin",
      body: `Jos TikTok-tilisi antaa palvelimen URL-osoitteen ja lähetysavaimen, avaa OBS:ssä ${obs.settings} > ${obs.stream}, valitse ”${obs.custom}” ja liitä molemmat. Älä näytä lähetysavainta kenellekään.`,
    },
  ],
  phoneHeading: "Live-lähetys puhelimella",
  phoneParagraphs: [
    `TikTokin ohjeissa lähde ”${studio.link}” kuvataan LIVE Studiossa, joka toimii tietokoneella. Voit silti kuvata puhelimella: napsauta LIVE Studiossa ”${studio.addSource}” ja valitse ”${studio.phoneCamera}”. Avaa puhelimessa TikTok, siirry kohtaan ${studio.sharePath} ja skannaa QR-koodi. Lisää sitten ajastin päällimmäiseksi lähteenä ”${studio.link}”.`,
    `Jos lähetät pelkällä puhelinsovelluksella, avaa ajastimen linkki toisella puhelimella, tabletilla tai kannettavalla ja aseta sen näyttö kuvaan. Valitse ennen linkin kopiointia kohdassa ”${tool.backgroundLabel}” vaihtoehto ”${tool.solidLabel}”, jotta numerot erottuvat kamerassa hyvin.`,
  ],
  faqHeading: "Usein kysyttyä",
  faqItems: [
    {
      question: "Miksi lähtölaskenta ei näy LIVE Studiossa?",
      answer: `Avaa linkki ensin selaimessa. Jos ajastin näkyy siellä, valitse lähde LIVE Studiossa ja napsauta ”${studio.reload}”. Tarkista myös, että liitit koko linkin ja että ajastin on lähdeluettelossa kameran tai pelin yläpuolella.`,
    },
    {
      question: "Miksi tausta ei ole läpinäkyvä?",
      answer: `Valitse kohdassa ”${tool.backgroundLabel}” vaihtoehto ”${tool.transparentLabel}”, kopioi linkki uudelleen ja korvaa vanha. Tausta tallentuu linkkiin. Joissakin tyyleissä viivat, kehys tai kevyt sävy kuuluvat ulkoasuun. Center Mono näyttää vain numerot. Jos lähetyksessä näkyy ruudukko, liitit esikatselun osoitteen. Käytä painiketta ”${tool.copyButton}”.`,
    },
    {
      question: "Miksi ajastin rajautuu tai on liian pieni?",
      answer: `LIVE Studio avaa linkin koossa 800 x 600, kunnes otat käyttöön asetuksen ”${studio.customResolution}”. Ota se käyttöön ja kirjoita kohtaan W 1080 ja kohtaan H 1920. Jos reunat puuttuvat vain katsojilta, avaa ”${studio.screenAdaptation}” ja valitse ”${studio.fitToScreen}” vaihtoehdon ”${studio.fillScreen}” sijaan.`,
    },
    {
      question: "Mitä tapahtuu, kun lähtölaskenta päättyy?",
      answer: `Valitset sen kohdassa ”${tool.endBehaviorLabel}” ennen linkin kopiointia: ”${tool.endHold}”, ”${tool.endHide}”, ”${tool.endMessage}” tai ”${tool.endLoop}”. Jos haluat saman laskennan uudelleen, napsauta lähteen painiketta ”${studio.reload}”.`,
    },
    {
      question: "Voinko muuttaa aikaa ajastimen lisäämisen jälkeen?",
      answer:
        "Kyllä. Aseta uusi aika ajastinsivulla, kopioi uusi linkki ja liitä se vanhan tilalle lähteen asetuksissa. Jokainen linkki säilyttää oman aikansa ja tyylinsä.",
    },
    {
      question: "Voiko ajastimen asettaa laskemaan tiettyyn kellonaikaan?",
      answer: `Kyllä. Valitse ajastinsivulla ”${tool.modeUntil}” ja aseta päivä ja kellonaika. Jäljellä oleva aika pysyy oikeana, vaikka lataat lähteen uudelleen.`,
    },
  ],
  sourcesHeading: "Viralliset ohjesivut",
  sourcesIntro: "Valikoiden nimet voivat muuttua, kun TikTok tai OBS päivittää sovellustaan.",
  relatedHeading: "Muita ajastimia",
};
