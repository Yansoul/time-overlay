import { obsStepDiagramCopyByLocale } from "@/content/stream-tools/diagram-labels";
import type { EnabledLocale } from "@/lib/i18n";

type ObsStepDiagramProps = {
  locale: EnabledLocale;
  step: 1 | 2 | 3;
  alt: string;
};

const SANS_FONT = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, monospace";

export function ObsStepDiagram({ locale, step, alt }: ObsStepDiagramProps) {
  const copy = obsStepDiagramCopyByLocale[locale];
  const uid = `${locale}-${step}`;

  if (step === 1) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={640}
        height={400}
        viewBox="0 0 640 400"
        fill="none"
        role="img"
        aria-label={alt}
        direction="ltr"
        className="block h-auto w-full"
      >
        <defs>
          <linearGradient
            id={`bg1-${uid}`}
            x1="0"
            y1="0"
            x2="640"
            y2="400"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#090B11" />
            <stop offset="100%" stopColor="#0D111A" />
          </linearGradient>
          <pattern
            id={`checker1-${uid}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <rect width="24" height="24" fill="#151923" />
            <rect width="12" height="12" fill="#1D2230" />
            <rect x="12" y="12" width="12" height="12" fill="#1D2230" />
          </pattern>
        </defs>

        <rect width="640" height="400" fill={`url(#bg1-${uid})`} />
        <rect
          x="1"
          y="1"
          width="638"
          height="398"
          stroke="#222A3A"
          strokeWidth="2"
        />

        <rect
          x="24"
          y="20"
          width="592"
          height="34"
          fill="#0F141E"
          stroke="#253045"
        />
        <circle cx="44" cy="37" r="4" fill="#00FF88" />
        <text
          x="58"
          y="41"
          fill="#9AA7BD"
          fontFamily={SANS_FONT}
          fontSize="11"
          fontWeight="600"
        >
          {copy.step1TopBar}
        </text>
        <rect
          x="472"
          y="27"
          width="130"
          height="20"
          fill="#0A2920"
          stroke="#00FF88"
          strokeOpacity="0.5"
        />
        <text
          x="537"
          y="41"
          textAnchor="middle"
          fill="#00FF88"
          fontFamily={SANS_FONT}
          fontSize="10"
          fontWeight="700"
        >
          {copy.step1Badge}
        </text>

        <rect
          x="24"
          y="68"
          width="592"
          height="184"
          fill={`url(#checker1-${uid})`}
          stroke="#263148"
        />
        <rect
          x="166"
          y="102"
          width="308"
          height="116"
          fill="#070B0D"
          fillOpacity="0.72"
          stroke="#00FF88"
          strokeOpacity="0.55"
        />
        <text
          x="320"
          y="130"
          textAnchor="middle"
          fill="#00D4FF"
          fontFamily={SANS_FONT}
          fontSize="12"
          fontWeight="600"
        >
          {copy.step1PreviewLabel}
        </text>
        <text
          x="320"
          y="192"
          textAnchor="middle"
          fill="#F8FAFC"
          fontFamily={MONO_FONT}
          fontSize="60"
          fontWeight="700"
          letterSpacing="2"
        >
          05:00
        </text>

        <rect
          x="24"
          y="268"
          width="70"
          height="28"
          fill="#101521"
          stroke="#29354D"
        />
        <text
          x="59"
          y="286"
          textAnchor="middle"
          fill="#9AA7BD"
          fontFamily={MONO_FONT}
          fontSize="12"
        >
          2m
        </text>
        <rect
          x="104"
          y="268"
          width="70"
          height="28"
          fill="#092921"
          stroke="#00FF88"
        />
        <text
          x="139"
          y="286"
          textAnchor="middle"
          fill="#00FF88"
          fontFamily={MONO_FONT}
          fontSize="12"
          fontWeight="700"
        >
          5m
        </text>
        <rect
          x="184"
          y="268"
          width="70"
          height="28"
          fill="#101521"
          stroke="#29354D"
        />
        <text
          x="219"
          y="286"
          textAnchor="middle"
          fill="#9AA7BD"
          fontFamily={MONO_FONT}
          fontSize="12"
        >
          10m
        </text>
        <rect
          x="264"
          y="268"
          width="70"
          height="28"
          fill="#101521"
          stroke="#29354D"
        />
        <text
          x="299"
          y="286"
          textAnchor="middle"
          fill="#9AA7BD"
          fontFamily={MONO_FONT}
          fontSize="12"
        >
          15m
        </text>

        <rect
          x="426"
          y="268"
          width="190"
          height="28"
          fill="#0C1722"
          stroke="#00D4FF"
          strokeOpacity="0.55"
        />
        <text
          x="521"
          y="286"
          textAnchor="middle"
          fill="#00D4FF"
          fontFamily={SANS_FONT}
          fontSize="11"
          fontWeight="600"
        >
          {copy.step1CanvasMeta}
        </text>

        <rect
          x="24"
          y="312"
          width="456"
          height="46"
          fill="#0B0F17"
          stroke="#2A3750"
        />
        <text
          x="36"
          y="340"
          fill="#CBD5E1"
          fontFamily={MONO_FONT}
          fontSize="11.5"
        >
          https://timeoverlay.co/live?v=1&amp;mode=countdown&amp;duration=300...
        </text>

        <rect x="490" y="312" width="126" height="46" fill="#00FF88" />
        <text
          x="553"
          y="340"
          textAnchor="middle"
          fill="#05080D"
          fontFamily={SANS_FONT}
          fontSize="12"
          fontWeight="700"
        >
          {copy.step1CopyCta}
        </text>

        <text
          x="24"
          y="381"
          fill="#7D8CA3"
          fontFamily={SANS_FONT}
          fontSize="11"
        >
          {copy.step1Footer}
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={640}
        height={400}
        viewBox="0 0 640 400"
        fill="none"
        role="img"
        aria-label={alt}
        direction="ltr"
        className="block h-auto w-full"
      >
        <defs>
          <linearGradient
            id={`bg2-${uid}`}
            x1="0"
            y1="0"
            x2="640"
            y2="400"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0A0C12" />
            <stop offset="100%" stopColor="#111622" />
          </linearGradient>
        </defs>

        <rect width="640" height="400" fill={`url(#bg2-${uid})`} />
        <rect
          x="1"
          y="1"
          width="638"
          height="398"
          stroke="#222A3A"
          strokeWidth="2"
        />

        <rect
          x="24"
          y="20"
          width="592"
          height="34"
          fill="#0F141E"
          stroke="#253045"
        />
        <circle cx="44" cy="37" r="4" fill="#00D4FF" />
        <text
          x="58"
          y="41"
          fill="#9AA7BD"
          fontFamily={SANS_FONT}
          fontSize="11"
          fontWeight="600"
        >
          {copy.step2TopBar}
        </text>

        <rect
          x="24"
          y="68"
          width="176"
          height="290"
          fill="#131824"
          stroke="#28344B"
        />
        <rect
          x="24"
          y="68"
          width="176"
          height="30"
          fill="#1A2233"
          stroke="#28344B"
        />
        <text
          x="38"
          y="88"
          fill="#E2E8F0"
          fontFamily={SANS_FONT}
          fontSize="11"
          fontWeight="700"
        >
          {copy.step2SourcesTitle}
        </text>

        <rect x="34" y="110" width="156" height="28" fill="#1B2538" />
        <text x="46" y="128" fill="#94A3B8" fontFamily={SANS_FONT} fontSize="12">
          {copy.step2Webcam}
        </text>

        <rect x="34" y="146" width="156" height="28" fill="#1B2538" />
        <text x="46" y="164" fill="#94A3B8" fontFamily={SANS_FONT} fontSize="12">
          {copy.step2GameCapture}
        </text>

        <rect
          x="34"
          y="182"
          width="156"
          height="32"
          fill="#0A2920"
          stroke="#00FF88"
        />
        <text
          x="46"
          y="202"
          fill="#00FF88"
          fontFamily={SANS_FONT}
          fontSize="12"
          fontWeight="700"
        >
          {copy.step2BrowserItem}
        </text>

        <rect
          x="24"
          y="324"
          width="176"
          height="34"
          fill="#182030"
          stroke="#28344B"
        />
        <rect x="34" y="331" width="24" height="20" fill="#00FF88" />
        <text
          x="46"
          y="345"
          textAnchor="middle"
          fill="#05080D"
          fontFamily={MONO_FONT}
          fontSize="15"
          fontWeight="700"
        >
          +
        </text>
        <text x="68" y="345" fill="#94A3B8" fontFamily={SANS_FONT} fontSize="11">
          {copy.step2AddBrowser}
        </text>

        <rect
          x="216"
          y="68"
          width="400"
          height="290"
          fill="#131824"
          stroke="#2F3F5C"
        />
        <rect
          x="216"
          y="68"
          width="400"
          height="30"
          fill="#1C2538"
          stroke="#2F3F5C"
        />
        <text
          x="232"
          y="88"
          fill="#F8FAFC"
          fontFamily={SANS_FONT}
          fontSize="11"
          fontWeight="700"
        >
          {copy.step2DialogTitle}
        </text>

        <text x="232" y="122" fill="#9AA7BD" fontFamily={SANS_FONT} fontSize="11">
          {copy.step2UrlLabel}
        </text>
        <rect
          x="232"
          y="130"
          width="368"
          height="34"
          fill="#0A0E16"
          stroke="#00D4FF"
        />
        <text x="244" y="151" fill="#F8FAFC" fontFamily={MONO_FONT} fontSize="11">
          https://timeoverlay.co/live?v=1&amp;mode=countdown
        </text>

        <text x="232" y="188" fill="#9AA7BD" fontFamily={SANS_FONT} fontSize="11">
          {copy.step2WidthLabel}
        </text>
        <rect
          x="232"
          y="196"
          width="174"
          height="32"
          fill="#0A0E16"
          stroke="#2C3A54"
        />
        <text
          x="244"
          y="217"
          fill="#00FF88"
          fontFamily={MONO_FONT}
          fontSize="13"
          fontWeight="700"
        >
          1920
        </text>

        <text x="426" y="188" fill="#9AA7BD" fontFamily={SANS_FONT} fontSize="11">
          {copy.step2HeightLabel}
        </text>
        <rect
          x="426"
          y="196"
          width="174"
          height="32"
          fill="#0A0E16"
          stroke="#2C3A54"
        />
        <text
          x="438"
          y="217"
          fill="#00FF88"
          fontFamily={MONO_FONT}
          fontSize="13"
          fontWeight="700"
        >
          1080
        </text>

        <rect x="232" y="248" width="18" height="18" fill="#00FF88" />
        <path
          d="M236 257 L240 261 L247 253"
          stroke="#05080D"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="260" y="261" fill="#E2E8F0" fontFamily={SANS_FONT} fontSize="11.5">
          {copy.step2RefreshCheckbox}
        </text>

        <rect x="520" y="310" width="80" height="32" fill="#00D4FF" />
        <text
          x="560"
          y="330"
          textAnchor="middle"
          fill="#05080D"
          fontFamily={SANS_FONT}
          fontSize="12"
          fontWeight="700"
        >
          {copy.step2OkButton}
        </text>

        <text x="24" y="381" fill="#7D8CA3" fontFamily={SANS_FONT} fontSize="11">
          {copy.step2Footer}
        </text>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={640}
      height={400}
      viewBox="0 0 640 400"
      fill="none"
      role="img"
      aria-label={alt}
      direction="ltr"
      className="block h-auto w-full"
    >
      <defs>
        <linearGradient
          id={`bg3-${uid}`}
          x1="0"
          y1="0"
          x2="640"
          y2="400"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#090B11" />
          <stop offset="100%" stopColor="#0E1320" />
        </linearGradient>
        <linearGradient
          id={`scene3-${uid}`}
          x1="24"
          y1="68"
          x2="616"
          y2="348"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1B2848" />
          <stop offset="50%" stopColor="#151D35" />
          <stop offset="100%" stopColor="#2A1838" />
        </linearGradient>
      </defs>

      <rect width="640" height="400" fill={`url(#bg3-${uid})`} />
      <rect
        x="1"
        y="1"
        width="638"
        height="398"
        stroke="#222A3A"
        strokeWidth="2"
      />

      <rect
        x="24"
        y="20"
        width="592"
        height="34"
        fill="#0F141E"
        stroke="#253045"
      />
      <circle cx="44" cy="37" r="4" fill="#FF3B6B" />
      <text
        x="58"
        y="41"
        fill="#9AA7BD"
        fontFamily={SANS_FONT}
        fontSize="11"
        fontWeight="600"
      >
        {copy.step3TopBar}
      </text>
      <rect
        x="484"
        y="27"
        width="118"
        height="20"
        fill="#2C0F1C"
        stroke="#FF3B6B"
        strokeOpacity="0.65"
      />
      <text
        x="543"
        y="41"
        textAnchor="middle"
        fill="#FF6B93"
        fontFamily={SANS_FONT}
        fontSize="10"
        fontWeight="700"
      >
        {copy.step3PreviewBadge}
      </text>

      <rect
        x="24"
        y="68"
        width="592"
        height="284"
        fill={`url(#scene3-${uid})`}
        stroke="#2A3955"
      />

      <path
        d="M24 270 L170 190 L290 255 L440 165 L616 260 L616 352 L24 352 Z"
        fill="#0F172A"
        fillOpacity="0.65"
      />
      <circle cx="150" cy="140" r="64" fill="#00D4FF" fillOpacity="0.12" />
      <circle cx="515" cy="275" r="78" fill="#FF00FF" fillOpacity="0.12" />

      <rect
        x="42"
        y="246"
        width="148"
        height="88"
        fill="#0E1525"
        stroke="#3B4C70"
        strokeWidth="1.5"
      />
      <circle cx="116" cy="278" r="14" fill="#334155" />
      <path d="M90 320 C94 300 138 300 142 320" fill="#334155" />
      <text
        x="52"
        y="262"
        fill="#94A3B8"
        fontFamily={SANS_FONT}
        fontSize="9"
        fontWeight="600"
      >
        {copy.step3SceneLabel}
      </text>

      <rect
        x="490"
        y="84"
        width="108"
        height="22"
        fill="#071D1A"
        stroke="#00FF88"
        strokeOpacity="0.6"
      />
      <text
        x="544"
        y="99"
        textAnchor="middle"
        fill="#00FF88"
        fontFamily={SANS_FONT}
        fontSize="10"
        fontWeight="700"
      >
        {copy.step3TransparentBadge}
      </text>

      <rect
        x="184"
        y="128"
        width="272"
        height="118"
        rx="2"
        fill="#05080E"
        fillOpacity="0.32"
        stroke="#00FF88"
        strokeDasharray="6 4"
        strokeOpacity="0.7"
      />
      <text
        x="320"
        y="156"
        textAnchor="middle"
        fill="#00D4FF"
        fontFamily={SANS_FONT}
        fontSize="12"
        fontWeight="600"
      >
        {copy.step3StartingSoon}
      </text>
      <text
        x="320"
        y="218"
        textAnchor="middle"
        fill="#F8FAFC"
        fontFamily={MONO_FONT}
        fontSize="62"
        fontWeight="700"
        letterSpacing="2"
      >
        04:58
      </text>

      <rect x="404" y="232" width="60" height="20" fill="#00FF88" />
      <text
        x="434"
        y="246"
        textAnchor="middle"
        fill="#05080D"
        fontFamily={SANS_FONT}
        fontSize="10"
        fontWeight="700"
      >
        {copy.step3OverlayTag}
      </text>

      <text x="24" y="381" fill="#7D8CA3" fontFamily={SANS_FONT} fontSize="11">
        {copy.step3Footer}
      </text>
    </svg>
  );
}
