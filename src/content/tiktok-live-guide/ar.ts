import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.ar;
const tool = streamToolUiLabels.ar;

// Kept left to right. Inside Arabic text the two numbers would swap places.
const SIZE = "\u20661080 x 1920\u2069";
const DEFAULT_SIZE = "\u2066800 x 600\u2069";

export const arTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "كيفية إضافة مؤقت عد تنازلي في بث تيك توك (LIVE Studio)",
  description:
    "أضف مؤقت عد تنازلي شفافًا إلى بث تيك توك المباشر: انسخ رابط المؤقت العمودي 9:16، وأضفه في LIVE Studio، واضبط العرض على 1080 والارتفاع على 1920.",
  eyebrow: "دليل بث تيك توك",
  h1: "كيفية إضافة مؤقت عد تنازلي في بث تيك توك المباشر",
  intro: `اختر المؤقت العمودي 9:16، وحدد الوقت، ثم انسخ الرابط. في TikTok LIVE Studio انقر على "${studio.addSource}"، واختر "${studio.link}"، والصق الرابط. فعّل "${studio.customResolution}"، واكتب 1080 في خانة W و 1920 في خانة H.`,
  ctaLabel: "أنشئ عدًا تنازليًا لبث تيك توك",
  ctaNote: `مجاني وبدون علامة مائية. يفتح بمقاس ${SIZE} وخلفية شفافة.`,
  reviewedLabel: "تمت مطابقة أسماء الأزرار مع LIVE Studio 1.41.2 بتاريخ",
  cardLabel: "كيفية إضافة مؤقت عد تنازلي في بث تيك توك المباشر",
  imageAlt:
    `مؤقت Time Overlay بمقاس ${SIZE}، وفي المعاينة عد تنازلي من 05:00 مع رابط جاهز للنسخ`,
  imageCaption: `يفتح الزر أعلاه هذه الصفحة. حدد الوقت ثم انقر على "${tool.copyButton}".`,
  studioHeading: "أضف العد التنازلي في TikTok LIVE Studio",
  studioIntro: "يحتاج حسابك في تيك توك إلى صلاحية البث المباشر قبل أن تبدأ البث.",
  studioAccessLinkLabel: "طلب صلاحية البث المباشر",
  studioSteps: [
    {
      title: "انسخ رابط المؤقت العمودي",
      body: `في صفحة المؤقت، تأكد أن "${tool.resolutionLabel}" هو ${SIZE}. اختر مدة جاهزة أو اكتب الدقائق والثواني بنفسك. من "${tool.endBehaviorLabel}" اختر ما يراه المشاهدون عند الصفر، ثم انقر على "${tool.copyButton}".`,
    },
    {
      title: "افتح مشهدًا عموديًا",
      body: `في قسم المشاهد في LIVE Studio، انتقل إلى "${studio.portrait}". حدد مشهدك، أو انقر على "${studio.addScene}" لإنشاء مشهد جديد.`,
    },
    {
      title: "أضف المؤقت كرابط",
      body: `أسفل المشهد، انقر على "${studio.addSource}" واختر "${studio.link}". الصق رابط المؤقت في خانة "${studio.link}".`,
    },
    {
      title: `اضبط المقاس على ${SIZE}`,
      body: `فعّل "${studio.customResolution}". اكتب 1080 في خانة W و 1920 في خانة H. انقر على "${studio.preview}" للتأكد من المؤقت، ثم أضف المصدر إلى المشهد.`,
    },
    {
      title: "حدد مكان المؤقت وافحص شكله على الهاتف",
      body: `اسحب المؤقت إلى المكان المناسب فوق الكاميرا أو اللعبة. افتح "${studio.mobileView}" وتأكد أن التعليقات والهدايا لا تغطي الأرقام.`,
    },
    {
      title: "ابدأ العد عندما تكون جاهزًا",
      body: `يبدأ العد التنازلي فور تحميل الرابط. للبدء من جديد، حدد مصدر المؤقت وانقر على "${studio.reload}". وليستمر العد أثناء عرض مشهد آخر، فعّل "${studio.keepActive}" في إعدادات المصدر.`,
    },
  ],
  choiceHeading: "العد التنازلي في LIVE Studio أم Time Overlay؟",
  choiceItems: [
    {
      title: `مصدر "${studio.countdown}" في LIVE Studio`,
      body: `يوفر LIVE Studio مصدرًا خاصًا به اسمه "${studio.countdown}". يناسبك إذا كنت تحتاج إلى المؤقت داخل LIVE Studio فقط. استخدمه أيضًا إذا أردت أن يضيف المشاهدون وقتًا بالهدايا: اضبط "${studio.countdownMode}" على "${studio.extendable}".`,
    },
    {
      title: "Time Overlay",
      body: `اختر Time Overlay إذا أعجبك أحد تصاميمه، أو أردت تخطيطًا شفافًا بمقاس ${SIZE}، أو أردت استخدام الرابط نفسه في OBS. يمكنك أيضًا تحديد ما يحدث عند الصفر: البقاء عند 00:00، أو الاختفاء، أو عرض رسالة، أو البدء من جديد. يتبع Time Overlay الساعة فقط، لذلك لا تضيف الهدايا وقتًا إليه.`,
    },
  ],
  obsHeading: "أضف العد التنازلي عبر OBS",
  obsIntro: "استخدم هذه الطريقة إذا كنت تبث إلى تيك توك من OBS Studio.",
  obsSteps: [
    {
      title: "اجعل اللوحة عمودية",
      body: `في OBS، افتح "${obs.settings}" ثم "${obs.video}". اضبط "${obs.baseResolution}" و"${obs.outputResolution}" على ${SIZE}.`,
    },
    {
      title: "أضف مصدر متصفح",
      body: `في "${obs.sources}"، انقر على + واختر "${obs.browser}". الصق رابط المؤقت، ثم اضبط "${obs.width}" على 1080 و"${obs.height}" على 1920. ليبدأ العد من جديد كلما فتحت المشهد، فعّل "${obs.refreshOnActive}".`,
    },
    {
      title: "اربط OBS بتيك توك",
      body: `إذا كان حسابك في تيك توك يعطيك عنوان URL للخادم ومفتاح بث، فافتح "${obs.settings}" ثم "${obs.stream}" في OBS، واختر "${obs.custom}"، والصق الاثنين. لا تشارك مفتاح البث مع أحد.`,
    },
  ],
  phoneHeading: "إذا كنت تبث من الهاتف",
  phoneParagraphs: [
    `تشرح صفحات مساعدة تيك توك مصدر "${studio.link}" في LIVE Studio الذي يعمل على الكمبيوتر. ومع ذلك يمكنك التصوير بهاتفك: في LIVE Studio انقر على "${studio.addSource}" واختر "${studio.phoneCamera}". على الهاتف افتح تيك توك، وانتقل إلى ${studio.sharePath}، ثم امسح رمز QR. بعد ذلك أضف المؤقت فوق الصورة كمصدر "${studio.link}".`,
    `إذا كنت تبث من تطبيق الهاتف فقط، فافتح رابط المؤقت على هاتف ثانٍ أو جهاز لوحي أو كمبيوتر محمول، وضع شاشته داخل الكادر. قبل نسخ الرابط، اضبط "${tool.backgroundLabel}" على "${tool.solidLabel}" لتكون الأرقام سهلة القراءة أمام الكاميرا.`,
  ],
  faqHeading: "أسئلة شائعة",
  faqItems: [
    {
      question: "لماذا لا يظهر العد التنازلي في LIVE Studio؟",
      answer: `افتح الرابط في متصفح أولًا. إذا ظهر المؤقت هناك، فحدد المصدر في LIVE Studio وانقر على "${studio.reload}". تأكد أيضًا أنك لصقت الرابط كاملًا، وأن المؤقت فوق الكاميرا أو اللعبة في قائمة المصادر.`,
    },
    {
      question: "لماذا خلفية المؤقت غير شفافة؟",
      answer: `اضبط "${tool.backgroundLabel}" على "${tool.transparentLabel}"، وانسخ الرابط مرة أخرى، واستبدل القديم به. تُحفظ الخلفية داخل الرابط. تحتوي بعض التصاميم على خطوط أو إطار أو لون خفيف كجزء من شكلها. يعرض Center Mono الأرقام فقط. إذا ظهرت مربعات شطرنج في بثك، فقد لصقت عنوان صفحة المعاينة. استخدم زر "${tool.copyButton}".`,
    },
    {
      question: "لماذا يظهر المؤقت مقصوصًا أو صغيرًا جدًا؟",
      answer: `يفتح LIVE Studio الرابط بمقاس ${DEFAULT_SIZE} إلى أن تفعّل "${studio.customResolution}". فعّل الخيار واكتب 1080 في خانة W و 1920 في خانة H. إذا كان القص يظهر عند المشاهدين فقط، فافتح "${studio.screenAdaptation}" واختر "${studio.fitToScreen}" بدلًا من "${studio.fillScreen}".`,
    },
    {
      question: "ماذا يحدث عندما يصل العد إلى الصفر؟",
      answer: `تختار ذلك من "${tool.endBehaviorLabel}" قبل نسخ الرابط: "${tool.endHold}" أو "${tool.endHide}" أو "${tool.endMessage}" أو "${tool.endLoop}". لتشغيل العد نفسه مرة أخرى، انقر على "${studio.reload}" في المصدر.`,
    },
    {
      question: "هل يمكنني تغيير الوقت بعد إضافة المؤقت؟",
      answer:
        "نعم. حدد الوقت الجديد في صفحة المؤقت، وانسخ الرابط الجديد، والصقه مكان القديم في إعدادات المصدر. يحتفظ كل رابط بوقته وتصميمه.",
    },
    {
      question: "هل يمكن للمؤقت العد حتى ساعة محددة؟",
      answer: `نعم. اختر "${tool.modeUntil}" في صفحة المؤقت، وحدد التاريخ والوقت. يبقى الوقت المتبقي صحيحًا حتى بعد إعادة تحميل المصدر.`,
    },
  ],
  sourcesHeading: "صفحات المساعدة الرسمية",
  sourcesIntro: "قد تتغير أسماء القوائم عند تحديث تيك توك أو OBS.",
  relatedHeading: "مؤقتات أخرى",
};
