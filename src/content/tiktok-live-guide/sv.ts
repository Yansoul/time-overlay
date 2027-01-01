import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.sv;
const tool = streamToolUiLabels.sv;

export const svTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Lägg till en countdown timer i TikTok LIVE (LIVE Studio)",
  description:
    "Få en transparent nedräkning i din TikTok LIVE: kopiera den stående 9:16-länken, lägg till den i LIVE Studio och ställ in 1080 x 1920.",
  eyebrow: "Guide för TikTok LIVE",
  h1: "Så lägger du till en nedräkning i TikTok LIVE",
  intro: `Välj den stående 9:16-timern, ställ in tiden och kopiera länken. Klicka på ”${studio.addSource}” i TikTok LIVE Studio, välj ”${studio.link}” och klistra in den. Slå på ”${studio.customResolution}” och skriv 1080 vid W och 1920 vid H.`,
  ctaLabel: "Skapa en nedräkning för TikTok LIVE",
  ctaNote: "Gratis, utan vattenstämpel. Öppnas i 1080 x 1920 med transparent bakgrund.",
  reviewedLabel: "Knapparnas namn kontrollerade i LIVE Studio 1.41.2 den",
  cardLabel: "Lägg till en nedräkning i TikTok LIVE",
  imageAlt:
    "Time Overlays timer i 1080 x 1920 med en nedräkning från 05:00 i förhandsvisningen och länken redo att kopieras",
  imageCaption: `Knappen ovan öppnar den här sidan. Ställ in tiden och klicka på ”${tool.copyButton}”.`,
  studioHeading: "Lägg till nedräkningen i TikTok LIVE Studio",
  studioIntro: "Ditt TikTok-konto måste ha LIVE-åtkomst innan du kan sända.",
  studioAccessLinkLabel: "Ansök om LIVE-åtkomst",
  studioSteps: [
    {
      title: "Kopiera länken till den stående timern",
      body: `Kontrollera att ”${tool.resolutionLabel}” är 1080x1920 på timersidan. Välj en snabbtid eller skriv egna minuter och sekunder. Välj under ”${tool.endBehaviorLabel}” vad tittarna ska se på slutet och klicka på ”${tool.copyButton}”.`,
    },
    {
      title: "Öppna en stående scen",
      body: `Byt till ”${studio.portrait}” bland scenerna i LIVE Studio. Välj din scen eller klicka på ”${studio.addScene}” för att skapa en.`,
    },
    {
      title: "Lägg till timern som en länk",
      body: `Klicka på ”${studio.addSource}” under scenen och välj ”${studio.link}”. Klistra in timerlänken i fältet ”${studio.link}”.`,
    },
    {
      title: "Ställ in storleken 1080 x 1920",
      body: `Slå på ”${studio.customResolution}”. Skriv 1080 vid W och 1920 vid H. Klicka på ”${studio.preview}” för att kontrollera timern och lägg sedan till källan i scenen.`,
    },
    {
      title: "Placera timern och kontrollera mobilvyn",
      body: `Dra timern dit du vill ha den, ovanför kameran eller spelet. Öppna ”${studio.mobileView}” och se till att kommentarer och Presenter inte täcker siffrorna.`,
    },
    {
      title: "Starta nedräkningen när du är redo",
      body: `Nedräkningen börjar så fort länken har laddats. Markera timerkällan och klicka på ”${studio.reload}” för att börja om från början. Slå på ”${studio.keepActive}” i källans inställningar om den ska fortsätta medan du visar en annan scen.`,
    },
  ],
  choiceHeading: "LIVE Studios nedräkning eller Time Overlay?",
  choiceItems: [
    {
      title: `Källan ”${studio.countdown}” i LIVE Studio`,
      body: `LIVE Studio har en egen källa som heter ”${studio.countdown}”. Den passar bra om du bara behöver timern i LIVE Studio. Använd den också om tittarna ska kunna lägga till tid med Presenter: ställ in ”${studio.countdownMode}” på ”${studio.extendable}”.`,
    },
    {
      title: "Time Overlay",
      body: "Välj Time Overlay om du gillar någon av stilarna, vill ha en transparent layout i 1080 x 1920 eller vill använda samma länk i OBS. Du bestämmer också vad som händer på noll: stanna på 00:00, försvinna, visa en text eller börja om. Time Overlay följer bara klockan, så Presenter lägger inte till någon tid.",
    },
  ],
  obsHeading: "Lägg till nedräkningen med OBS",
  obsIntro: "Använd det här sättet om du sänder till TikTok från OBS Studio.",
  obsSteps: [
    {
      title: "Gör arbetsytan stående",
      body: `Öppna ${obs.settings} > ${obs.video} i OBS. Ställ in ”${obs.baseResolution}” och ”${obs.outputResolution}” på 1080x1920.`,
    },
    {
      title: "Lägg till en webbläsarkälla",
      body: `Klicka på + under ”${obs.sources}” och välj ”${obs.browser}”. Klistra in timerlänken och ställ in ”${obs.width}” på 1080 och ”${obs.height}” på 1920. Slå på ”${obs.refreshOnActive}” om nedräkningen ska börja om varje gång du öppnar scenen.`,
    },
    {
      title: "Anslut OBS till TikTok",
      body: `Om ditt TikTok-konto ger dig en server-URL och en streamnyckel öppnar du ${obs.settings} > ${obs.stream} i OBS, väljer ”${obs.custom}” och klistrar in båda. Visa aldrig nyckeln för någon.`,
    },
  ],
  phoneHeading: "Sända live med mobilen",
  phoneParagraphs: [
    `TikToks hjälpsidor beskriver källan ”${studio.link}” i LIVE Studio, som körs på en dator. Du kan ändå filma med mobilen: klicka på ”${studio.addSource}” i LIVE Studio och välj ”${studio.phoneCamera}”. Öppna TikTok i mobilen, gå till ${studio.sharePath} och skanna QR-koden. Lägg sedan timern ovanpå som källan ”${studio.link}”.`,
    `Om du bara sänder från mobilappen kan du öppna timerlänken på en annan mobil, surfplatta eller laptop och ha den skärmen med i bild. Ställ in ”${tool.backgroundLabel}” på ”${tool.solidLabel}” innan du kopierar länken, så blir siffrorna lätta att läsa i kameran.`,
  ],
  faqHeading: "Vanliga frågor",
  faqItems: [
    {
      question: "Varför syns inte nedräkningen i LIVE Studio?",
      answer: `Öppna först länken i en webbläsare. Om timern syns där markerar du källan i LIVE Studio och klickar på ”${studio.reload}”. Kontrollera också att du har klistrat in hela länken och att timern ligger ovanför kameran eller spelet i källistan.`,
    },
    {
      question: "Varför är bakgrunden inte transparent?",
      answer: `Ställ in ”${tool.backgroundLabel}” på ”${tool.transparentLabel}”, kopiera länken igen och byt ut den gamla. Bakgrunden sparas i länken. Vissa stilar har linjer, en ram eller en svag ton som en del av designen. Center Mono visar bara siffrorna. Om du ser ett rutmönster i din LIVE har du klistrat in adressen till förhandsvisningen. Använd knappen ”${tool.copyButton}”.`,
    },
    {
      question: "Varför är timern beskuren eller för liten?",
      answer: `LIVE Studio öppnar länken i 800 x 600 tills du slår på ”${studio.customResolution}”. Slå på det och skriv 1080 vid W och 1920 vid H. Om det bara är tittarna som ser beskurna sidor öppnar du ”${studio.screenAdaptation}” och väljer ”${studio.fitToScreen}” i stället för ”${studio.fillScreen}”.`,
    },
    {
      question: "Vad händer när nedräkningen når noll?",
      answer: `Det väljer du under ”${tool.endBehaviorLabel}” innan du kopierar länken: ”${tool.endHold}”, ”${tool.endHide}”, ”${tool.endMessage}” eller ”${tool.endLoop}”. Klicka på ”${studio.reload}” för källan om du vill köra samma nedräkning igen.`,
    },
    {
      question: "Kan jag ändra tiden när timern redan är tillagd?",
      answer:
        "Ja. Ställ in den nya tiden på timersidan, kopiera den nya länken och klistra in den över den gamla i källans inställningar. Varje länk har sin egen tid och stil.",
    },
    {
      question: "Kan timern räkna ner till ett exakt klockslag?",
      answer: `Ja. Välj ”${tool.modeUntil}” på timersidan och ange datum och tid. Tiden som är kvar stämmer även när du har laddat om källan.`,
    },
  ],
  sourcesHeading: "Officiella hjälpsidor",
  sourcesIntro: "Menynamn kan ändras när TikTok eller OBS uppdaterar sin app.",
  relatedHeading: "Fler timers",
};
