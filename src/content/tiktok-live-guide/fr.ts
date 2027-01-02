import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import { withFrenchSpacing } from "@/content/tiktok-live-guide/french-spacing";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.fr;
const tool = streamToolUiLabels.fr;

export const frTiktokLiveGuide: TiktokLiveGuideCopy = withFrenchSpacing({
  title: "Comment mettre un compte à rebours sur un live TikTok (LIVE Studio)",
  description:
    "Ajoutez un minuteur transparent à votre live TikTok : copiez le lien vertical 9:16, ajoutez-le dans LIVE Studio et réglez la taille sur 1080 x 1920.",
  eyebrow: "Guide TikTok LIVE",
  h1: "Comment mettre un compte à rebours sur un live TikTok",
  intro: `Choisissez le minuteur vertical 9:16, réglez la durée et copiez le lien. Dans TikTok LIVE Studio, cliquez sur « ${studio.addSource} », choisissez « ${studio.link} » et collez-le. Activez « ${studio.customResolution} », puis saisissez 1080 pour W et 1920 pour H.`,
  ctaLabel: "Créer un compte à rebours pour TikTok",
  ctaNote: "Gratuit, sans filigrane. S'ouvre en 1080 x 1920 avec un fond transparent.",
  reviewedLabel: "Noms des boutons vérifiés dans LIVE Studio 1.41.2 le",
  cardLabel: "Comment mettre un compte à rebours sur un live TikTok",
  imageAlt:
    "Minuteur Time Overlay en 1080 x 1920, avec un compte à rebours de 05:00 dans l'aperçu et le lien prêt à copier",
  imageCaption: `Le bouton ci-dessus ouvre cette page. Réglez la durée, puis cliquez sur « ${tool.copyButton} ».`,
  studioHeading: "Ajouter le compte à rebours dans TikTok LIVE Studio",
  studioIntro: "Votre compte TikTok doit avoir accès au LIVE pour pouvoir diffuser.",
  studioAccessLinkLabel: "Demander l'accès au LIVE",
  studioSteps: [
    {
      title: "Copiez le lien du minuteur vertical",
      body: `Sur la page du minuteur, vérifiez que « ${tool.resolutionLabel} » indique 1080x1920. Choisissez une durée rapide ou saisissez vos minutes et secondes. Dans « ${tool.endBehaviorLabel} », choisissez ce qui s'affiche à zéro, puis cliquez sur « ${tool.copyButton} ».`,
    },
    {
      title: "Ouvrez une scène verticale",
      body: `Dans la partie des scènes de LIVE Studio, passez sur « ${studio.portrait} ». Sélectionnez votre scène ou cliquez sur « ${studio.addScene} » pour en créer une.`,
    },
    {
      title: "Ajoutez le minuteur comme lien",
      body: `Sous la scène, cliquez sur « ${studio.addSource} » et choisissez « ${studio.link} ». Collez le lien du minuteur dans le champ « ${studio.link} ».`,
    },
    {
      title: "Réglez la taille sur 1080 x 1920",
      body: `Activez « ${studio.customResolution} ». Saisissez 1080 pour W et 1920 pour H. Cliquez sur « ${studio.preview} » pour vérifier le minuteur, puis ajoutez la source à la scène.`,
    },
    {
      title: "Placez le minuteur et vérifiez le rendu sur téléphone",
      body: `Faites glisser le minuteur à l'endroit voulu, au-dessus de la caméra ou du jeu. Ouvrez « ${studio.mobileView} » pour vérifier que les commentaires et les Cadeaux ne cachent pas les chiffres.`,
    },
    {
      title: "Lancez le compte à rebours au bon moment",
      body: `Le compte à rebours démarre dès que le lien est chargé. Pour repartir du début, sélectionnez la source et cliquez sur « ${studio.reload} ». Pour qu'il continue pendant que vous affichez une autre scène, activez « ${studio.keepActive} » dans les réglages de la source.`,
    },
  ],
  choiceHeading: "Compte à rebours de LIVE Studio ou Time Overlay ?",
  choiceItems: [
    {
      title: `La source « ${studio.countdown} » de LIVE Studio`,
      body: `LIVE Studio a sa propre source « ${studio.countdown} ». Elle convient si vous avez besoin du minuteur uniquement dans LIVE Studio. C'est aussi celle qu'il faut pour laisser les spectateurs ajouter du temps avec des Cadeaux : dans « ${studio.countdownMode} », choisissez « ${studio.extendable} ».`,
    },
    {
      title: "Time Overlay",
      body: "Choisissez Time Overlay si l'un de ses styles vous plaît, si vous voulez un format transparent en 1080 x 1920 ou si vous comptez utiliser le même lien dans OBS. Vous décidez aussi de ce qui se passe à zéro : rester à 00:00, disparaître, afficher un message ou recommencer. Time Overlay suit uniquement l'horloge : les Cadeaux n'y ajoutent pas de temps.",
    },
  ],
  obsHeading: "Ajouter le compte à rebours avec OBS",
  obsIntro: "Utilisez cette méthode si vous diffusez sur TikTok depuis OBS Studio.",
  obsSteps: [
    {
      title: "Passez le canevas à la verticale",
      body: `Dans OBS, ouvrez ${obs.settings} > ${obs.video}. Réglez « ${obs.baseResolution} » et « ${obs.outputResolution} » sur 1080x1920.`,
    },
    {
      title: "Ajoutez une source navigateur",
      body: `Dans « ${obs.sources} », cliquez sur + et choisissez « ${obs.browser} ». Collez le lien, puis réglez « ${obs.width} » sur 1080 et « ${obs.height} » sur 1920. Pour relancer le compte à rebours à chaque ouverture de la scène, activez « ${obs.refreshOnActive} ».`,
    },
    {
      title: "Connectez OBS à TikTok",
      body: `Si votre compte TikTok vous fournit une URL de serveur et une clé de stream, ouvrez ${obs.settings} > ${obs.stream} dans OBS, choisissez « ${obs.custom} » et collez les deux. Gardez la clé pour vous.`,
    },
  ],
  phoneHeading: "Si vous faites vos lives avec un téléphone",
  phoneParagraphs: [
    `L'aide de TikTok décrit la source « ${studio.link} » dans LIVE Studio, qui fonctionne sur ordinateur. Vous pouvez quand même filmer avec votre téléphone : dans LIVE Studio, cliquez sur « ${studio.addSource} » et choisissez « ${studio.phoneCamera} ». Sur le téléphone, ouvrez TikTok, allez dans ${studio.sharePath} et scannez le QR code. Ajoutez ensuite le minuteur par-dessus comme source « ${studio.link} ».`,
    `Si vous diffusez uniquement depuis l'application mobile, ouvrez le lien du minuteur sur un deuxième téléphone, une tablette ou un ordinateur portable et placez cet écran dans le cadre. Avant de copier le lien, réglez « ${tool.backgroundLabel} » sur « ${tool.solidLabel} » pour que les chiffres soient faciles à lire à la caméra.`,
  ],
  faqHeading: "Questions fréquentes",
  faqItems: [
    {
      question: "Pourquoi le compte à rebours ne s'affiche-t-il pas dans LIVE Studio ?",
      answer: `Ouvrez d'abord le lien dans un navigateur. Si le minuteur s'y affiche, sélectionnez la source dans LIVE Studio et cliquez sur « ${studio.reload} ». Vérifiez aussi que vous avez collé le lien en entier et que le minuteur est au-dessus de la caméra ou du jeu dans la liste des sources.`,
    },
    {
      question: "Pourquoi le fond n'est-il pas transparent ?",
      answer: `Réglez « ${tool.backgroundLabel} » sur « ${tool.transparentLabel} », copiez de nouveau le lien et remplacez l'ancien. Le fond est enregistré dans le lien. Certains styles comportent des lignes, un cadre ou une légère teinte qui font partie du design. Center Mono n'affiche que les chiffres. Si un damier apparaît dans votre live, vous avez collé l'adresse de l'aperçu. Utilisez le bouton « ${tool.copyButton} ».`,
    },
    {
      question: "Pourquoi le minuteur est-il coupé ou trop petit ?",
      answer: `LIVE Studio ouvre le lien en 800 x 600 tant que « ${studio.customResolution} » n'est pas activé. Activez l'option et saisissez 1080 pour W et 1920 pour H. Si seuls les spectateurs voient les côtés coupés, ouvrez la fenêtre « ${studio.screenAdaptation} ». Choisissez-y l'option « ${studio.fitToScreen} », qui porte le même nom que la fenêtre, et non « ${studio.fillScreen} ».`,
    },
    {
      question: "Que se passe-t-il quand le compte à rebours arrive à zéro ?",
      answer: `Vous le choisissez dans « ${tool.endBehaviorLabel} » avant de copier le lien : « ${tool.endHold} », « ${tool.endHide} », « ${tool.endMessage} » ou « ${tool.endLoop} ». Pour relancer le même compte à rebours, cliquez sur « ${studio.reload} » pour la source.`,
    },
    {
      question: "Puis-je changer la durée une fois le minuteur ajouté ?",
      answer:
        "Oui. Réglez la nouvelle durée sur la page du minuteur, copiez le nouveau lien et collez-le à la place de l'ancien dans les réglages de la source. Chaque lien garde sa durée et son style.",
    },
    {
      question: "Le minuteur peut-il aller jusqu'à une heure précise ?",
      answer: `Oui. Choisissez « ${tool.modeUntil} » sur la page du minuteur et indiquez la date et l'heure. Le temps restant est toujours juste, même après avoir rechargé la source.`,
    },
  ],
  sourcesHeading: "Pages d'aide officielles",
  sourcesIntro:
    "Les noms des menus peuvent changer quand TikTok ou OBS met à jour son application.",
  relatedHeading: "Autres minuteurs",
});
