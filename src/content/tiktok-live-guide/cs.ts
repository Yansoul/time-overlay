import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.cs;
const tool = streamToolUiLabels.cs;

export const csTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Jak přidat odpočet do TikTok LIVE (LIVE Studio)",
  description:
    "Přidejte do TikTok LIVE průhledný časovač: zkopírujte odkaz na výšku 9:16, vložte ho do LIVE Studia a nastavte velikost 1080 x 1920.",
  eyebrow: "Návod pro TikTok LIVE",
  h1: "Jak přidat odpočet do TikTok LIVE",
  intro: `Vyberte časovač na výšku 9:16, nastavte čas a zkopírujte odkaz. V TikTok LIVE Studiu klikněte na „${studio.addSource}“, zvolte „${studio.link}“ a vložte ho. Zapněte „${studio.customResolution}“ a zadejte 1080 do pole W a 1920 do pole H.`,
  ctaLabel: "Vytvořit odpočet pro TikTok LIVE",
  ctaNote: "Zdarma, bez vodoznaku. Otevře se v 1080 x 1920 s průhledným pozadím.",
  reviewedLabel: "Názvy tlačítek ověřeny v LIVE Studiu 1.41.2 dne",
  cardLabel: "Jak přidat odpočet do TikTok LIVE",
  imageAlt:
    "Časovač Time Overlay v rozlišení 1080 x 1920 s odpočtem 05:00 v náhledu a odkazem připraveným ke zkopírování",
  imageCaption: `Tlačítko výše otevře tuto stránku. Nastavte čas a klikněte na „${tool.copyButton}“.`,
  studioHeading: "Přidejte odpočet v TikTok LIVE Studiu",
  studioIntro: "Abyste mohli vysílat, musí mít váš účet TikTok přístup k LIVE.",
  studioAccessLinkLabel: "Požádat o přístup k LIVE",
  studioSteps: [
    {
      title: "Zkopírujte odkaz na časovač na výšku",
      body: `Na stránce časovače zkontrolujte, že „${tool.resolutionLabel}“ je 1080x1920. Vyberte přednastavený čas, nebo zadejte vlastní minuty a sekundy. V části „${tool.endBehaviorLabel}“ zvolte, co diváci uvidí na konci, a klikněte na „${tool.copyButton}“.`,
    },
    {
      title: "Otevřete scénu na výšku",
      body: `V části se scénami v LIVE Studiu přepněte na „${studio.portrait}“. Vyberte svou scénu, nebo klikněte na „${studio.addScene}“ a vytvořte novou.`,
    },
    {
      title: "Přidejte časovač jako odkaz",
      body: `Pod scénou klikněte na „${studio.addSource}“ a zvolte „${studio.link}“. Vložte odkaz na časovač do pole „${studio.link}“.`,
    },
    {
      title: "Nastavte velikost 1080 x 1920",
      body: `Zapněte „${studio.customResolution}“. Zadejte 1080 do pole W a 1920 do pole H. Kliknutím na „${studio.preview}“ časovač zkontrolujte a pak přidejte zdroj do scény.`,
    },
    {
      title: "Umístěte časovač a zkontrolujte vzhled na telefonu",
      body: `Přetáhněte časovač na vhodné místo nad kameru nebo hru. Otevřete „${studio.mobileView}“ a ověřte, že komentáře a Dárky nezakrývají číslice.`,
    },
    {
      title: "Spusťte odpočet, až budete připraveni",
      body: `Odpočet začne hned po načtení odkazu. Chcete-li začít znovu od začátku, vyberte zdroj s časovačem a klikněte na „${studio.reload}“. Pokud má čas běžet i při zobrazení jiné scény, zapněte v nastavení zdroje „${studio.keepActive}“.`,
    },
  ],
  choiceHeading: "Odpočet v LIVE Studiu, nebo Time Overlay?",
  choiceItems: [
    {
      title: `Zdroj „${studio.countdown}“ v LIVE Studiu`,
      body: `LIVE Studio má vlastní zdroj „${studio.countdown}“. Hodí se, když časovač potřebujete jen v LIVE Studiu. Použijte ho také, pokud mají diváci přidávat čas pomocí Dárků: v položce „${studio.countdownMode}“ zvolte „${studio.extendable}“.`,
    },
    {
      title: "Time Overlay",
      body: "Time Overlay zvolte, když se vám líbí některý z jeho stylů, chcete průhledné rozvržení 1080 x 1920 nebo chcete stejný odkaz použít i v OBS. Sami také určíte, co se stane na nule: čas zůstane na 00:00, časovač zmizí, zobrazí se zpráva nebo odpočet začne znovu. Time Overlay se řídí jen hodinami, takže Dárky v něm čas nepřidávají.",
    },
  ],
  obsHeading: "Přidejte odpočet přes OBS",
  obsIntro: "Tento postup použijte, pokud na TikTok vysíláte z OBS Studia.",
  obsSteps: [
    {
      title: "Nastavte plátno na výšku",
      body: `V OBS otevřete ${obs.settings} > ${obs.video}. Nastavte „${obs.baseResolution}“ a „${obs.outputResolution}“ na 1080x1920.`,
    },
    {
      title: "Přidejte zdroj Prohlížeč",
      body: `V panelu „${obs.sources}“ klikněte na + a zvolte „${obs.browser}“. Vložte odkaz a nastavte „${obs.width}“ na 1080 a „${obs.height}“ na 1920. Má-li odpočet začít znovu při každém otevření scény, zapněte „${obs.refreshOnActive}“.`,
    },
    {
      title: "Propojte OBS s TikTokem",
      body: `Pokud vám účet TikTok nabízí URL serveru a klíč streamu, otevřete v OBS ${obs.settings} > ${obs.stream}, zvolte „${obs.custom}“ a vložte obojí. Klíč nikomu neukazujte.`,
    },
  ],
  phoneHeading: "Když vysíláte z telefonu",
  phoneParagraphs: [
    `Nápověda TikToku popisuje zdroj „${studio.link}“ v LIVE Studiu, které běží na počítači. Natáčet přesto můžete telefonem: v LIVE Studiu klikněte na „${studio.addSource}“ a zvolte „${studio.phoneCamera}“. Na telefonu otevřete TikTok, přejděte na ${studio.sharePath} a naskenujte QR kód. Pak přidejte časovač navrch jako zdroj „${studio.link}“.`,
    `Pokud vysíláte jen z mobilní aplikace, otevřete odkaz na časovač na druhém telefonu, tabletu nebo notebooku a umístěte jeho obrazovku do záběru. Než odkaz zkopírujete, nastavte „${tool.backgroundLabel}“ na „${tool.solidLabel}“, aby byly číslice na kameře dobře čitelné.`,
  ],
  faqHeading: "Časté otázky",
  faqItems: [
    {
      question: "Proč se odpočet v LIVE Studiu nezobrazuje?",
      answer: `Nejprve otevřete odkaz v prohlížeči. Pokud se tam časovač zobrazí, vyberte zdroj v LIVE Studiu a klikněte na „${studio.reload}“. Zkontrolujte také, že jste vložili celý odkaz a že je časovač v seznamu zdrojů nad kamerou nebo hrou.`,
    },
    {
      question: "Proč není pozadí průhledné?",
      answer: `Nastavte „${tool.backgroundLabel}“ na „${tool.transparentLabel}“, zkopírujte odkaz znovu a nahraďte ten starý. Pozadí je uložené v odkazu. Některé styly mají linky, rámeček nebo jemný odstín jako součást vzhledu. Center Mono zobrazuje jen číslice. Pokud je ve vysílání vidět šachovnice, vložili jste adresu náhledu. Použijte tlačítko „${tool.copyButton}“.`,
    },
    {
      question: "Proč je časovač oříznutý nebo moc malý?",
      answer: `LIVE Studio otevírá odkaz v 800 x 600, dokud nezapnete „${studio.customResolution}“. Zapněte ho a zadejte 1080 do pole W a 1920 do pole H. Pokud oříznuté okraje vidí jen diváci, otevřete „${studio.screenAdaptation}“ a zvolte „${studio.fitToScreen}“ místo „${studio.fillScreen}“.`,
    },
    {
      question: "Co se stane, když odpočet dojde na nulu?",
      answer: `Zvolíte to v části „${tool.endBehaviorLabel}“, než odkaz zkopírujete: „${tool.endHold}“, „${tool.endHide}“, „${tool.endMessage}“ nebo „${tool.endLoop}“. Chcete-li stejný odpočet spustit znovu, klikněte u zdroje na „${studio.reload}“.`,
    },
    {
      question: "Můžu změnit čas, když už je časovač přidaný?",
      answer:
        "Ano. Na stránce časovače nastavte nový čas, zkopírujte nový odkaz a v nastavení zdroje jím nahraďte ten starý. Každý odkaz má vlastní čas a styl.",
    },
    {
      question: "Umí časovač odpočítávat do konkrétního času?",
      answer: `Ano. Na stránce časovače zvolte „${tool.modeUntil}“ a nastavte datum a čas. Zbývající čas je správný i po opětovném načtení zdroje.`,
    },
  ],
  sourcesHeading: "Oficiální nápověda",
  sourcesIntro: "Názvy v nabídkách se mohou změnit, když TikTok nebo OBS aktualizuje aplikaci.",
  relatedHeading: "Další časovače",
};
