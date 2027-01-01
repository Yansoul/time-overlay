import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.pt;
const tool = streamToolUiLabels.pt;

export const ptTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Como colocar cronômetro na live do TikTok (LIVE Studio)",
  description:
    "Coloque uma contagem regressiva transparente na live do TikTok: copie o link vertical 9:16, adicione no LIVE Studio e use o tamanho 1080 x 1920.",
  eyebrow: "Guia de TikTok LIVE",
  h1: "Como colocar cronômetro na live do TikTok",
  intro: `Escolha o cronômetro vertical 9:16, defina o tempo e copie o link. No TikTok LIVE Studio, clique em "${studio.addSource}", escolha "${studio.link}" e cole. Ative "${studio.customResolution}" e digite 1080 em W e 1920 em H.`,
  ctaLabel: "Criar contagem regressiva para a live",
  ctaNote: "Grátis e sem marca d'água. Abre em 1080 x 1920 com fundo transparente.",
  reviewedLabel: "Nomes dos botões conferidos no LIVE Studio 1.41.2 em",
  cardLabel: "Como colocar cronômetro na live do TikTok",
  imageAlt:
    "Cronômetro do Time Overlay em 1080 x 1920, com uma contagem de 05:00 na prévia e o link pronto para copiar",
  imageCaption: `O botão acima abre esta página. Defina o tempo e clique em "${tool.copyButton}".`,
  studioHeading: "Adicione a contagem regressiva no TikTok LIVE Studio",
  studioIntro: "Sua conta do TikTok precisa ter acesso à LIVE para transmitir.",
  studioAccessLinkLabel: "Solicitar acesso à LIVE",
  studioSteps: [
    {
      title: "Copie o link do cronômetro vertical",
      body: `Na página do cronômetro, confira se "${tool.resolutionLabel}" está em 1080x1920. Escolha um tempo pronto ou digite os minutos e segundos. Em "${tool.endBehaviorLabel}", escolha o que aparece quando o tempo acabar e clique em "${tool.copyButton}".`,
    },
    {
      title: "Abra uma cena vertical",
      body: `Na parte de cenas do LIVE Studio, mude para "${studio.portrait}". Selecione sua cena ou clique em "${studio.addScene}" para criar uma.`,
    },
    {
      title: "Adicione o cronômetro como link",
      body: `Abaixo da cena, clique em "${studio.addSource}" e escolha "${studio.link}". Cole o link do cronômetro no campo "${studio.link}".`,
    },
    {
      title: "Defina o tamanho como 1080 x 1920",
      body: `Ative "${studio.customResolution}". Digite 1080 em W e 1920 em H. Clique em "${studio.preview}" para conferir o cronômetro e adicione a fonte à cena.`,
    },
    {
      title: "Posicione o cronômetro e veja como fica no celular",
      body: `Arraste o cronômetro para o lugar certo, acima da câmera ou do jogo. Abra "${studio.mobileView}" para garantir que os comentários e Presentes não cubram os números.`,
    },
    {
      title: "Comece a contagem quando quiser",
      body: `A contagem começa assim que o link carrega. Para recomeçar do início, selecione a fonte e clique em "${studio.reload}". Para o tempo continuar correndo enquanto você mostra outra cena, ative "${studio.keepActive}" nas configurações da fonte.`,
    },
  ],
  choiceHeading: "Contagem do LIVE Studio ou Time Overlay?",
  choiceItems: [
    {
      title: `Use a fonte "${studio.countdown}" do LIVE Studio`,
      body: `O LIVE Studio tem a própria fonte "${studio.countdown}". Ela atende bem se você só precisa do cronômetro dentro do LIVE Studio. Também é a opção certa se você quer que os espectadores aumentem o tempo com Presentes: em "${studio.countdownMode}", escolha "${studio.extendable}".`,
    },
    {
      title: "Use o Time Overlay",
      body: "Escolha o Time Overlay se você gostou de um dos estilos, quer um layout transparente de 1080 x 1920 ou vai usar o mesmo link no OBS. Você também decide o que acontece no zero: parar em 00:00, sumir, mostrar uma mensagem ou recomeçar. O Time Overlay segue apenas o relógio, então Presentes não aumentam o tempo dele.",
    },
  ],
  obsHeading: "Adicione a contagem regressiva pelo OBS",
  obsIntro: "Use este método se você transmite para o TikTok pelo OBS Studio.",
  obsSteps: [
    {
      title: "Deixe a tela na vertical",
      body: `No OBS, abra ${obs.settings} > ${obs.video}. Coloque "${obs.baseResolution}" e "${obs.outputResolution}" em 1080x1920.`,
    },
    {
      title: "Adicione uma fonte de navegador",
      body: `Em "${obs.sources}", clique em + e escolha "${obs.browser}". Cole o link e coloque "${obs.width}" em 1080 e "${obs.height}" em 1920. Para a contagem recomeçar sempre que você abrir a cena, ative "${obs.refreshOnActive}".`,
    },
    {
      title: "Conecte o OBS ao TikTok",
      body: `Se a sua conta do TikTok mostra uma URL do servidor e uma chave de transmissão, abra ${obs.settings} > ${obs.stream} no OBS, escolha "${obs.custom}" e cole as duas. Não compartilhe a chave com ninguém.`,
    },
  ],
  phoneHeading: "Se você faz live pelo celular",
  phoneParagraphs: [
    `A ajuda do TikTok descreve a fonte "${studio.link}" no LIVE Studio, que roda no computador. Mesmo assim, dá para filmar com o celular: no LIVE Studio, clique em "${studio.addSource}" e escolha "${studio.phoneCamera}". No celular, abra o TikTok, vá em ${studio.sharePath} e escaneie o QR code. Depois, adicione o cronômetro por cima como fonte "${studio.link}".`,
    `Se você transmite só pelo app do celular, abra o link do cronômetro em outro celular, tablet ou notebook e deixe essa tela aparecendo na imagem. Antes de copiar o link, mude "${tool.backgroundLabel}" para "${tool.solidLabel}" para os números ficarem fáceis de ler na câmera.`,
  ],
  faqHeading: "Perguntas frequentes",
  faqItems: [
    {
      question: "Por que a contagem regressiva não aparece no LIVE Studio?",
      answer: `Primeiro, abra o link em um navegador. Se o cronômetro aparecer, selecione a fonte no LIVE Studio e clique em "${studio.reload}". Confira também se você colou o link inteiro e se o cronômetro está acima da câmera ou do jogo na lista de fontes.`,
    },
    {
      question: "Por que o fundo não está transparente?",
      answer: `Mude "${tool.backgroundLabel}" para "${tool.transparentLabel}", copie o link de novo e troque o antigo. O fundo fica salvo no link. Alguns estilos têm linhas, moldura ou um leve tom de cor como parte do visual. O Center Mono mostra só os números. Se aparecer um quadriculado na sua live, você colou o endereço da prévia. Use o botão "${tool.copyButton}".`,
    },
    {
      question: "Por que o cronômetro está cortado ou pequeno demais?",
      answer: `O LIVE Studio abre o link em 800 x 600 até você ativar "${studio.customResolution}". Ative e digite 1080 em W e 1920 em H. Se só os espectadores veem as laterais cortadas, abra "${studio.screenAdaptation}" e escolha "${studio.fitToScreen}" em vez de "${studio.fillScreen}".`,
    },
    {
      question: "O que acontece quando a contagem chega a zero?",
      answer: `Você escolhe em "${tool.endBehaviorLabel}" antes de copiar o link: "${tool.endHold}", "${tool.endHide}", "${tool.endMessage}" ou "${tool.endLoop}". Para repetir a mesma contagem, clique em "${studio.reload}" na fonte.`,
    },
    {
      question: "Posso mudar o tempo depois de adicionar o cronômetro?",
      answer:
        "Sim. Defina o novo tempo na página do cronômetro, copie o novo link e cole no lugar do antigo nas configurações da fonte. Cada link guarda o próprio tempo e estilo.",
    },
    {
      question: "Dá para contar até um horário exato?",
      answer: `Sim. Escolha "${tool.modeUntil}" na página do cronômetro e defina a data e a hora. O tempo restante continua certo mesmo depois de recarregar a fonte.`,
    },
  ],
  sourcesHeading: "Páginas de ajuda oficiais",
  sourcesIntro:
    "Os nomes dos menus podem mudar quando o TikTok ou o OBS atualizam o aplicativo.",
  relatedHeading: "Outros cronômetros",
};
