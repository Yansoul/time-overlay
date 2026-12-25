import type { PopupTimerPageCopy } from "./types";

export const popupTimerLocalesA = {
  "zh-hans": {
    title: "悬浮计时器: 桌面置顶倒计时与秒表小窗 | Time Overlay",
    description:
      "免费在线悬浮计时器，一键弹出置顶倒计时与秒表小窗，支持画中画置顶、独立小窗、4套高对比皮肤、柔和提示音与超时正计时，无需安装。",
    h1: "悬浮置顶计时器",
    heroLead:
      "无需下载客户端或插件，一键弹出始终置顶的极简倒计时与秒表小窗。演讲、会议、专注学习、写代码随时一眼掌控时间。",
    eyebrow: "始终置顶 · 极速悬浮计时",
    sections: [
      {
        heading: "为什么选择网页端悬浮置顶计时器",
        paragraphs: [
          "在全屏演示 PPT、线上会议分享、专注写作或编程冲刺时，频繁切换标签页看时间会打断思路。使用始终置顶的悬浮小窗，让你在任意软件上方都能清晰掌握剩余时间。",
          "打开即默认 10 分钟倒计时，点击数字可直接修改时长，或一键点选 1m / 5m / 10m / 15m / 25m / 45m / 60m 快捷胶囊，再点一下主按钮立即弹出并开始计时。",
        ],
        bullets: [
          "基于目标时间戳计算，切到后台也毫秒级精准，绝不漂移。",
          "非悬停极简无打扰，鼠标移入自动浮出暂停、+1m 加时、重置、静音与换肤控制条。",
          "内置极简暗黑、清爽亮白、演讲高对比黑黄红、专注绿 4 套质感皮肤。",
        ],
      },
      {
        heading: "画中画置顶与独立小窗全端自适应",
        paragraphs: [
          "根据当前设备与浏览器自动选择最佳悬浮体验: 桌面端优先原生画中画悬浮置顶于全部窗口之上，也可一键以独立迷你小窗打开，即使关闭原网页或放在副屏也能独立运行。",
          "手机与平板端点击后自动进入全屏大字专注模式并保持屏幕常亮，同时支持一键切入画中画悬浮。",
        ],
      },
      {
        heading: "秒表计时、到点提示音与预设链接",
        paragraphs: [
          "顶部可一键切换悬浮秒表模式，记录会议耗时、练习节奏或直播片段。倒计时到点时自动播放浏览器本地合成的柔和提示音，并可开启超时红字正计时 (+MM:SS)。",
          "最近使用的 3 个自定义时长自动保存在本地，还可以复制预设链接或收藏为书签，下次一键直达常用配置。",
        ],
      },
    ],
    faqHeading: "常见问题",
    faqItems: [
      {
        question: "悬浮计时器如何实现始终置顶在其他软件上方？",
        answer:
          "点击弹出悬浮计时器后，工具会优先调用系统原生画中画窗口，让计时器稳稳浮在 PPT、会议软件和编辑器上方；同时也提供独立迷你小窗入口，适合双屏挂机或关闭主标签页使用。",
      },
      {
        question: "切到后台或其他窗口后，计时会变慢或卡住吗？",
        answer:
          "不会。倒计时与秒表全程基于真实目标时间戳实时计算，视频画中画采用独立 Web Worker 心跳驱动画面更新，避免后台降频导致的卡顿或漂移。",
      },
      {
        question: "到点提醒需要联网下载音频文件吗？",
        answer:
          "不需要。提示音通过 Web Audio API 在本地实时合成，零外部依赖，可在悬浮小窗内一键静音或取消静音。",
      },
      {
        question: "手机上如何使用悬浮计时器？",
        answer:
          "移动端默认进入大字全屏专注模式并自动启用防息屏常亮，轻点屏幕即可显示控制条，也可以点击界面里的画中画按钮将计时器悬浮在其他应用上方。",
      },
    ],
    relatedHeading: "更多免费计时工具",
    relatedLinks: {
      stageTimer: "舞台同步计时器: 多屏实时控场倒计时",
      presentationTimer: "演示演讲计时器: 绿黄红三色控时提醒",
      presenterTimer: "演讲者隐私计时器: 仅自己可见的桌面控时方案",
      obsTimer: "OBS 倒计时: 透明背景直播浏览器源",
      home: "透明计时器生成器: 导出视频剪辑用 PNG 与 WebM",
    },
  },
  "zh-hant": {
    title: "懸浮計時器: 桌面置頂倒數計時與碼錶小視窗 | Time Overlay",
    description:
      "免費線上懸浮計時器，一鍵彈出置頂倒數計時與碼錶小視窗，支援子母畫面置頂、獨立小視窗、4套高對比風格與柔和提示音，免安裝即用。",
    h1: "懸浮置頂計時器",
    heroLead:
      "免下載軟體與擴充套件，一鍵彈出始終置頂的極簡倒數計時與碼錶小視窗。簡報、會議、專注學習隨時掌握時間。",
    eyebrow: "始終置頂 · 極速懸浮計時",
    sections: [
      {
        heading: "跨軟體始終置頂的極簡倒數與碼錶",
        paragraphs: [
          "進行簡報、線上會議或專注工作時，不必來回切換分頁查看時間。點選快捷時長或直接點擊數字修改時間，按下主按鈕即可立即彈出置頂小視窗並自動開始計時。",
          "全程採用真實時間戳計算，即使視窗退至背景依然精準無漂移，並支援到點柔和提示音與超時紅字正計時 (+MM:SS)。",
        ],
        bullets: [
          "內建極簡暗黑、清爽亮白、演講高對比與專注綠 4 套風格，一鍵切換。",
          "支援桌面原生子母畫面置頂、獨立迷你小視窗，以及行動端全螢幕防休眠專注模式。",
          "本地自動記憶最近 3 組常用時長，並可複製預設連結或加入書籤一鍵啟動。",
        ],
      },
    ],
    faqHeading: "常見問題",
    faqItems: [
      {
        question: "懸浮計時器如何在其他視窗上方保持顯示？",
        answer:
          "點擊彈出懸浮計時器後，系統會依瀏覽器自動啟用原生子母畫面視窗置頂於所有應用之上；您也可以選擇以獨立小視窗開啟，即使關閉原本分頁仍可持續計時。",
      },
      {
        question: "切換到背景分頁時計時會延遲嗎？",
        answer:
          "不會。所有倒數與碼錶皆以真實系統時間戳計算，並搭配獨立背景心跳更新畫面，確保長時間運行依然準確。",
      },
      {
        question: "行動裝置可以使用嗎？",
        answer:
          "可以。手機與平板會自動進入大字全螢幕專注畫面並開啟螢幕恆亮，同時提供一鍵子母畫面懸浮按鈕。",
      },
    ],
    relatedHeading: "更多免費計時工具",
    relatedLinks: {
      stageTimer: "舞台同步計時器: 多螢幕即時控場",
      presentationTimer: "簡報計時器: 綠黃紅分段提醒",
      presenterTimer: "演講者計時器: 螢幕分享私密計時",
      obsTimer: "OBS 倒數計時: 透明背景直播瀏覽器源",
      home: "透明計時器生成器: 匯出剪輯用透明素材",
    },
  },
  ja: {
    title: "ポップアップタイマー: 最前面に常に表示できるフローティングタイマー | Time Overlay",
    description:
      "インストール不要の無料ポップアップタイマー。スライドや会議画面の最前面に常に表示できるカウントダウンとストップウォッチを1クリック起動。",
    h1: "最前面表示ポップアップタイマー",
    heroLead:
      "アプリや拡張機能のインストール不要。プレゼン、会議、作業画面の最前面にすっきり表示できるフローティングタイマーを1クリックで起動できます。",
    eyebrow: "最前面表示 · フローティングタイマー",
    sections: [
      {
        heading: "あらゆる作業画面の最前面で時間を確認",
        paragraphs: [
          "プレゼン資料の発表中やオンライン会議、集中作業中にタブを切り替えて残り時間を確認する必要はありません。1分・5分・10分・15分・25分・45分・60分のプリセットや直接入力から、1クリックで最前面の小型タイマーを起動できます。",
          "時刻計算には実時間のタイムスタンプを使用しているため、バックグラウンドでも誤差なく正確にカウントします。終了チャイム音と超過カウント (+MM:SS) にも対応しています。",
        ],
        bullets: [
          "ミニマルダーク、クリアライト、ステージ高コントラスト、フォーカスグリーンの4テーマ。",
          "ホバーまたはタップで一時停止、+1分延長、リセット、ミュート、テーマ切替を操作。",
          "プリセットURLのコピーとブックマーク登録で、いつもの設定を次回すぐ呼び出し可能。",
        ],
      },
      {
        heading: "デスクトップでもモバイルでも最適な表示に自動適応",
        paragraphs: [
          "デスクトップではピクチャインピクチャによる最前面表示と、タブを閉じても動き続ける独立ミニウィンドウの両方に対応。スマートフォンではスリープ防止付きの全画面集中表示とピクチャインピクチャが使えます。",
        ],
      },
    ],
    faqHeading: "よくある質問",
    faqItems: [
      {
        question: "他のアプリの上に常に表示できますか？",
        answer:
          "はい。デスクトップブラウザではネイティブのピクチャインピクチャウィンドウでスライドや会議アプリの最前面に固定表示されます。タブを閉じたい場合は独立ミニウィンドウでも起動できます。",
      },
      {
        question: "タブをバックグラウンドにしても時間はずれませんか？",
        answer:
          "ずれません。目標時刻との差分で計算し、動画ピクチャインピクチャ時も専用Web Workerで描画を更新するため、バックグラウンドでも正確に表示されます。",
      },
      {
        question: "カウントダウンとストップウォッチの両方に使えますか？",
        answer:
          "はい。上部の切替タブから1クリックでカウントダウンとストップウォッチを切り替えられます。",
      },
    ],
    relatedHeading: "関連する無料タイマー",
    relatedLinks: {
      stageTimer: "ステージタイマー: 複数画面でリアルタイム同期",
      presentationTimer: "プレゼンタイマー: 残り時間で色が変わる発表向け計時",
      presenterTimer: "発表者タイマー: 画面共有時に自分だけ見えるタイマー",
      obsTimer: "OBS タイマー: 配信向けの透過ブラウザソース",
      home: "タイマー生成ツール: 動画編集向け透過素材を書き出し",
    },
  },
  ko: {
    title: "팝업 타이머: 항상 위에 떠있는 카운트다운 및 스톱워치 | Time Overlay",
    description:
      "설치 없이 바로 쓰는 무료 팝업 타이머. 발표, 회의, 작업 창 위에 항상 떠 있는 카운트다운과 스톱워치를 클릭 한 번으로 띄워보세요.",
    h1: "항상 위에 뜨는 팝업 타이머",
    heroLead:
      "프로그램 설치나 로그인 없이 발표 슬라이드, 화상 회의, 공부 화면 위에 깔끔하게 떠 있는 플로팅 카운트다운과 스톱워치를 1클릭으로 실행하세요.",
    eyebrow: "항상 위 고정 · 플로팅 타이머",
    sections: [
      {
        heading: "다른 창 위에서도 한눈에 보는 항상 위 타이머",
        paragraphs: [
          "발표하거나 코딩, 강의를 진행할 때 시간을 보려고 탭을 바꿀 필요가 없습니다. 1분, 5분, 10분, 15분, 25분, 45분, 60분 프리셋을 누르거나 숫자를 바로 입력한 뒤 버튼 한 번으로 미니 창을 띄울 수 있습니다.",
          "목표 타임스탬프 기준으로 계산해 백그라운드에서도 오차가 없으며, 부드러운 종료 알림음과 초과 시간(+MM:SS) 표시를 지원합니다.",
        ],
        bullets: [
          "미니멀 다크, 크리스프 라이트, 발표 고대비, 포커스 그린 4가지 고대비 테마.",
          "마우스를 올리면 일시정지, +1분 추가, 초기화, 음소거, 테마 변경 버튼이 부드럽게 나타납니다.",
          "최근 사용한 3개 시간이 자동 저장되며 프리셋 링크와 북마크로 바로 재실행할 수 있습니다.",
        ],
      },
      {
        heading: "PIP 팝업, 독립 창, 모바일 집중 모드 자동 최적화",
        paragraphs: [
          "데스크톱에서는 브라우저 환경에 맞춰 PIP 항상 위 창이나 독립 미니 창으로 유연하게 열리며, 모바일에서는 화면 꺼짐 방지(Wake Lock)가 적용된 전체 화면 집중 모드와 PIP를 제공합니다.",
        ],
      },
    ],
    faqHeading: "자주 묻는 질문",
    faqItems: [
      {
        question: "다른 앱 위에도 타이머가 계속 떠 있나요?",
        answer:
          "네. 데스크톱에서는 네이티브 Picture-in-Picture 창으로 슬라이드나 화상 회의 창 위에 항상 고정되며, 원래 탭을 닫고 싶을 때는 독립 미니 창으로 실행할 수 있습니다.",
      },
      {
        question: "창을 백그라운드에 두면 타이머가 느려지지 않나요?",
        answer:
          "아니요. 실제 시각 타임스탬프 차이로 시간을 계산하고 전용 Web Worker 하트비트를 사용해 백그라운드에서도 정확하게 동작합니다.",
      },
      {
        question: "스톱워치 모드로도 사용할 수 있나요?",
        answer:
          "네. 상단에서 카운트다운과 스톱워치를 즉시 전환해 플로팅 창으로 띄울 수 있습니다.",
      },
    ],
    relatedHeading: "함께 쓰기 좋은 무료 타이머",
    relatedLinks: {
      stageTimer: "무대 동기화 타이머: 여러 화면 실시간 연동",
      presentationTimer: "발표 타이머: 녹색, 노랑, 빨강 단계별 알림",
      presenterTimer: "발표자 타이머: 화면 공유 중 나만 보는 타이머",
      obsTimer: "OBS 타이머: 방송용 투명 브라우저 소스",
      home: "투명 타이머 생성기: 영상 편집용 PNG 및 WebM 내보내기",
    },
  },
  es: {
    title: "Temporizador flotante: cuenta regresiva y cronómetro siempre visible | Time Overlay",
    description:
      "Abre gratis un temporizador flotante siempre visible sobre presentaciones, reuniones y apps. Elige cuenta regresiva o cronómetro y empieza en un clic.",
    h1: "Temporizador flotante siempre visible",
    heroLead:
      "Mantén una cuenta regresiva o cronómetro siempre visible sobre tus diapositivas, videollamadas o editor en un solo clic. Sin descargas ni registro.",
    eyebrow: "Siempre visible en pantalla",
    sections: [
      {
        heading: "Temporizador siempre visible para presentaciones y enfoque",
        paragraphs: [
          "Controla el tiempo sin cambiar de pestaña mientras presentas, das clase o trabajas en bloques de concentración. Elige un acceso rápido de 1m a 60m o haz clic en los números para escribir cualquier duración.",
          "El reloj usa marcas de tiempo reales para mantenerse exacto incluso en segundo plano, con aviso sonoro suave y contador opcional de tiempo extra (+MM:SS).",
        ],
        bullets: [
          "Cuatro temas de alto contraste: Oscuro minimal, Claro nítido, Escenario alto contraste y Verde enfoque.",
          "Pasa el cursor o toca la ventana flotante para pausar, sumar +1m, reiniciar, silenciar o cambiar tema.",
          "Guarda tus últimos tres tiempos automáticamente y comparte o marca tu enlace preajustado.",
        ],
      },
    ],
    faqHeading: "Preguntas frecuentes",
    faqItems: [
      {
        question: "¿Cómo se mantiene el temporizador encima de otras ventanas?",
        answer:
          "En escritorio abre una ventana nativa Picture-in-Picture siempre en primer plano, o una mini ventana independiente si prefieres cerrar esta pestaña.",
      },
      {
        question: "¿Funciona también en teléfonos y tabletas?",
        answer:
          "Sí. En móvil abre una vista de enfoque a pantalla completa con pantalla siempre activa y opción de imagen en imagen.",
      },
      {
        question: "¿Puedo usarlo como cronómetro flotante?",
        answer:
          "Sí. Cambia a Cronómetro en la parte superior y abre la ventana flotante con un clic.",
      },
    ],
    relatedHeading: "Más herramientas gratuitas de tiempo",
    relatedLinks: {
      stageTimer: "Temporizador de escenario: sincronización en vivo",
      presentationTimer: "Temporizador de presentación: alertas de color",
      presenterTimer: "Temporizador para ponentes: visible solo en tu pantalla",
      obsTimer: "Temporizador para OBS: enlace transparente para directos",
      home: "Generador de temporizadores: exporta PNG y WebM",
    },
  },
  pt: {
    title: "Cronômetro flutuante: temporizador sempre no topo da tela | Time Overlay",
    description:
      "Abra um cronômetro flutuante grátis sempre no topo de slides, reuniões e estudos. Alterne contagem regressiva ou cronômetro e comece em um clique.",
    h1: "Cronômetro flutuante sempre no topo",
    heroLead:
      "Deixe uma contagem regressiva ou cronômetro sempre visível por cima de slides, chamadas de vídeo e apps com um clique. Sem instalar nada.",
    eyebrow: "Sempre no topo da tela",
    sections: [
      {
        heading: "Temporizador sempre visível para foco e apresentações",
        paragraphs: [
          "Acompanhe cada minuto sem trocar de aba durante reuniões, aulas ou sessões de foco. Escolha atalhos de 1m a 60m ou clique direto nos números para editar o tempo.",
          "O cálculo por timestamp real mantém a precisão mesmo em segundo plano, com alerta sonoro suave e modo de tempo extra (+MM:SS).",
        ],
        bullets: [
          "Quatro visuais legíveis: Escuro minimal, Claro limpo, Alto contraste de palco e Verde foco.",
          "Passe o mouse ou toque para pausar, somar +1m, reiniciar, silenciar ou trocar o visual.",
          "Funciona com Picture-in-Picture, janela independente e modo foco em tela cheia no celular.",
        ],
      },
    ],
    faqHeading: "Perguntas frequentes",
    faqItems: [
      {
        question: "Como o cronômetro fica por cima de outros aplicativos?",
        answer:
          "No computador, o botão principal abre uma janela Picture-in-Picture sempre no topo, além da opção de mini janela independente para continuar mesmo se você fechar esta aba.",
      },
      {
        question: "O tempo atrasa quando mudo de janela?",
        answer:
          "Não. A contagem usa o relógio real do sistema e um Web Worker dedicado para atualizar o vídeo Picture-in-Picture sem travar.",
      },
      {
        question: "Posso salvar meu tempo favorito?",
        answer:
          "Sim. Seus 3 tempos recentes ficam salvos no navegador e você pode copiar um link predefinido ou criar um favorito.",
      },
    ],
    relatedHeading: "Outras ferramentas de timer",
    relatedLinks: {
      stageTimer: "Timer de palco: sincronização em tempo real",
      presentationTimer: "Timer de apresentação: alertas visuais para palestrantes",
      presenterTimer: "Timer para apresentador: discreto na sua tela",
      obsTimer: "Contador para OBS: fonte transparente para lives",
      home: "Gerador de timer: exporte PNG e WebM para edição",
    },
  },
  ru: {
    title: "Плавающий таймер поверх всех окон: отсчет и секундомер | Time Overlay",
    description:
      "Бесплатный плавающий таймер поверх всех окон для презентаций, звонков и работы. Обратный отсчет и секундомер, 4 темы, звуковой сигнал, без установки.",
    h1: "Плавающий таймер поверх окон",
    heroLead:
      "Откройте минималистичный таймер или секундомер поверх слайдов, видеозвонков и рабочих окон в один клик. Без установки программ и регистрации.",
    eyebrow: "Всегда поверх всех окон",
    sections: [
      {
        heading: "Таймер поверх всех окон без лишних действий",
        paragraphs: [
          "Контролируйте время выступлений, созвонов и фокус-сессий, не переключаясь между вкладками. Выберите пресет от 1 до 60 минут или нажмите прямо на цифры, чтобы задать нужное время.",
          "Точный расчет по системной метке времени исключает задержки в фоновом режиме. Доступны мягкий сигнал завершения и красный счетчик превышения (+MM:SS).",
        ],
        bullets: [
          "Четыре контрастные темы: Темная, Светлая, Сцена (черный, янтарный, красный) и Зеленый фокус.",
          "Наведите курсор для паузы, добавления +1m, сброса, отключения звука и смены темы.",
          "Автоматическая адаптация: Picture-in-Picture, отдельное мини-окно и полноэкранный режим на телефоне.",
        ],
      },
    ],
    faqHeading: "Частые вопросы",
    faqItems: [
      {
        question: "Как таймер остается поверх других программ?",
        answer:
          "На компьютере открывается системное окно Picture-in-Picture поверх всех приложений. Также можно запустить независимое мини-окно, которое продолжает работать даже после закрытия основной вкладки.",
      },
      {
        question: "Сбивается ли отсчет при сворачивании браузера?",
        answer:
          "Нет. Время вычисляется по целевой метке времени, а для видео-PiP используется фоновый Web Worker.",
      },
      {
        question: "Есть ли режим секундомера?",
        answer:
          "Да, переключитесь на вкладку Секундомер вверху и откройте плавающее окно в один клик.",
      },
    ],
    relatedHeading: "Другие бесплатные таймеры",
    relatedLinks: {
      stageTimer: "Сценический таймер: синхронизация на нескольких экранах",
      presentationTimer: "Таймер для презентаций: цветовые подсказки докладчику",
      presenterTimer: "Таймер докладчика: приватный отсчет при показе экрана",
      obsTimer: "Таймер для OBS: прозрачный источник для стрима",
      home: "Генератор таймеров: экспорт PNG и WebM для монтажа",
    },
  },
  fr: {
    title: "Minuteur flottant toujours au premier plan: chrono et compte à rebours | Time Overlay",
    description:
      "Lancez gratuitement un minuteur flottant toujours visible au dessus de vos présentations et appels. Compte à rebours ou chronomètre en un clic.",
    h1: "Minuteur flottant toujours visible",
    heroLead:
      "Affichez un compte à rebours ou chronomètre toujours au premier plan par dessus vos diapositives, visioconférences et éditeurs en un clic. Sans installation.",
    eyebrow: "Toujours au premier plan",
    sections: [
      {
        heading: "Un minuteur toujours visible pour rester concentré",
        paragraphs: [
          "Gardez l'œil sur le temps pendant vos présentations, ateliers ou sessions de travail sans quitter votre fenêtre active. Sélectionnez une durée rapide ou cliquez sur les chiffres pour saisir votre propre temps.",
          "Le décompte repose sur l'horloge système réelle pour rester précis en arrière-plan, avec signal sonore doux et dépassement rouge (+MM:SS) en option.",
        ],
        bullets: [
          "Quatre thèmes contrastés: Sombre minimal, Clair net, Scène haut contraste et Vert focus.",
          "Survolez la fenêtre flottante pour mettre en pause, ajouter +1m, réinitialiser ou couper le son.",
          "Adaptation automatique: Picture-in-Picture, fenêtre indépendante ou plein écran anti-veille sur mobile.",
        ],
      },
    ],
    faqHeading: "Questions fréquentes",
    faqItems: [
      {
        question: "Comment le minuteur reste-t-il au dessus des autres applications ?",
        answer:
          "Sur ordinateur, le bouton ouvre une fenêtre native Picture-in-Picture toujours au premier plan, ou une mini fenêtre indépendante si vous souhaitez fermer l'onglet principal.",
      },
      {
        question: "Le chronomètre reste-t-il fiable en arrière-plan ?",
        answer:
          "Oui. Chaque seconde est calculée à partir d'un horodatage réel, sans dérive même lorsque l'onglet passe en arrière-plan.",
      },
      {
        question: "Puis-je enregistrer un lien avec mes réglages ?",
        answer:
          "Oui. Copiez le lien préréglé ou ajoutez-le en favori pour retrouver instantanément votre durée, votre mode et votre thème.",
      },
    ],
    relatedHeading: "Autres outils de minuterie gratuits",
    relatedLinks: {
      stageTimer: "Minuteur de scène: synchronisation multi-écrans en direct",
      presentationTimer: "Minuteur de présentation: repères visuels pour orateurs",
      presenterTimer: "Minuteur présentateur: discret pendant le partage d'écran",
      obsTimer: "Minuteur OBS: source navigateur transparente",
      home: "Générateur de minuteur: export PNG et WebM pour montage",
    },
  },
  de: {
    title: "Floating Timer immer im Vordergrund: Countdown und Stoppuhr | Time Overlay",
    description:
      "Starte kostenlos einen schwebenden Timer immer im Vordergrund über Folien, Calls und Apps. Countdown oder Stoppuhr mit einem Klick, ohne Installation.",
    h1: "Floating Timer immer im Vordergrund",
    heroLead:
      "Löse mit einem Klick einen klaren Countdown oder eine Stoppuhr aus, die über Präsentationen, Meetings und Arbeitsfenstern schwebt. Ohne Download.",
    eyebrow: "Immer im Vordergrund",
    sections: [
      {
        heading: "Immer sichtbarer Timer für Präsentationen und Fokus",
        paragraphs: [
          "Behalte während Vorträgen, Workshops oder Fokusblöcken die Zeit im Blick, ohne den Tab zu wechseln. Wähle ein Schnell-Preset oder klicke direkt auf die Ziffern für eine eigene Dauer.",
          "Die Zeitberechnung über echte Zeitstempel bleibt auch im Hintergrund sekundengenau, inklusive sanftem Signalton und optionaler Überzeit (+MM:SS).",
        ],
        bullets: [
          "Vier kontrastreiche Designs: Minimal Dunkel, Klar Hell, Bühne Kontrast und Fokus Grün.",
          "Beim Hovern erscheinen Pause, +1m, Reset, Ton und Designwechsel direkt im Mini-Fenster.",
          "Automatisch passend für jedes Gerät: Bild-in-Bild, eigenes Mini-Fenster oder Vollbild mit Wachhalte-Modus.",
        ],
      },
    ],
    faqHeading: "Häufige Fragen",
    faqItems: [
      {
        question: "Wie bleibt der Timer über anderen Programmen sichtbar?",
        answer:
          "Am Desktop öffnet sich ein natives Bild-in-Bild-Fenster immer im Vordergrund über Folien und Video-Calls. Optional kannst du auch ein unabhängiges Mini-Fenster starten.",
      },
      {
        question: "Läuft die Zeit im Hintergrund zuverlässig weiter?",
        answer:
          "Ja. Countdown und Stoppuhr rechnen direkt gegen die Systemzeit und nutzen im Video-PiP einen eigenen Web Worker Taktgeber.",
      },
      {
        question: "Kann ich eigene Presets speichern?",
        answer:
          "Ja. Deine letzten drei Zeiten werden lokal gemerkt, und über den Preset-Link oder ein Lesezeichen startest du sofort mit deinen Einstellungen.",
      },
    ],
    relatedHeading: "Weitere kostenlose Timer-Tools",
    relatedLinks: {
      stageTimer: "Stage Timer: live synchronisierter Bühnen-Countdown",
      presentationTimer: "Presentation Timer: Farbsignale für Vorträge",
      presenterTimer: "Presenter Timer: privater Timer beim Bildschirmteilen",
      obsTimer: "OBS Timer: transparente Browserquelle für Streams",
      home: "Timer Generator: PNG und WebM für den Videoschnitt",
    },
  },
} satisfies Partial<Record<string, PopupTimerPageCopy>>;
