import type { StreamToolPageCopy } from "@/content/stream-tools/types";

export type TierCLocale = "fi" | "cs" | "hi" | "ar" | "th";

export const tierCStreamToolPages: Record<
  TierCLocale,
  { obs: StreamToolPageCopy; stream: StreamToolPageCopy }
> = {
  fi: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "C",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS-ajastin | läpinäkyvä lähtölaskenta striimiin",
      description:
        "Luo läpinäkyvä OBS-ajastin selainlähteeksi ilman videovientiä. Valitse aika ja kopioi linkki OBS Studioon.",
      h1: "OBS-ajastin",
      heroLead:
        "Valitse kesto, kopioi läpinäkyvä Browser Source -linkki ja liitä lähtölaskenta suoraan OBS Studioon ilman vihreää taustaa.",
      showVisualSetup: true,
      setupHeading: "OBS-ajastin käyttöön 3 vaiheessa",
      setupSteps: [
        {
          title: "1. Kopioi linkki",
          body: "Valitse 2m, 5m, 10m tai 15m ja kopioi URL.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS-ajastin linkin kopiointi",
        },
        {
          title: "2. Lisää Browser Source OBS:ään",
          body: "Sources > + > Browser, liitä URL ja aseta koko.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Browser Source asetukset",
        },
        {
          title: "3. Aloita lähetys läpinäkyvällä taustalla",
          body: "Ajastin näkyy puhtaasti kohtauksen päällä ilman chroma keytä.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Läpinäkyvä lähtölaskenta OBS-kohtauksessa",
        },
      ],
      relatedHeading: "Lisää työkaluja",
      otherToolLabel: "Striimajastin (OBS, Twitch & TikTok LIVE)",
      guideLabel: "OBS Browser Source -ohje",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Avaa koko PNG / WebM -generaattori",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "C",
      defaultTemplateId: "twitch-neon",
      title: "Striimajastin | läpinäkyvä lähtölaskenta lähetykseen",
      description:
        "Läpinäkyvä striimajastin OBS:ään, Twitchiin ja TikTok LIVEen. Kopioi selainlähdelinkki heti käyttöön.",
      h1: "Striimajastin",
      heroLead:
        "Luo läpinäkyvä lähtölaskenta striimiin ja liitä selainlähdelinkki suoraan OBS Studioon, Twitchiin tai TikTok LIVE Studioon.",
      showVisualSetup: false,
      setupHeading: "3 vaihetta",
      setupSteps: [
        {
          title: "1. Valitse aika",
          body: "Kopioi live-linkki.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Striimajastin linkki",
        },
        {
          title: "2. Lisää selainlähde",
          body: "Liitä URL OBS:ään tai TikTok LIVE Studioon.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Selainlähteen asetukset",
        },
        {
          title: "3. Näytä striimissä",
          body: "Läpinäkyvä tausta toimii heti.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Läpinäkyvä striimajastin",
        },
      ],
      relatedHeading: "Lisää työkaluja",
      otherToolLabel: "OBS-ajastin",
      guideLabel: "Streamlabs-lähtölaskenta: opas Twitchiin",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Avaa koko PNG / WebM -generaattori",
    },
  },
  cs: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "C",
      defaultTemplateId: "obs-starting-soon",
      title: "Časovač pro OBS | průhledné odpočítávání s odkazem",
      description:
        "Průhledný časovač pro OBS přes Browser Source bez exportu videa. Nastavte čas a zkopírujte odkaz do OBS Studia.",
      h1: "Časovač pro OBS",
      heroLead:
        "Nastavte dobu odpočítávání, zkopírujte průhledný odkaz pro Browser Source a vložte jej přímo do OBS Studia bez klíčování.",
      showVisualSetup: true,
      setupHeading: "Nastavení v OBS ve 3 krocích",
      setupSteps: [
        {
          title: "1. Zkopírujte odkaz",
          body: "Vyberte 2m, 5m, 10m nebo 15m a klikněte na Kopírovat.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Kopírování odkazu pro časovač OBS",
        },
        {
          title: "2. Přidejte Browser Source v OBS",
          body: "Zdroje > + > Prohlížeč, vložte URL a nastavte rozměr.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Nastavení Browser Source v OBS",
        },
        {
          title: "3. Vysílejte s průhledným pozadím",
          body: "Odpočítávání se zobrazí čistě nad scénou bez černého pozadí.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Průhledný časovač ve scéně OBS",
        },
      ],
      relatedHeading: "Další nástroje",
      otherToolLabel: "Časovač na stream (OBS, Twitch & TikTok LIVE)",
      guideLabel: "Návod pro OBS Browser Source",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "Otevřít plný PNG / WebM generátor",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "C",
      defaultTemplateId: "twitch-neon",
      title: "Časovač na stream | průhledné odpočítávání pro OBS",
      description:
        "Průhledný časovač na stream pro OBS, Twitch a TikTok LIVE. Zkopírujte živý odkaz Browser Source a vložte ho do scény.",
      h1: "Časovač na stream",
      heroLead:
        "Vytvořte průhledné odpočítávání na stream a vložte živý odkaz Browser Source přímo do OBS Studia, Twitche nebo TikTok LIVE.",
      showVisualSetup: false,
      setupHeading: "3 kroky",
      setupSteps: [
        {
          title: "1. Zvolte čas",
          body: "Zkopírujte živý odkaz.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "Odkaz časovače na stream",
        },
        {
          title: "2. Vložte do Browser Source",
          body: "Přidejte URL v OBS nebo TikTok LIVE Studio.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "Browser Source nastavení",
        },
        {
          title: "3. Vysílejte živě",
          body: "Průhledné pozadí funguje okamžitě.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "Průhledný časovač na streamu",
        },
      ],
      relatedHeading: "Další nástroje",
      otherToolLabel: "Časovač pro OBS",
      guideLabel: "Odpočet ve Streamlabs: návod pro Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "Otevřít plný PNG / WebM generátor",
    },
  },
  hi: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "C",
      defaultTemplateId: "obs-starting-soon",
      title: "OBS टाइमर | पारदर्शी काउंटडाउन और ब्राउज़र सोर्स लिंक",
      description:
        "मुफ़्त पारदर्शी OBS टाइमर और लाइव ब्राउज़र सोर्स लिंक। समय चुनें, URL कॉपी करें और बिना ग्रीन स्क्रीन सीधे OBS Studio में जोड़ें।",
      h1: "OBS टाइमर",
      heroLead:
        "यह मुफ़्त OBS टाइमर पारदर्शी बैकग्राउंड के साथ लाइव ब्राउज़र सोर्स लिंक देता है, जिसे आप बिना वीडियो एक्सपोर्ट सीधे OBS Studio में जोड़ सकते हैं।",
      showVisualSetup: true,
      setupHeading: "3 आसान चरणों में OBS टाइमर जोड़ें",
      setupSteps: [
        {
          title: "1. लाइव लिंक कॉपी करें",
          body: "2m, 5m, 10m या 15m चुनें और पारदर्शी ब्राउज़र सोर्स URL कॉपी करें।",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "OBS टाइमर का लाइव लिंक कॉपी करना",
        },
        {
          title: "2. OBS में Browser Source जोड़ें",
          body: "Sources > + > Browser खोलें, URL पेस्ट करें और 1920 x 1080 आकार सेट करें।",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "OBS Studio में Browser Source सेटिंग्स",
        },
        {
          title: "3. पारदर्शी ओवरले के साथ लाइव जाएँ",
          body: "बिना क्रोमा की या काले बैकग्राउंड के काउंटडाउन सीधे आपके सीन पर दिखता है।",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "OBS सीन पर पारदर्शी काउंटडाउन ओवरले",
        },
      ],
      relatedHeading: "अन्य स्ट्रीमिंग टूल",
      otherToolLabel: "स्ट्रीम टाइमर (OBS, Twitch और TikTok LIVE)",
      guideLabel: "OBS ब्राउज़र सोर्स गाइड",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "पूरा PNG / WebM जनरेटर खोलें",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "C",
      defaultTemplateId: "twitch-neon",
      title: "स्ट्रीम टाइमर | OBS और TikTok LIVE के लिए पारदर्शी काउंटडाउन",
      description:
        "OBS, Twitch, YouTube और TikTok LIVE के लिए पारदर्शी स्ट्रीम टाइमर। लाइव ब्राउज़र सोर्स लिंक कॉपी करें और तुरंत लाइव स्ट्रीम में इस्तेमाल करें।",
      h1: "स्ट्रीम टाइमर",
      heroLead:
        "OBS, Twitch, YouTube और TikTok LIVE के लिए पारदर्शी स्ट्रीम टाइमर बनाएँ और लाइव ब्राउज़र सोर्स लिंक कॉपी करके तुरंत इस्तेमाल करें।",
      showVisualSetup: false,
      setupHeading: "3 आसान चरण",
      setupSteps: [
        {
          title: "1. समय सेट करें",
          body: "लाइव लिंक कॉपी करें।",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "स्ट्रीम टाइमर लिंक कॉपी करना",
        },
        {
          title: "2. Browser Source जोड़ें",
          body: "OBS या TikTok LIVE Studio में URL पेस्ट करें।",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "स्ट्रीम के लिए Browser Source सेटअप",
        },
        {
          title: "3. लाइव ओवरले चलाएँ",
          body: "पारदर्शी बैकग्राउंड तुरंत काम करता है।",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "पारदर्शी स्ट्रीम टाइमर ओवरले",
        },
      ],
      relatedHeading: "अन्य स्ट्रीमिंग टूल",
      otherToolLabel: "OBS टाइमर",
      guideLabel: "Streamlabs काउंटडाउन टाइमर: Twitch के लिए गाइड",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "पूरा PNG / WebM जनरेटर खोलें",
    },
  },
  ar: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "C",
      defaultTemplateId: "obs-starting-soon",
      title: "مؤقت OBS | عد تنازلي شفاف مع رابط مصدر المتصفح",
      description:
        "أنشئ مؤقت OBS بخلفية شفافة وانسخ رابط مصدر المتصفح مباشرة إلى OBS Studio دون تصدير فيديو أو شاشة خضراء.",
      h1: "مؤقت OBS",
      heroLead:
        "اختر المدة وانسخ رابط مصدر المتصفح الشفاف لتشغيل عداد تنازلي للبث مباشرة داخل OBS Studio دون الحاجة إلى تصدير فيديو.",
      showVisualSetup: true,
      setupHeading: "إضافة مؤقت OBS في 3 خطوات",
      setupSteps: [
        {
          title: "1. انسخ الرابط المباشر",
          body: "اختر 2 أو 5 أو 10 أو 15 دقيقة ثم انسخ رابط مصدر المتصفح.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "نسخ رابط مؤقت OBS الشفاف",
        },
        {
          title: "2. أضف مصدر متصفح في OBS",
          body: "من المصادر اختر + ثم Browser والصق الرابط مع أبعاد المشهد.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "إعدادات مصدر المتصفح في OBS Studio",
        },
        {
          title: "3. ابدأ البث بخلفية شفافة",
          body: "يظهر العد التنازلي بشفافية كاملة فوق مشهد البث مباشرة.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "عد تنازلي شفاف فوق مشهد البث في OBS",
        },
      ],
      relatedHeading: "أدوات أخرى للبث",
      otherToolLabel: "مؤقت للبث المباشر (OBS و Twitch و TikTok LIVE)",
      guideLabel: "دليل مصدر المتصفح في OBS",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "فتح مولد PNG و WebM الكامل",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "C",
      defaultTemplateId: "twitch-neon",
      title: "مؤقت للبث المباشر | عد تنازلي شفاف لـ OBS و TikTok LIVE",
      description:
        "عد تنازلي شفاف ومباشر لبرامج OBS و Twitch و TikTok LIVE عبر رابط مصدر المتصفح دون تصدير ملفات.",
      h1: "مؤقت للبث المباشر",
      heroLead:
        "جهّز عداداً تنازلياً شفافاً للبث المباشر وانسخ رابط مصدر المتصفح للعمل فوراً على OBS و Twitch و TikTok LIVE.",
      showVisualSetup: false,
      setupHeading: "3 خطوات سريعة",
      setupSteps: [
        {
          title: "1. حدد الوقت",
          body: "انسخ الرابط المباشر.",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "نسخ رابط مؤقت البث المباشر",
        },
        {
          title: "2. ألصقه في مصدر المتصفح",
          body: "أضف الرابط في OBS أو TikTok LIVE Studio.",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "إعداد مصدر المتصفح للبث",
        },
        {
          title: "3. ابدأ البث فوراً",
          body: "خلفية شفافة جاهزة فوق أي مشهد.",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "مؤقت شفاف فوق البث المباشر",
        },
      ],
      relatedHeading: "أدوات أخرى للبث",
      otherToolLabel: "مؤقت OBS",
      guideLabel: "مؤقت العد التنازلي في Streamlabs: دليل لبث Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "فتح مولد PNG و WebM الكامل",
    },
  },
  th: {
    obs: {
      kind: "obs",
      path: "/obs-countdown-timer",
      tier: "C",
      defaultTemplateId: "obs-starting-soon",
      title: "ตัวจับเวลา OBS | นับถอยหลังพื้นหลังโปร่งใส",
      description:
        "สร้างตัวจับเวลา OBS พื้นหลังโปร่งใส คัดลอกลิงก์ Browser Source ไปวางใน OBS Studio ได้ทันทีโดยไม่ต้องส่งออกวิดีโอ",
      h1: "ตัวจับเวลา OBS",
      heroLead:
        "เลือกเวลาและคัดลอกลิงก์ Browser Source พื้นหลังโปร่งใสเพื่อวางตัวนับถอยหลังลงใน OBS Studio ได้ทันทีโดยไม่ต้องใช้ฉากเขียว",
      showVisualSetup: true,
      setupHeading: "เพิ่มตัวจับเวลา OBS ใน 3 ขั้นตอน",
      setupSteps: [
        {
          title: "1. เลือกเวลาและคัดลอกลิงก์",
          body: "เลือก 2m, 5m, 10m หรือ 15m แล้วกดคัดลอกลิงก์",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "คัดลอกลิงก์ตัวจับเวลา OBS พื้นหลังโปร่งใส",
        },
        {
          title: "2. เพิ่ม Browser Source ใน OBS",
          body: "กด + ที่ Sources เลือก Browser วางลิงก์และตั้งขนาดภาพ",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "หน้าต่างตั้งค่า Browser Source ใน OBS Studio",
        },
        {
          title: "3. ไลฟ์ได้ทันทีด้วยพื้นหลังโปร่งใส",
          body: "ตัวเลขนับถอยหลังแสดงบนฉาก OBS อย่างคมชัดไม่ต้องคีย์สี",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "ตัวนับถอยหลังพื้นหลังโปร่งใสบนฉาก OBS",
        },
      ],
      relatedHeading: "เครื่องมือเพิ่มเติม",
      otherToolLabel: "ตัวจับเวลาไลฟ์สด (OBS, Twitch และ TikTok LIVE)",
      guideLabel: "คู่มือการตั้งค่า OBS Browser Source",
      guideSlug: "add-countdown-to-obs",
      homeLabel: "เปิดเครื่องมือสร้างไฟล์ PNG / WebM แบบเต็ม",
    },
    stream: {
      kind: "stream",
      path: "/stream-timer",
      tier: "C",
      defaultTemplateId: "twitch-neon",
      title: "ตัวจับเวลาไลฟ์สด | นับถอยหลังโปร่งใสสำหรับ OBS และ TikTok LIVE",
      description:
        "ตัวจับเวลาไลฟ์สดพื้นหลังโปร่งใสสำหรับ OBS, Twitch และ TikTok LIVE คัดลอกลิงก์ Browser Source ใช้งานได้ทันที",
      h1: "ตัวจับเวลาไลฟ์สด",
      heroLead:
        "สร้างตัวนับถอยหลังไลฟ์สดพื้นหลังโปร่งใสแล้วคัดลอกลิงก์ Browser Source ไปวางใน OBS, Twitch หรือ TikTok LIVE Studio ได้ทันที",
      showVisualSetup: false,
      setupHeading: "3 ขั้นตอนง่ายๆ",
      setupSteps: [
        {
          title: "1. ตั้งเวลา",
          body: "คัดลอกลิงก์สด",
          imageSrc: "/images/obs-step-1-copy-link.svg",
          imageAlt: "คัดลอกลิงก์ตัวจับเวลาไลฟ์สด",
        },
        {
          title: "2. วางใน Browser Source",
          body: "เพิ่มลิงก์ใน OBS หรือ TikTok LIVE Studio",
          imageSrc: "/images/obs-step-2-browser-source.svg",
          imageAlt: "ตั้งค่า Browser Source สำหรับไลฟ์สด",
        },
        {
          title: "3. เริ่มไลฟ์ได้เลย",
          body: "พื้นหลังโปร่งใสซ้อนบนฉากได้ทันที",
          imageSrc: "/images/obs-step-3-transparent-live.svg",
          imageAlt: "ตัวจับเวลาไลฟ์สดพื้นหลังโปร่งใส",
        },
      ],
      relatedHeading: "เครื่องมือเพิ่มเติม",
      otherToolLabel: "ตัวจับเวลา OBS",
      guideLabel: "ตัวนับถอยหลังใน Streamlabs: คู่มือสำหรับ Twitch",
      guideSlug: "transparent-overlay-for-twitch",
      homeLabel: "เปิดเครื่องมือสร้างไฟล์ PNG / WebM แบบเต็ม",
    },
  },
};
