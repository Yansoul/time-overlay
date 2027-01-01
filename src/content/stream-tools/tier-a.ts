import type { StreamToolPageCopy } from "@/content/stream-tools/types";

export type TierALocale = "ru" | "es" | "pt" | "de" | "ja" | "ko" | "zh-hant";

export const tierAStreamToolPages: Record<
  TierALocale,
  { obs: StreamToolPageCopy; stream: StreamToolPageCopy }
> = {
  ru: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "Таймер для OBS | прозрачный оверлей и ссылка для Browser Source",
      description:
        "Настройте прозрачный таймер для OBS за секунды: выберите время, скопируйте ссылку для Browser Source и добавьте отсчёт на экран без хромакея.",
      h1: "Таймер для OBS",
      heroLead:
        "Выберите длительность, проверьте прозрачный оверлей на превью и сразу скопируйте готовую ссылку для Browser Source в OBS Studio. Без плагинов и зелёного экрана.",
      showVisualSetup: true,
      setupHeading: "Как добавить таймер для OBS за 3 шага",
      setupSteps: [
        {
          title: "1. Выберите время и скопируйте ссылку",
          body: "Нажмите 2м, 5м, 10м, 15м или задайте точное время вручную. Все настройки стиля и прозрачного фона сохраняются внутри ссылки.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Панель копирования прозрачной ссылки для таймера OBS",
        },
        {
          title: "2. Добавьте Browser Source в OBS Studio",
          body: "Откройте «Источники» в OBS, нажмите «+», выберите «Браузер», вставьте ссылку в поле URL и задайте ширину и высоту вашего холста (например, 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Окно настроек Browser Source в OBS Studio с URL и размерами 1920x1080",
        },
        {
          title: "3. Запускайте эфир с прозрачным фоном",
          body: "Цифры ложатся поверх заставки, вебки или игры без чёрного квадрата. Включите галочку «Обновлять браузер, когда сцена становится активной», чтобы отсчёт стартовал заново при переключении сцены.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Прозрачный таймер обратного отсчёта поверх сцены OBS",
        },
      ],
      bodyHeading: "Удобный OBS таймер и секундомер для OBS без лишних плагинов",
      bodyParagraphs: [
        "Когда нужен аккуратный таймер для обс на экран «Скоро начнём», перерыв или челлендж, не обязательно ставить сторонние скрипты Lua или рендерить отдельный видеоролик под каждую длительность. Этот OBS таймер работает прямо через встроенный источник «Браузер» (Browser Source) в OBS Studio на Windows, macOS и Linux.",
        "Фон по умолчанию полностью прозрачный: не придётся накручивать хромакей или фильтры цветности, а шрифт с фиксированной шириной цифр не дрожит на экране при переключении секунд. Вы можете использовать инструмент как классический обратный отсчёт, задать точное время старта эфира по часам или включить секундомер для обс, который считает вверх с 00:00 сразу после перехода на сцену.",
        "По завершении отсчёта легко настроить нужное поведение: оставить 00:00, автоматически скрыть оверлей, запустить повтор или вывести короткую надпись вроде «В ЭФИРЕ». Если вы готовитесь к стриму на Twitch, YouTube или TikTok Live, такой таймер для стрима экономит время перед каждым выходом в эфир и всегда выглядит чётко даже при невысоком битрейте.",
      ],
      relatedHeading: "Полезные ссылки для стримеров",
      otherToolLabel: "Таймер для стрима (OBS, Twitch и TikTok Live)",
      guideLabel: "Подробная инструкция по OBS на английском",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Открыть полный генератор PNG и WebM оверлеев",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "Таймер для стрима | прозрачный оверлей для OBS и TikTok Live",
      description:
        "Бесплатный таймер для стрима с прозрачным фоном: обратный отсчёт и секундомер по ссылке для OBS Studio, Twitch, YouTube и TikTok Live.",
      h1: "Таймер для стрима",
      heroLead:
        "Соберите прозрачный таймер обратного отсчета для стрима за пару кликов: подходит для горизонтальных сцен 16:9 на Twitch и YouTube и для вертикальных 9:16 в TikTok Live Studio.",
      showVisualSetup: false,
      setupHeading: "Запуск таймера на стриме за 3 шага",
      setupSteps: [
        {
          title: "1. Выберите пресет и формат экрана",
          body: "Укажите 16:9 для Twitch и YouTube или вертикальный шаблон 9:16 (1080x1920) для TikTok Live, затем выберите 2, 5, 10 или 15 минут.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Настройка таймера для стрима и копирование ссылки",
        },
        {
          title: "2. Вставьте ссылку в OBS или TikTok Live Studio",
          body: "Добавьте источник «Браузер» (Browser Source), вставьте скопированный URL и укажите размеры холста из подсказки.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Добавление ссылки таймера в Browser Source",
        },
        {
          title: "3. Наложите поверх камеры или геймплея",
          body: "Оверлей сразу прозрачный: двигайте его в любой угол сцены без хромакея и лишней нагрузки на процессор.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Прозрачный таймер поверх прямой трансляции",
        },
      ],
      bodyHeading: "Один таймер на стрим для Twitch, OBS Studio и TikTok Live",
      bodyParagraphs: [
        "Хороший таймер для стрима удерживает зрителей в первые минуты трансляции и во время паузы: люди сразу видят, сколько осталось до старта, и не закрывают вкладку. Здесь вы можете за секунды настроить таймер обратного отсчета для стрима на 5 или 10 минут, переключиться на секундомер для стрима для спидранов и марафонов или поставить отсчёт до конкретного времени начала эфира.",
        "Инструмент одинаково удобно работает как таймер для твича, так и как таймер для obs, Streamlabs Desktop и TikTok Live Studio. Для вертикальных эфиров в TikTok достаточно выбрать стиль Vertical Stream или размер 1080x1920, чтобы цифры крупно и ровно читались на экранах смартфонов.",
        "Все параметры зашиты в саму ссылку Browser Source, поэтому не нужно регистрироваться, скачивать программы или хранить десятки видеофайлов на диске. Просто скопируйте URL, вставьте его в сцену «Скоро начнём» или «Перерыв» и включите обновление источника при активации сцены в OBS, чтобы ваш таймер на стрим перезапускался автоматически.",
      ],
      relatedHeading: "Ещё инструменты для эфира",
      otherToolLabel: "Таймер для OBS (пошаговая настройка Browser Source)",
      guideLabel: "Таймер обратного отсчёта в Streamlabs: инструкция для Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Открыть полный генератор PNG и WebM оверлеев",
    },
  },
  es: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "Temporizador para OBS | cuenta atrás transparente con enlace",
      description:
        "Crea un temporizador para OBS con fondo transparente al instante. Elige la duración, copia el enlace para Browser Source y añádelo a tu escena sin croma.",
      h1: "Temporizador para OBS",
      heroLead:
        "Elige los minutos, revisa la vista previa transparente y copia tu enlace en vivo para la fuente de navegador (Browser Source) de OBS Studio. Sin plugins ni pantalla verde.",
      showVisualSetup: true,
      setupHeading: "Añade tu temporizador para OBS en 3 pasos",
      setupSteps: [
        {
          title: "1. Configura el tiempo y copia el enlace",
          body: "Elige un atajo rápido de 2m, 5m, 10m o 15m, o escribe cualquier duración personalizada. El estilo y el fondo transparente quedan guardados en la URL.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Barra de enlace en vivo con temporizador transparente para OBS",
        },
        {
          title: "2. Añade una fuente de Navegador en OBS Studio",
          body: "En el panel Fuentes de OBS pulsa +, elige Navegador (Browser), pega el enlace en URL y pon el mismo ancho y alto que tu lienzo (por ejemplo 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Propiedades de fuente de navegador en OBS con URL y dimensiones",
        },
        {
          title: "3. Sal en directo con fondo transparente",
          body: "El contador aparece sin recuadro negro sobre tu cámara, juego o pantalla de inicio. Marca la casilla de actualizar al activar la escena si quieres que reinicie solo.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Cuenta atrás transparente flotando sobre una escena de OBS",
        },
      ],
      bodyHeading: "Contador para OBS en tiempo real sin exportar videos pesados",
      bodyParagraphs: [
        "Si necesitas un temporizador para obs para tu pantalla de «Empezamos pronto», un descanso de cinco minutos o un reto en directo, usar un enlace de Browser Source es mucho más práctico que exportar un clip distinto cada día. Este temporizador obs corre en tiempo real dentro de OBS Studio en Windows, macOS y Linux sin instalar complementos.",
        "El lienzo ya viene con fondo transparente de fábrica, así que te ahorras el filtro de croma y evitas bordes sucios alrededor de los números. Además de la cuenta atrás clásica, el contador para obs incluye modo cronómetro (hacia arriba desde 00:00) y cuenta atrás hasta una hora exacta en tu zona horaria para estrenos o torneos.",
        "También puedes decidir qué pasa al llegar a cero: dejar 00:00 en pantalla, ocultar el reloj automáticamente, reiniciar en bucle o mostrar un aviso como «EN VIVO». Cuando necesites ajustar la duración antes del directo, solo cambias los minutos aquí y vuelves a copiar la URL en tu escena.",
      ],
      relatedHeading: "Sigue preparando tu directo",
      otherToolLabel: "Temporizador para live (OBS, Twitch y TikTok LIVE)",
      guideLabel: "Guía paso a paso de OBS Browser Source",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Abrir el generador completo de PNG y WebM",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "Temporizador para live | cuenta atrás transparente para stream",
      description:
        "Temporizador para live gratis con fondo transparente para OBS, Twitch, YouTube y TikTok LIVE. Copia tu enlace en directo y añade un contador para stream.",
      h1: "Temporizador para live",
      heroLead:
        "Configura tu cuenta atrás transparente en formato horizontal 16:9 o vertical 9:16 y pega el enlace directo en OBS Studio, Streamlabs o TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "Pon tu temporizador para live en pantalla en 3 pasos",
      setupSteps: [
        {
          title: "1. Selecciona formato y minutos",
          body: "Usa 1920x1080 para Twitch y YouTube, o Vertical Stream (1080x1920) para TikTok LIVE, y elige tu duración.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Configuración del temporizador para live con vista previa transparente",
        },
        {
          title: "2. Pega el enlace en tu app de directo",
          body: "Añade una fuente de navegador en OBS, Streamlabs o TikTok LIVE Studio, pega la URL y ajusta el tamaño.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Propiedades de fuente de navegador con enlace del contador",
        },
        {
          title: "3. Emite con dígitos nítidos y sin fondo",
          body: "Coloca el contador sobre tu cámara o gameplay sin usar pantalla verde ni recortes.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Contador transparente sobre transmisión en vivo",
        },
      ],
      bodyHeading: "Contador para stream pensado para Twitch, YouTube y TikTok LIVE",
      bodyParagraphs: [
        "Cuando abres directo y todavía está llegando la comunidad, un temporizador para live claro mantiene a la audiencia esperando en el chat en lugar de irse del canal. Con esta herramienta generas un contador para stream en segundos y lo integras por enlace directo, sin crear cuenta ni instalar programas extra.",
        "Si transmites en TikTok LIVE Studio en vertical, cambia el estilo a Vertical Stream (9:16) para que el reloj se vea grande y centrado en el móvil. Para Twitch, Kick o YouTube en 16:9, el temporizador para stream mantiene números tabulares firmes que no saltan al cambiar cada segundo y se leen bien incluso con compresión de video.",
        "Puedes usar el contador de stream como cuenta atrás de inicio, pausa «Ya vuelvo», reto contrarreloj o cronómetro ascendente para maratones y speedruns. Y si alguna vez prefieres un archivo local transparente para editar tus videos, tienes el generador completo de PNG y WebM a un clic.",
      ],
      relatedHeading: "Más herramientas para tu transmisión",
      otherToolLabel: "Temporizador para OBS (guía visual de 3 pasos)",
      guideLabel: "Cuenta atrás en Streamlabs: guía paso a paso para Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Abrir el generador completo de PNG y WebM",
    },
  },
  pt: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "Contador para OBS | cronômetro transparente com link",
      description:
        "Crie um contador para OBS com fundo transparente em segundos. Escolha o tempo, copie o link para Fonte de Navegador e use na live sem chroma key.",
      h1: "Contador para OBS",
      heroLead:
        "Escolha a duração, veja a prévia transparente e copie o link pronto para Fonte de Navegador (Browser Source) no OBS Studio. Sem plugins e sem fundo verde.",
      showVisualSetup: true,
      setupHeading: "Como colocar o contador para OBS em 3 passos",
      setupSteps: [
        {
          title: "1. Escolha o tempo e copie o link",
          body: "Clique em 2m, 5m, 10m, 15m ou digite o tempo exato. O visual, a cor e o fundo transparente ficam salvos direto no link.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Barra de link ao vivo do contador para OBS com fundo transparente",
        },
        {
          title: "2. Adicione uma Fonte de Navegador no OBS",
          body: "No painel Fontes do OBS, clique em +, escolha Navegador, cole a URL copiada e defina Largura e Altura iguais à sua cena (por exemplo 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Janela de propriedades da Fonte de Navegador no OBS Studio",
        },
        {
          title: "3. Entre ao vivo com transparência real",
          body: "O relógio aparece limpo por cima da webcam ou do jogo sem fundo preto. Marque «Atualizar navegador quando a cena se tornar ativa» para reiniciar a contagem ao trocar de cena.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Contador transparente sobreposto à cena ao vivo do OBS",
        },
      ],
      bodyHeading: "Temporizador para OBS e cronômetro para OBS direto na Fonte de Navegador",
      bodyParagraphs: [
        "Quem faz live sabe como é chato ter que renderizar um vídeo novo toda vez que muda a tela de «Começando em breve» de 5 para 10 minutos. Com este contador para obs, tudo roda ao vivo dentro da Fonte de Navegador do OBS Studio sem baixar programas, sem scripts e sem gastar espaço no HD.",
        "O fundo já nasce transparente de verdade, então você não precisa aplicar filtro de chroma key nem lutar contra serrilhado ao redor dos números. Além da contagem regressiva tradicional, este temporizador para obs também funciona como cronômetro para obs (contando para cima a partir de 00:00) e como contagem até um horário exato do seu fuso.",
        "Você escolhe o que acontece quando o tempo zera: manter em 00:00, ocultar automaticamente, reiniciar em loop ou mostrar uma frase curta como «AO VIVO». É só copiar a URL atualizada e colar na cena do OBS antes de abrir a transmissão.",
      ],
      relatedHeading: "Continue configurando sua live",
      otherToolLabel: "Contador para stream (OBS, Twitch e TikTok LIVE)",
      guideLabel: "Tutorial passo a passo de OBS Browser Source",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Abrir gerador completo de PNG e WebM",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "Contador para stream | cronômetro transparente para OBS",
      description:
        "Contador para stream grátis com fundo transparente para OBS Studio, Twitch, YouTube e TikTok LIVE. Configure seu timer para live e copie o link.",
      h1: "Contador para stream",
      heroLead:
        "Monte um contador de live transparente em 16:9 ou vertical 9:16 e cole o link direto no OBS Studio, Streamlabs ou TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "Coloque seu contador para stream no ar em 3 passos",
      setupSteps: [
        {
          title: "1. Escolha o formato e o tempo",
          body: "Use 1920x1080 para Twitch e YouTube ou o estilo Vertical Stream (1080x1920) para TikTok LIVE, com atalhos de 2m a 15m.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Painel do contador para stream com botão de copiar link",
        },
        {
          title: "2. Cole na Fonte de Navegador",
          body: "Adicione uma fonte de navegador no OBS, Streamlabs ou TikTok LIVE Studio, cole o link e informe a largura e a altura.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Configuração da fonte de navegador no software de live",
        },
        {
          title: "3. Posicione sobre qualquer cena",
          body: "O fundo transparente permite colocar o cronômetro sobre câmera, gameplay ou arte de intervalo sem recorte.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Cronômetro transparente na tela da transmissão ao vivo",
        },
      ],
      bodyHeading: "Timer para live e contador de live pronto para Twitch, YouTube e TikTok",
      bodyParagraphs: [
        "Um bom contador para stream ajuda a segurar o público enquanto as notificações chegam e o chat esquenta. Em vez de deixar uma tela parada, você coloca um timer para live com números limpos que mostra exatamente quando a transmissão começa ou volta do intervalo.",
        "Para quem transmite na vertical pelo TikTok LIVE Studio, basta ativar o modelo Vertical Stream (1080x1920) para manter a leitura fácil na tela do celular. Já para Twitch e YouTube em 16:9, os presets horizontais entregam alto contraste mesmo com compressão de bitrate durante cenas de jogo movimentadas.",
        "Use o contador de live em telas de espera, pausas «Já volto», sorteios, desafios com tempo limite ou como cronômetro progressivo em maratonas. Tudo fica salvo no link da Fonte de Navegador e pode ser ajustado a qualquer hora sem login.",
      ],
      relatedHeading: "Outras ferramentas para sua transmissão",
      otherToolLabel: "Contador para OBS (setup visual em 3 passos)",
      guideLabel: "Contagem regressiva no Streamlabs: guia para Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Abrir gerador completo de PNG e WebM",
    },
  },
  ja: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS タイマー｜透過背景のカウントダウンをブラウザソースで",
      description:
        "OBS タイマーを動画書き出しなしで作成。時間を選んで透過背景のブラウザソース URL をコピーし、OBS Studio に貼るだけで待機画面や休憩カウントダウンが完成します。",
      h1: "OBS タイマー",
      heroLead:
        "時間とスタイルを選んで URL をコピーするだけ。透過背景の OBS カウントダウンを、ブラウザソースでそのまま配信画面に重ねられます。クロマキー不要です。",
      showVisualSetup: true,
      setupHeading: "OBS タイマーを3ステップで追加する",
      setupSteps: [
        {
          title: "1. 時間を決めて URL をコピー",
          body: "2分・5分・10分・15分の定番プリセット、または好きな分数を選択します。色や透過背景の設定はすべて URL に保存されます。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS タイマーの透過プレビューと URL コピー画面",
        },
        {
          title: "2. OBS でブラウザソースを追加して貼り付け",
          body: "OBS の「ソース」から「+」→「ブラウザ」を選び、URL 欄にコピーしたリンクを貼り付けます。幅と高さは配信キャンバス（例: 1920 x 1080）に合わせます。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS のブラウザソース設定画面で URL と 1920x1080 を入力する図",
        },
        {
          title: "3. 透過背景のまま配信スタート",
          body: "背景透過で描画されるため、待機イラストやゲーム画面の上にそのまま綺麗に重なります。「シーンがアクティブになったときにブラウザを更新」をオンにすると、シーン切替のたびに自動リスタートします。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "OBS 配信画面の上に透過カウントダウンが重なっているプレビュー",
        },
      ],
      bodyHeading: "クロマキー不要で使える透過 OBS カウントダウンとタイマー オーバーレイ",
      bodyParagraphs: [
        "配信前の待機画面やトイレ休憩のたびに動画ファイルを作り直すのは手間がかかります。この OBS タイマーなら、時間を変えて URL をコピーし直すだけで OBS Studio のブラウザソースへすぐ反映できます。プラグインの導入やログインも不要です。",
        "最初から透過背景のタイマー オーバーレイとして描画されるため、クロマキー合成で文字のフチがガタつく心配がありません。等幅数字を採用しているので秒数が進んでも位置がブレず、高フレームレートのゲーム配信や雑談枠でも見やすく保てます。",
        "通常の OBS カウントダウンに加えて、開始時刻ぴったりにゼロになる「指定時刻まで」モードや、RTA・作業配信に便利な「カウントアップ」モードも切り替え可能です。終了後は 00:00 維持、自動非表示、「LIVE START」などのテキスト表示、ループ再生からシーンに合わせて選べます。",
      ],
      relatedHeading: "配信準備に役立つリンク",
      otherToolLabel: "配信タイマー（OBS・Twitch・TikTok LIVE 対応）",
      guideLabel: "OBS ブラウザソース手順ガイドを読む",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "PNG 連番・WebM 書き出し対応のフル生成ツールへ",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "配信タイマー｜透過カウントダウンをOBS・TikTok LIVEに",
      description:
        "OBS・Twitch・YouTube・TikTok LIVE でそのまま使える透過背景の配信タイマー。待機画面のカウントダウン 配信をブラウザソース URL だけで設定できます。",
      h1: "配信タイマー",
      heroLead:
        "横型 16:9（Twitch・YouTube）にも縦型 9:16（TikTok LIVE）にも対応。透過背景のカウントダウン 配信タイマーをブラウザソース URL ひとつで重ねられます。",
      showVisualSetup: false,
      setupHeading: "配信画面への組み込み3ステップ",
      setupSteps: [
        {
          title: "1. プリセットと画面比率を選ぶ",
          body: "横配信は 1920x1080、TikTok LIVE などの縦配信は Vertical Stream（1080x1920）を選び、時間を指定します。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "配信タイマーの設定と URL コピー画面",
        },
        {
          title: "2. 配信ソフトのブラウザソースに貼る",
          body: "OBS Studio、Streamlabs、TikTok LIVE Studio でブラウザソース（リンク）を追加し、URL とサイズを入力します。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "配信ソフトのブラウザソースに URL を設定する図",
        },
        {
          title: "3. 背景透過ですぐに重ねて表示",
          body: "クロマキー不要でカメラ映像や待機画面の上にクリアに配置できます。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "配信画面上に透過表示されたカウントダウンタイマー",
        },
      ],
      bodyHeading: "カウントダウン 配信をスマートにする透過配信タイマー",
      bodyParagraphs: [
        "配信開始前の「まもなく開始」画面や離席中の休憩シーンにカウントダウン タイマー 配信オーバーレイを置いておくと、視聴者が待ち時間を一目で把握でき離脱を防げます。この配信タイマーはブラウザソース URL を発行する仕組みなので、OBS Studio だけでなく Twitch・YouTube Live・TikTok LIVE Studio でも同じ手順で使えます。",
        "縦画面の TikTok LIVE 配信では Vertical Stream スタイルを選ぶだけで 1080x1920 の縦長レイアウトに切り替わり、スマホ画面でも数字が大きく読めます。企画枠の制限時間、作業・勉強配信のポモドーロ管理、配信開始時刻に合わせたカウントダウンなど用途に合わせてモードを切り替えられます。",
        "文字色や終了時メッセージもその場で調整してプレビュー確認できるため、配信の世界観に合わせてすぐに仕上げられます。編集ソフト用の透過動画が欲しいときは、フル生成ツールから PNG 連番や WebM の書き出しも可能です。",
      ],
      relatedHeading: "関連ツール・ガイド",
      otherToolLabel: "OBS タイマー（OBS ブラウザソース3ステップ解説）",
      guideLabel: "Streamlabs カウントダウンタイマーの設定ガイド（Twitch 向け）",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "PNG 連番・WebM 書き出し対応のフル生成ツールへ",
    },
  },
  ko: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS 타이머 | 투명 카운트다운, 브라우저 소스로 바로",
      description:
        "영상 렌더링 없이 OBS 타이머를 바로 만드세요. 시간을 고르고 투명 배경 브라우저 소스 링크를 복사해 OBS Studio에 붙여넣으면 끝입니다.",
      h1: "OBS 타이머",
      heroLead:
        "원하는 시간을 고르고 투명 배경 미리보기를 확인한 뒤 OBS 브라우저 소스 링크를 복사하세요. 플러그인 설치나 크로마키 설정 없이 바로 쓸 수 있습니다.",
      showVisualSetup: true,
      setupHeading: "OBS 타이머 3단계 설정 방법",
      setupSteps: [
        {
          title: "1. 시간을 고르고 링크 복사",
          body: "2분, 5분, 10분, 15분 빠른 프리셋이나 원하는 분·초를 입력하세요. 디자인과 투명 배경 설정이 링크 안에 그대로 저장됩니다.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS 타이머 투명 미리보기와 링크 복사 화면",
        },
        {
          title: "2. OBS에서 브라우저 소스 추가 후 붙여넣기",
          body: "OBS 소스 목록에서 + 버튼을 누르고 브라우저를 선택한 뒤 URL을 붙여넣고 너비와 높이를 캔버스 크기(예: 1920 x 1080)에 맞춥니다.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS 브라우저 소스 속성창에 URL과 1920x1080을 입력하는 예시",
        },
        {
          title: "3. 투명 배경 그대로 방송 시작",
          body: "검은 배경 없이 대기 화면이나 게임 화면 위에 깔끔하게 올라갑니다. '장면이 활성화되면 브라우저 새로 고침'을 체크하면 장면 전환마다 자동으로 다시 시작됩니다.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "OBS 방송 화면 위에 투명 카운트다운 오버레이가 표시된 모습",
        },
      ],
      bodyHeading: "크로마키 없이 바로 쓰는 투명 OBS 타이머 위젯",
      bodyParagraphs: [
        "방송 시작 대기 화면이나 쉬는 시간마다 새 타이머 영상을 뽑아 넣는 건 번거롭습니다. 이 OBS 타이머는 OBS Studio 기본 브라우저 소스로 동작하므로, 시간만 바꿔 링크를 다시 복사하면 즉시 화면에 반영됩니다. 별도 프로그램 설치나 회원가입도 필요 없습니다.",
        "기본 배경이 완전 투명한 OBS 타이머 위젯 형태라 크로마키 필터를 걸 필요가 없고, 숫자 폭이 고정된 폰트를 사용해 초가 줄어들어도 글자가 좌우로 흔들리지 않습니다. 일반 카운트다운은 물론 특정 시각까지 남은 시간을 보여주는 모드와 00:00부터 올라가는 카운트업 스톱워치도 지원합니다.",
        "타이머가 끝났을 때 00:00 유지, 자동 숨김, '방송 시작' 같은 안내 문구 표시, 반복 실행까지 방송 스타일에 맞게 고를 수 있습니다. 치지직, 숲(SOOP), 트위치, 유튜브 라이브 어디서든 OBS로 송출한다면 안정적인 방송 타이머로 활용할 수 있습니다.",
      ],
      relatedHeading: "방송 세팅 이어서 보기",
      otherToolLabel: "방송 타이머 (OBS, 트위치, TikTok LIVE용)",
      guideLabel: "OBS 브라우저 소스 3단계 가이드 보기",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "PNG 및 WebM 영상 내보내기 전체 생성기 열기",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "방송 타이머 | 투명 카운트다운 오버레이",
      description:
        "OBS, 트위치, 유튜브, TikTok LIVE에서 바로 쓰는 투명 배경 방송 타이머. 가로 16:9와 세로 9:16 카운트다운 방송 오버레이 링크를 1초 만에 복사하세요.",
      h1: "방송 타이머",
      heroLead:
        "가로 방송 16:9부터 TikTok LIVE 세로 방송 9:16까지 지원합니다. 투명 카운트다운 오버레이 링크를 복사해 방송 프로그램 브라우저 소스에 바로 붙여넣으세요.",
      showVisualSetup: false,
      setupHeading: "방송 타이머 3단계 적용",
      setupSteps: [
        {
          title: "1. 화면 비율과 시간 선택",
          body: "가로 방송은 1920x1080, 세로 라이브는 Vertical Stream(1080x1920)을 고르고 2분~15분 또는 직접 시간을 입력하세요.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "방송 타이머 설정과 링크 복사 버튼",
        },
        {
          title: "2. OBS나 TikTok LIVE Studio에 링크 추가",
          body: "브라우저 소스(링크 소스)를 추가하고 복사한 URL과 해상도를 입력합니다.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "방송 프로그램 브라우저 소스에 URL 입력",
        },
        {
          title: "3. 캠·게임 화면 위에 투명하게 배치",
          body: "크로마키 없이 어떤 배경 위에도 선명하게 겹쳐집니다.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "실시간 방송 화면 위에 투명하게 표시된 타이머",
        },
      ],
      bodyHeading: "카운트다운 방송과 쉬는 시간, 챌린지까지 한 번에 해결하는 방송 타이머",
      bodyParagraphs: [
        "라이브 시작 전 대기 화면에 깔끔한 방송 타이머를 띄워두면 시청자가 언제 본방송이 시작되는지 바로 알 수 있어 이탈이 줄어듭니다. 이 도구는 카운트다운 방송에 필요한 핵심 설정만 모아 두어, 브라우저에서 미리보기 후 링크 하나만 복사하면 OBS Studio, Streamlabs, TikTok LIVE Studio에 곧바로 적용할 수 있습니다.",
        "세로형 TikTok LIVE 방송을 진행할 때는 Vertical Stream 프리셋을 선택해 1080x1920 화면에 딱 맞는 큼직한 숫자를 배치할 수 있습니다. 가로 16:9 게임·토크 방송에서는 모서리 배치나 네온 스타일을 골라 채팅창과 캠을 가리지 않게 구성하세요.",
        "단순한 카운트다운뿐 아니라 정해진 방송 시작 시각에 맞춘 목표 시각 카운트다운, 공부·작업·스피드런용 카운트업 모드도 함께 제공합니다. 편집 영상용 투명 파일이 필요할 때는 하단 링크로 전체 PNG·WebM 생성기를 바로 열 수 있습니다.",
      ],
      relatedHeading: "관련 방송 도구 및 가이드",
      otherToolLabel: "OBS 타이머 (OBS 브라우저 소스 3단계 안내)",
      guideLabel: "Streamlabs 카운트다운 타이머 가이드 (트위치용)",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "PNG 및 WebM 영상 내보내기 전체 생성기 열기",
    },
  },
  "zh-hant": {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS 倒數計時｜透明背景倒數，瀏覽器源直接用",
      description:
        "免匯出影片的透明背景 OBS 倒數計時工具。選好分鐘數，一鍵複製瀏覽器源連結貼進 OBS Studio，不需綠幕去背即可開播。",
      h1: "OBS 倒數計時",
      heroLead:
        "直接在上方選好時間並預覽透明效果，一鍵複製 OBS 瀏覽器源連結貼上就能倒數。不用安裝外掛，也不需要色鍵去背。",
      showVisualSetup: true,
      setupHeading: "3 步驟把 OBS 倒數計時加進場景",
      setupSteps: [
        {
          title: "1. 選好時長並複製連結",
          body: "點選 2 分、5 分、10 分、15 分快捷預設，或自訂任意時間。樣式、文字顏色與透明背景都會直接儲存在連結裡。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS 倒數計時即時預覽與一鍵複製連結介面",
        },
        {
          title: "2. 在 OBS 新增「瀏覽器」來源並貼上網址",
          body: "在 OBS 來源面板按「+」→「瀏覽器」，貼上剛剛複製的網址，並把寬度與高度設成與畫布一致（例如 1920 x 1080）。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Studio 瀏覽器源設定視窗填入網址與 1920x1080 尺寸",
        },
        {
          title: "3. 透明背景直接上屏開播",
          body: "數字會乾淨地疊在待機圖、遊戲畫面或視訊鏡頭上，沒有黑底。勾選「場景啟用時重新整理瀏覽器」，每次切回待機或休息場景就會自動重跑。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "透明背景倒數計時疊加在 OBS 直播場景畫面",
        },
      ],
      bodyHeading: "免外掛、免去背的透明背景 OBS 倒數計時與直播計時器",
      bodyParagraphs: [
        "開台前準備「即將開播」畫面或中場休息時，如果每次改個時間都要重新算影片檔，實在太耗時間。這個 OBS 倒數計時工具直接產生 OBS 瀏覽器源連結，無論是 Windows 還是 macOS 版 OBS Studio，貼上網址就能立刻跑出透明背景的直播倒數。",
        "畫面預設就是真正的 Alpha 透明通道，不必再套用色鍵濾鏡，也不用擔心文字邊緣出現鋸齒或黑框。字體採用等寬數字設計，秒數跳動時版面完全不晃動，在低位元率串流或手機小螢幕上依然清楚好讀。",
        "除了基本的倒數計時，這個直播計時器也內建「倒數到指定時間」與「正計時」兩種模式：適合用來對準整點開台、紀錄速通或學習陪跑時間。倒數結束後可選擇停在 00:00、自動隱藏、自動循環，或改顯示「LIVE 開始」等自訂字樣，讓你的實況轉場更流暢。",
      ],
      relatedHeading: "繼續完成你的直播設定",
      otherToolLabel: "直播倒數計時器（OBS、Twitch 與 TikTok LIVE）",
      guideLabel: "閱讀 OBS 瀏覽器源 3 步驟教學",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "開啟完整 PNG 序列與 WebM 透明影片生成器",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "直播倒數計時器｜透明背景，OBS 與 TikTok LIVE 直接用",
      description:
        "免費透明背景直播倒數計時器，支援橫式 16:9 與直式 9:16。複製瀏覽器源連結即可在 OBS、Twitch、YouTube 與 TikTok LIVE 立即上屏。",
      h1: "直播倒數計時器",
      heroLead:
        "專為實況與直式直播打造的透明直播倒數工具。支援 16:9 與 9:16 畫布，選好時間一鍵複製連結，貼進 OBS、Twitch 工具或 TikTok LIVE Studio 就能開播。",
      showVisualSetup: false,
      setupHeading: "3 步驟把直播倒數放到畫面上",
      setupSteps: [
        {
          title: "1. 選擇版型與時間",
          body: "Twitch 與 YouTube 建議選 1920x1080，TikTok LIVE 直式開播可切換 Vertical Stream（1080x1920），再選 2 至 15 分鐘。",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "設定直播倒數計時器並複製連結",
        },
        {
          title: "2. 貼進直播軟體的瀏覽器來源",
          body: "在 OBS Studio、Streamlabs 或 TikTok LIVE Studio 新增瀏覽器來源，貼上連結並輸入對應寬高。",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "在直播軟體瀏覽器來源填入網址與寬高",
        },
        {
          title: "3. 透明疊加在任何場景上",
          body: "免設綠幕去背，直接疊在待機畫面、鏡頭或遊戲畫面上都能保持清晰。",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "直播倒數透明疊加於實況場景上",
        },
      ],
      bodyHeading: "一套直播倒數計時器，同時搞定 Twitch、YouTube 與 TikTok LIVE",
      bodyParagraphs: [
        "開播前五分鐘放上清楚的直播倒數，可以讓提早進場的觀眾知道還要等多久，聊天室也更容易熱絡起來。這頁的直播倒數計時把最常用的實況功能濃縮在第一屏：選預設時間、切換透明背景與樣式，立刻拿到可直接貼上的即時連結，完全免登入、免下載。",
        "如果你在 TikTok LIVE Studio 用直式畫面開台，只要點選 Vertical Stream 樣式或把畫布切換成 1080x1920，直播計時器就會自動適配手機直屏比例，不需手動裁切。做 Twitch 或 YouTube 遊戲實況時，則可用橫式樣式放在角落或中場休息畫面。",
        "無論是開播待機、中場休息、抽獎限時、挑戰計時，或是用正計時記錄讀書與長時間馬拉松，都能在這裡一鍵完成設定。若剪輯影片時需要離線透明素材，也能切換到完整生成器匯出 PNG 序列或 WebM 透明影片。",
      ],
      relatedHeading: "相關直播工具與教學",
      otherToolLabel: "OBS 倒數計時（OBS 瀏覽器源 3 步驟圖解）",
      guideLabel: "Streamlabs 倒數計時器教學（適用 Twitch）",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "開啟完整 PNG 序列與 WebM 透明影片生成器",
    },
  },
  de: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "A",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS Timer & OBS Countdown | Transparente Browserquelle",
      description:
        "Kostenloser OBS Timer und OBS Countdown als transparente Browserquelle. Dauer wählen, Live-Link kopieren und ohne Greenscreen direkt in OBS Studio starten.",
      h1: "OBS Timer & OBS Countdown",
      heroLead:
        "Erstelle in Sekunden einen transparenten Timer für OBS: Dauer wählen, Live-Vorschau prüfen und den Browserquellen-Link direkt in OBS Studio einfügen. Ohne Videoexport, ohne Plugin und ohne Greenscreen.",
      showVisualSetup: true,
      setupHeading: "OBS Timer in 3 Schritten als Browserquelle einbinden",
      setupSteps: [
        {
          title: "1. Dauer wählen und Live-Link kopieren",
          body: "Wähle eine Schnellwahl wie 2m, 5m, 10m, 15m oder gib eine eigene Zeit ein. Stil, Ziffernfarbe und transparenter Hintergrund werden direkt in der URL gespeichert.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS Timer Vorschau mit 05:00 Countdown und Link-Kopierleiste",
        },
        {
          title: "2. Browserquelle in OBS Studio hinzufügen",
          body: "Klicke in OBS unter Quellen auf +, wähle Browser, füge die kopierte URL ein und stelle Breite und Höhe passend zu deiner Szene ein (z. B. 1920 x 1080).",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Studio Browserquellen-Einstellungen mit URL und 1920x1080",
        },
        {
          title: "3. Direkt mit transparentem Hintergrund live gehen",
          body: "Dein OBS Countdown schwebt sauber ohne schwarzen Kasten über Webcam, Gameplay oder Startbildschirm. Aktiviere \"Browser aktualisieren, wenn Szene aktiv wird\", damit der Timer bei jedem Szenenwechsel neu startet.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparenter OBS Countdown über einer Live-Szene in OBS Studio",
        },
      ],
      bodyHeading: "Transparenter Timer für OBS ohne Plugin und ohne Chroma Key",
      bodyParagraphs: [
        "Ein Live-Timer für OBS über die eingebaute OBS Browserquelle spart dir jedes Mal das erneute Rendern, wenn dein Startbildschirm statt fünf plötzlich zehn Minuten dauert. Du stellst einfach die gewünschte Zeit ein, kopierst den aktualisierten Link und fügst ihn direkt in OBS Studio unter Windows, macOS oder Linux ein.",
        "Weil der OBS Countdown von Haus aus mit echtem Alpha-Kanal rendert, brauchst du weder Greenscreen noch Chroma Key oder Farbfilter. Alle Presets nutzen Ziffern mit fester Laufweite, damit beim Herunterzählen nichts wackelt und dein OBS Timer auch bei niedriger Stream-Bitrate klar lesbar bleibt.",
        "Neben dem klassischen Countdown für Start- und Pausen-Szenen unterstützt der Timer auch den Modus \"Bis Uhrzeit\" für feste Startzeiten sowie eine Stoppuhr ab 00:00 für Speedruns, Challenges und Lern-Streams. Nach Ablauf kannst du bei 00:00 stehen bleiben, den Timer ausblenden, automatisch neu starten oder einen eigenen Text wie JETZT LIVE anzeigen.",
      ],
      faqHeading: "Häufige Fragen zum OBS Timer",
      faqItems: [
        {
          question: "Brauche ich ein Plugin oder einen Download für diesen OBS Timer?",
          answer:
            "Nein. Der Timer läuft direkt über die eingebaute Browserquelle in OBS Studio. Link hier kopieren, als Browserquelle einfügen und der transparente OBS Countdown startet sofort auf Windows, macOS und Linux.",
        },
        {
          question: "Wie startet der OBS Countdown bei jedem Szenenwechsel automatisch neu?",
          answer:
            "Öffne in OBS die Eigenschaften der Browserquelle und setze den Haken bei \"Browser aktualisieren, wenn Szene aktiv wird\". Sobald du in deine Start- oder Pausen-Szene wechselst, beginnt der Timer für OBS wieder von vorn.",
        },
        {
          question: "Ist der Hintergrund in OBS Studio wirklich transparent?",
          answer:
            "Ja. Solange Hintergrund auf Transparent steht, liefert der Live-Link einen echten transparenten Hintergrund für OBS. Du brauchst keinen Greenscreen und keinen Chroma-Key-Filter.",
        },
        {
          question: "Kann ich am Ende des Countdowns einen eigenen Text wie JETZT LIVE anzeigen?",
          answer:
            "Ja. Wähle unter \"Nach Ablauf\" die Option \"Text anzeigen\" und gib bis zu 40 Zeichen ein, zum Beispiel JETZT LIVE oder GLEICH DA. Alternativ bleibt der Timer bei 00:00 stehen, blendet sich aus oder startet in einer Schleife neu.",
        },
      ],
      relatedHeading: "Weitere Tools für deinen Stream",
      otherToolLabel: "Stream Timer (OBS, Twitch, YouTube & TikTok LIVE)",
      guideLabel: "OBS Browserquellen-Anleitung in 3 Schritten",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Kompletten PNG- und WebM-Generator öffnen",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "A",
      defaultTemplateId: "twitch-neon",
      title: "Stream Timer | Transparenter Countdown für OBS & Twitch",
      description:
        "Kostenloser Stream Timer mit transparentem Hintergrund für OBS Studio, Twitch, YouTube Live und TikTok LIVE. Timer für Stream anpassen und Live-Link kopieren.",
      h1: "Stream Timer",
      heroLead:
        "Erstelle einen transparenten Timer für deinen Stream oder Countdown für den Stream in 16:9 oder vertikalem 9:16. Ideal für OBS Studio, Twitch, YouTube Live und TikTok LIVE Studio.",
      showVisualSetup: false,
      setupHeading: "Stream Timer in 3 Schritten live schalten",
      setupSteps: [
        {
          title: "1. Format, Stil und Dauer wählen",
          body: "Wähle 1920x1080 (16:9) für Twitch und YouTube oder Vertical Stream (1080x1920, 9:16) für TikTok LIVE. Stelle 2m, 5m, 10m, 15m oder eine eigene Zeit ein.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Stream Timer konfigurieren und Live-Link kopieren",
        },
        {
          title: "2. Live-Link als Browserquelle einfügen",
          body: "Füge die kopierte URL in OBS Studio, Streamlabs Desktop oder TikTok LIVE Studio als Browserquelle hinzu und übernimm Breite und Höhe aus dem Hinweis.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Browserquelle mit Live-Timer-Link einrichten",
        },
        {
          title: "3. Transparent über jeder Stream-Szene nutzen",
          body: "Dein Stream-Countdown liegt ohne Greenscreen sauber über Webcam, Gameplay oder Pausenbildschirm.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Transparenter Stream Timer in einer Live-Szene",
        },
      ],
      bodyHeading:
        "Ein transparenter Timer für deinen Stream auf OBS, Twitch, YouTube und TikTok LIVE",
      bodyParagraphs: [
        "Ein klarer Stream-Timer hält Zuschauer bei Startbildschirmen, kurzen Pausen und Live-Challenges in deinem Kanal, weil sofort sichtbar ist, wann es weitergeht. Alle Einstellungen stecken direkt im Live-Link, sodass du den Countdown für den Stream vor jeder Sendung in Sekunden anpassen kannst.",
        "Ob Querformat 16:9 für OBS Studio, Twitch und YouTube Live oder Hochformat 9:16 für TikTok LIVE Studio: Mit einem Klick wechselst du zwischen 1920x1080, 1280x720 und 1080x1920, ohne Ziffern zu beschneiden oder unscharf zu skalieren.",
        "Du kannst den Stream-Timer als klassischen Countdown, als feste Ziel-Uhrzeit für geplante Premieren oder als Stoppuhr ab 00:00 einsetzen. Und wenn du für Schnittprogramme wie Premiere Pro, DaVinci Resolve oder CapCut lieber eine Offline-Datei brauchst, wechselst du mit einem Klick in den kompletten PNG- und WebM-Generator.",
      ],
      faqHeading: "Häufige Fragen zum Stream Timer",
      faqItems: [
        {
          question: "Mit welchen Streaming-Programmen funktioniert der Stream Timer?",
          answer:
            "Der Live-Link funktioniert in jeder Broadcast-Software mit Browserquelle oder Link-Quelle, darunter OBS Studio, Streamlabs Desktop, TikTok LIVE Studio, vMix und XSplit.",
        },
        {
          question: "Wie erstelle ich einen vertikalen Countdown für TikTok LIVE?",
          answer:
            "Wähle den Overlay-Stil \"Vertical Stream\" oder stelle die Auflösung auf 1080x1920 (9:16), kopiere den Link und füge ihn in TikTok LIVE Studio mit Breite 1080 und Höhe 1920 als Browserquelle ein.",
        },
        {
          question:
            "Bleibt der Timer für deinen Stream synchron, wenn ich bis zu einer Uhrzeit herunterzähle?",
          answer:
            "Ja. Im Modus \"Bis Uhrzeit\" speichert der Link den genauen Ziel-Zeitpunkt in deiner Zeitzone. Selbst wenn du die Quelle neu lädst, zeigt der Stream Timer sofort die exakte Restzeit.",
        },
      ],
      relatedHeading: "Weitere Streaming-Tools und Anleitungen",
      otherToolLabel: "OBS Timer & OBS Countdown (3-Schritte-Setup für OBS)",
      guideLabel: "Streamlabs Countdown Timer: Anleitung für Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Kompletten PNG- und WebM-Generator öffnen",
    },
  },
};
