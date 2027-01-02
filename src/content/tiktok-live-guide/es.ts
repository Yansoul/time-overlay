import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.es;
const tool = streamToolUiLabels.es;

export const esTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "Cómo poner una cuenta regresiva en TikTok LIVE (LIVE Studio)",
  description:
    "Pon un temporizador transparente en tu TikTok LIVE: copia el enlace vertical 9:16, añádelo como fuente en LIVE Studio y usa el tamaño 1080 x 1920.",
  eyebrow: "Guía de TikTok LIVE",
  h1: "Cómo poner una cuenta regresiva en TikTok LIVE",
  intro: `Elige el temporizador vertical 9:16, ajusta el tiempo y copia el enlace. En TikTok LIVE Studio, haz clic en «${studio.addSource}», elige «${studio.link}» y pégalo. Activa «${studio.customResolution}» y escribe 1080 en W y 1920 en H.`,
  ctaLabel: "Crear cuenta regresiva para TikTok LIVE",
  ctaNote: "Gratis y sin marca de agua. Se abre en 1080 x 1920 con fondo transparente.",
  reviewedLabel: "Nombres de los botones comprobados en LIVE Studio 1.41.2 el",
  cardLabel: "Cómo poner una cuenta regresiva en TikTok LIVE",
  imageAlt:
    "Temporizador de Time Overlay en 1080 x 1920, con una cuenta regresiva de 05:00 en la vista previa y el enlace listo para copiar",
  imageCaption: `El botón de arriba abre esta página. Ajusta el tiempo y haz clic en «${tool.copyButton}».`,
  studioHeading: "Añade la cuenta regresiva en TikTok LIVE Studio",
  studioIntro: "Tu cuenta de TikTok necesita acceso a LIVE para poder transmitir.",
  studioAccessLinkLabel: "Solicitar acceso a LIVE",
  studioSteps: [
    {
      title: "Copia el enlace del temporizador vertical",
      body: `En la página del temporizador, comprueba que «${tool.resolutionLabel}» sea 1080x1920. Elige una duración rápida o escribe tus minutos y segundos. En «${tool.endBehaviorLabel}», decide qué se verá cuando termine y haz clic en «${tool.copyButton}».`,
    },
    {
      title: "Abre una escena vertical",
      body: `En la sección de escenas de LIVE Studio, cambia a «${studio.portrait}». Selecciona tu escena o haz clic en «${studio.addScene}» para crear una escena nueva.`,
    },
    {
      title: "Añade el temporizador como enlace",
      body: `Debajo de la escena, haz clic en «${studio.addSource}» y elige «${studio.link}». Pega el enlace del temporizador en el campo «${studio.link}».`,
    },
    {
      title: "Pon el tamaño en 1080 x 1920",
      body: `Activa «${studio.customResolution}». Escribe 1080 en W y 1920 en H. Haz clic en «${studio.preview}» para revisar el temporizador y añade la fuente a la escena.`,
    },
    {
      title: "Coloca el temporizador y revisa cómo se ve en el móvil",
      body: `Arrastra el temporizador a su sitio, por encima de la cámara o del juego. Abre «${studio.mobileView}» para comprobar que los comentarios y los Regalos no tapen los números.`,
    },
    {
      title: "Empieza la cuenta cuando quieras",
      body: `La cuenta regresiva empieza en cuanto se carga el enlace. Para empezar otra vez desde el principio, selecciona la fuente y haz clic en «${studio.reload}». Para que siga corriendo mientras muestras otra escena, activa «${studio.keepActive}» en los ajustes de la fuente.`,
    },
  ],
  choiceHeading: "¿La cuenta regresiva de LIVE Studio o Time Overlay?",
  choiceItems: [
    {
      title: `Usa la fuente «${studio.countdown}» de LIVE Studio`,
      body: `LIVE Studio tiene su propia fuente «${studio.countdown}». Te sirve si solo necesitas el temporizador dentro de LIVE Studio. También es la que debes usar si quieres que los espectadores sumen tiempo con Regalos: en «${studio.countdownMode}», elige «${studio.extendable}».`,
    },
    {
      title: "Usa Time Overlay",
      body: "Elige Time Overlay si te gusta uno de sus estilos, si quieres un diseño transparente de 1080 x 1920 o si vas a usar el mismo enlace en OBS. También decides qué pasa al llegar a cero: quedarse en 00:00, ocultarse, mostrar un mensaje o volver a empezar. Time Overlay solo sigue el reloj, así que los Regalos no le suman tiempo.",
    },
  ],
  obsHeading: "Añade la cuenta regresiva con OBS",
  obsIntro: "Usa este método si transmites a TikTok desde OBS Studio.",
  obsSteps: [
    {
      title: "Pon el lienzo en vertical",
      body: `En OBS, abre ${obs.settings} > ${obs.video}. Pon «${obs.baseResolution}» y «${obs.outputResolution}» en 1080x1920.`,
    },
    {
      title: "Añade una fuente de navegador",
      body: `En «${obs.sources}», haz clic en + y elige «${obs.browser}». Pega el enlace y pon «${obs.width}» en 1080 y «${obs.height}» en 1920. Si quieres que la cuenta empiece de nuevo cada vez que abres la escena, activa «${obs.refreshOnActive}».`,
    },
    {
      title: "Conecta OBS con TikTok",
      body: `Si tu cuenta de TikTok te da una URL de servidor y una clave de transmisión, abre ${obs.settings} > ${obs.stream} en OBS, elige «${obs.custom}» y pega las dos. No compartas la clave con nadie.`,
    },
  ],
  phoneHeading: "Si transmites con el móvil",
  phoneParagraphs: [
    `La ayuda de TikTok describe la fuente «${studio.link}» en LIVE Studio, que funciona en un ordenador. Aun así, puedes grabar con el móvil: en LIVE Studio, haz clic en «${studio.addSource}» y elige «${studio.phoneCamera}». En el móvil, abre TikTok, ve a ${studio.sharePath} y escanea el código QR. Después añade el temporizador encima como fuente «${studio.link}».`,
    `Si transmites solo desde la app del móvil, abre el enlace del temporizador en otro móvil, una tableta o un portátil y coloca esa pantalla dentro del plano. Antes de copiar el enlace, pon «${tool.backgroundLabel}» en «${tool.solidLabel}» para que los números se lean bien en cámara.`,
  ],
  faqHeading: "Preguntas frecuentes",
  faqItems: [
    {
      question: "¿Por qué no aparece la cuenta regresiva en LIVE Studio?",
      answer: `Abre primero el enlace en un navegador. Si ahí se ve el temporizador, selecciona la fuente en LIVE Studio y haz clic en «${studio.reload}». Comprueba también que pegaste el enlace completo y que el temporizador está por encima de la cámara o del juego en la lista de fuentes.`,
    },
    {
      question: "¿Por qué el fondo no es transparente?",
      answer: `Pon «${tool.backgroundLabel}» en «${tool.transparentLabel}», copia el enlace otra vez y sustituye el anterior. El fondo se guarda en el enlace. Algunos estilos llevan líneas, un marco o un tono suave como parte del diseño. Center Mono muestra solo los números. Si en tu LIVE aparece una cuadrícula, pegaste la dirección de la vista previa. Usa el botón «${tool.copyButton}».`,
    },
    {
      question: "¿Por qué el temporizador se ve cortado o muy pequeño?",
      answer: `LIVE Studio abre los enlaces a 800 x 600 hasta que activas «${studio.customResolution}». Actívala y escribe 1080 en W y 1920 en H. Si solo los espectadores ven los lados cortados, abre «${studio.screenAdaptation}» y elige «${studio.fitToScreen}» en lugar de «${studio.fillScreen}».`,
    },
    {
      question: "¿Qué pasa cuando la cuenta llega a cero?",
      answer: `Lo eliges en «${tool.endBehaviorLabel}» antes de copiar el enlace: «${tool.endHold}», «${tool.endHide}», «${tool.endMessage}» o «${tool.endLoop}». Para repetir la misma cuenta, haz clic en «${studio.reload}» en la fuente.`,
    },
    {
      question: "¿Puedo cambiar el tiempo después de añadir el temporizador?",
      answer:
        "Sí. Ajusta el nuevo tiempo en la página del temporizador, copia el enlace nuevo y pégalo en lugar del anterior en los ajustes de la fuente. Cada enlace guarda su tiempo y su estilo.",
    },
    {
      question: "¿Puede contar hasta una hora exacta?",
      answer: `Sí. Elige «${tool.modeUntil}» en la página del temporizador y pon la fecha y la hora. El tiempo restante sigue siendo correcto aunque recargues la fuente.`,
    },
  ],
  sourcesHeading: "Páginas de ayuda oficiales",
  sourcesIntro:
    "Los nombres de los menús pueden cambiar cuando TikTok u OBS actualizan su aplicación.",
  relatedHeading: "Otros temporizadores",
};
