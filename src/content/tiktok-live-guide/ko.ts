import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.ko;
const tool = streamToolUiLabels.ko;

export const koTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "틱톡 라이브에 타이머 넣는 법 (LIVE Studio 카운트다운)",
  description:
    "틱톡 라이브에 투명 배경 카운트다운 타이머를 넣어 보세요. 세로 9:16 링크를 복사해 LIVE Studio에 추가하고 크기를 1080 x 1920으로 맞추면 됩니다.",
  eyebrow: "틱톡 라이브 가이드",
  h1: "틱톡 라이브에 카운트다운 타이머 넣는 법",
  intro: `세로 9:16 타이머를 고르고 시간을 정한 뒤 링크를 복사하세요. TikTok LIVE Studio에서 '${studio.addSource}'를 누르고 '${studio.link}'를 선택해 붙여넣습니다. '${studio.customResolution}'를 켜고 W에 1080, H에 1920을 입력하세요.`,
  ctaLabel: "틱톡 라이브 타이머 만들기",
  ctaNote: "무료, 워터마크 없음. 1080 x 1920 투명 배경으로 열립니다.",
  reviewedLabel: "LIVE Studio 1.41.2 버튼 이름 확인일:",
  cardLabel: "틱톡 라이브에 카운트다운 타이머 넣는 법",
  imageAlt:
    "1080 x 1920으로 설정한 Time Overlay 타이머. 미리보기에 05:00 카운트다운이 있고 링크를 복사할 수 있는 화면",
  imageCaption: `위 버튼을 누르면 이 페이지가 열립니다. 시간을 정하고 '${tool.copyButton}'를 누르세요.`,
  studioHeading: "TikTok LIVE Studio에 카운트다운 추가하기",
  studioIntro: "방송을 시작하려면 틱톡 계정에 라이브 권한이 있어야 합니다.",
  studioAccessLinkLabel: "라이브 권한 신청 방법",
  studioSteps: [
    {
      title: "세로 타이머 링크 복사하기",
      body: `타이머 페이지에서 '${tool.resolutionLabel}'가 1080x1920인지 확인하세요. 미리 준비된 시간을 고르거나 분과 초를 직접 입력합니다. '${tool.endBehaviorLabel}'에서 시간이 끝나면 보여 줄 화면을 고르고 '${tool.copyButton}'를 누르세요.`,
    },
    {
      title: "세로 장면 열기",
      body: `LIVE Studio의 장면 영역에서 '${studio.portrait}'로 바꾸세요. 사용할 장면을 선택하거나 '${studio.addScene}'를 눌러 새로 만듭니다.`,
    },
    {
      title: "타이머를 링크로 추가하기",
      body: `장면 아래에서 '${studio.addSource}'를 누르고 '${studio.link}'를 선택하세요. '${studio.link}' 입력란에 타이머 링크를 붙여넣습니다.`,
    },
    {
      title: "크기를 1080 x 1920으로 맞추기",
      body: `'${studio.customResolution}'를 켜세요. W에 1080, H에 1920을 입력합니다. '${studio.preview}'를 눌러 타이머를 확인한 뒤 장면에 소스를 추가하세요.`,
    },
    {
      title: "위치를 잡고 휴대폰 화면 확인하기",
      body: `타이머를 카메라나 게임 화면 위의 원하는 곳으로 끌어 놓으세요. '${studio.mobileView}'를 열어 댓글과 선물이 숫자를 가리지 않는지 확인합니다.`,
    },
    {
      title: "준비되면 카운트다운 시작하기",
      body: `카운트다운은 링크가 로드되면 바로 시작됩니다. 처음부터 다시 시작하려면 타이머 소스를 선택하고 '${studio.reload}'를 누르세요. 다른 장면을 보여 주는 동안에도 시간이 계속 가게 하려면 소스 설정에서 '${studio.keepActive}'를 켜세요.`,
    },
  ],
  choiceHeading: "LIVE Studio 카운트다운과 Time Overlay 중 무엇을 쓸까요?",
  choiceItems: [
    {
      title: `LIVE Studio의 '${studio.countdown}' 소스`,
      body: `LIVE Studio에는 자체 '${studio.countdown}' 소스가 있습니다. LIVE Studio 안에서만 타이머를 쓴다면 잘 맞습니다. 시청자가 선물로 시간을 늘리게 하고 싶을 때도 이 소스를 쓰세요. '${studio.countdownMode}'를 '${studio.extendable}'으로 설정하면 됩니다.`,
    },
    {
      title: "Time Overlay",
      body: "마음에 드는 타이머 스타일이 있거나, 1080 x 1920 투명 레이아웃이 필요하거나, 같은 링크를 OBS에서도 쓰고 싶다면 Time Overlay를 고르세요. 0이 됐을 때 00:00에서 멈출지, 숨길지, 메시지를 보여 줄지, 다시 시작할지도 정할 수 있습니다. Time Overlay는 시계만 따라가므로 선물을 받아도 시간이 늘어나지 않습니다.",
    },
  ],
  obsHeading: "OBS로 카운트다운 추가하기",
  obsIntro: "OBS Studio에서 틱톡으로 방송한다면 이 방법을 쓰세요.",
  obsSteps: [
    {
      title: "캔버스를 세로로 바꾸기",
      body: `OBS에서 ${obs.settings} > ${obs.video}를 여세요. '${obs.baseResolution}'와 '${obs.outputResolution}'를 1080x1920으로 맞춥니다.`,
    },
    {
      title: "브라우저 소스 추가하기",
      body: `'${obs.sources}'에서 +를 누르고 '${obs.browser}'를 선택하세요. 타이머 링크를 붙여넣고 '${obs.width}'는 1080, '${obs.height}'는 1920으로 설정합니다. 장면을 열 때마다 카운트다운을 다시 시작하려면 '${obs.refreshOnActive}'을 켜세요.`,
    },
    {
      title: "OBS를 틱톡에 연결하기",
      body: `틱톡 계정에서 서버 URL과 스트림 키를 제공한다면 OBS에서 ${obs.settings} > ${obs.stream}을 열고 '${obs.custom}'을 선택한 뒤 둘 다 붙여넣으세요. 스트림 키는 다른 사람에게 보여 주지 마세요.`,
    },
  ],
  phoneHeading: "휴대폰으로 방송할 때",
  phoneParagraphs: [
    `틱톡 도움말은 '${studio.link}' 소스를 컴퓨터용 프로그램인 LIVE Studio의 기능으로 설명합니다. 그래도 촬영은 휴대폰으로 할 수 있습니다. LIVE Studio에서 '${studio.addSource}'를 누르고 '${studio.phoneCamera}'를 선택하세요. 휴대폰에서 틱톡을 열고 ${studio.sharePath}로 이동해 QR 코드를 스캔합니다. 그다음 타이머를 '${studio.link}' 소스로 맨 위에 추가하세요.`,
    `휴대폰 앱만으로 방송한다면 다른 휴대폰이나 태블릿, 노트북에서 타이머 링크를 열고 그 화면이 카메라에 보이게 두세요. 링크를 복사하기 전에 '${tool.backgroundLabel}'을 '${tool.solidLabel}'으로 바꾸면 카메라에서 숫자가 잘 보입니다.`,
  ],
  faqHeading: "자주 묻는 질문",
  faqItems: [
    {
      question: "LIVE Studio에 카운트다운이 보이지 않는 이유는 무엇인가요?",
      answer: `먼저 웹 브라우저에서 링크를 열어 보세요. 거기서 타이머가 보이면 LIVE Studio에서 소스를 선택하고 '${studio.reload}'를 누르세요. 링크 전체를 붙여넣었는지, 소스 목록에서 타이머가 카메라나 게임보다 위에 있는지도 확인하세요.`,
    },
    {
      question: "타이머 배경이 투명하지 않은 이유는 무엇인가요?",
      answer: `'${tool.backgroundLabel}'을 '${tool.transparentLabel}'으로 바꾸고 링크를 다시 복사해 기존 링크와 교체하세요. 배경 설정은 링크에 저장됩니다. 일부 스타일에는 디자인의 일부로 선이나 테두리, 옅은 색이 들어 있습니다. Center Mono는 숫자만 보여 줍니다. 방송에 체크무늬가 보인다면 미리보기 탭의 주소를 붙여넣은 것입니다. '${tool.copyButton}' 버튼을 사용하세요.`,
    },
    {
      question: "타이머가 잘리거나 너무 작게 보이는 이유는 무엇인가요?",
      answer: `'${studio.customResolution}'를 켜기 전까지 LIVE Studio는 링크를 800 x 600으로 엽니다. 이 옵션을 켜고 W에 1080, H에 1920을 입력하세요. 시청자 화면에서만 양옆이 잘린다면 '${studio.screenAdaptation}'를 열고 '${studio.fillScreen}' 대신 '${studio.fitToScreen}'를 선택하세요.`,
    },
    {
      question: "카운트다운이 0이 되면 어떻게 되나요?",
      answer: `링크를 복사하기 전에 '${tool.endBehaviorLabel}'에서 정합니다. '${tool.endHold}', '${tool.endHide}', '${tool.endMessage}', '${tool.endLoop}' 중에서 고르세요. 같은 카운트다운을 다시 실행하려면 소스에서 '${studio.reload}'를 누르세요.`,
    },
    {
      question: "타이머를 추가한 뒤에 시간을 바꿀 수 있나요?",
      answer:
        "네. 타이머 페이지에서 새 시간을 정하고 새 링크를 복사한 다음, 소스 설정에서 기존 링크 대신 붙여넣으세요. 링크마다 시간과 스타일이 따로 저장됩니다.",
    },
    {
      question: "정해진 시각까지 카운트다운할 수 있나요?",
      answer: `네. 타이머 페이지에서 '${tool.modeUntil}'를 선택하고 날짜와 시간을 정하세요. 소스를 다시 로드해도 남은 시간이 정확하게 표시됩니다.`,
    },
  ],
  sourcesHeading: "공식 도움말",
  sourcesIntro: "틱톡이나 OBS가 업데이트되면 메뉴 이름이 바뀔 수 있습니다.",
  relatedHeading: "다른 타이머",
};
