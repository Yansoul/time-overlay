import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.hi;
const tool = streamToolUiLabels.hi;

export const hiTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "TikTok LIVE में काउंटडाउन टाइमर कैसे लगाएं (LIVE Studio)",
  description:
    "TikTok LIVE में पारदर्शी काउंटडाउन टाइमर लगाएं: 9:16 वर्टिकल लिंक कॉपी करें, LIVE Studio में लिंक जोड़ें और साइज़ 1080 x 1920 रखें।",
  eyebrow: "TikTok LIVE गाइड",
  h1: "TikTok LIVE में काउंटडाउन टाइमर कैसे लगाएं",
  intro: `9:16 वाला वर्टिकल टाइमर चुनें, समय सेट करें और लिंक कॉपी करें। TikTok LIVE Studio में "${studio.addSource}" पर क्लिक करें, "${studio.link}" चुनें और लिंक पेस्ट करें। "${studio.customResolution}" चालू करें, फिर W में 1080 और H में 1920 लिखें।`,
  ctaLabel: "TikTok LIVE के लिए टाइमर बनाएं",
  ctaNote: "मुफ़्त, कोई वॉटरमार्क नहीं। 1080 x 1920 और पारदर्शी बैकग्राउंड के साथ खुलता है।",
  reviewedLabel: "LIVE Studio 1.41.2 में बटनों के नाम जांचने की तारीख:",
  cardLabel: "TikTok LIVE में काउंटडाउन टाइमर कैसे लगाएं",
  imageAlt:
    "1080 x 1920 पर सेट Time Overlay टाइमर, प्रीव्यू में 05:00 का काउंटडाउन और कॉपी करने के लिए तैयार लिंक",
  imageCaption: `ऊपर वाला बटन यही पेज खोलता है। समय सेट करें और "${tool.copyButton}" पर क्लिक करें।`,
  studioHeading: "TikTok LIVE Studio में काउंटडाउन जोड़ें",
  studioIntro: "लाइव जाने के लिए आपके TikTok अकाउंट के पास LIVE एक्सेस होना चाहिए।",
  studioAccessLinkLabel: "LIVE एक्सेस के लिए आवेदन करें",
  studioSteps: [
    {
      title: "वर्टिकल टाइमर का लिंक कॉपी करें",
      body: `टाइमर पेज पर देखें कि "${tool.resolutionLabel}" 1080x1920 है। कोई तैयार समय चुनें या मिनट और सेकंड खुद लिखें। "${tool.endBehaviorLabel}" में चुनें कि अंत में दर्शकों को क्या दिखे, फिर "${tool.copyButton}" पर क्लिक करें।`,
    },
    {
      title: "वर्टिकल सीन खोलें",
      body: `LIVE Studio के सीन वाले हिस्से में "${studio.portrait}" पर जाएं। अपना सीन चुनें, या नया बनाने के लिए "${studio.addScene}" पर क्लिक करें।`,
    },
    {
      title: "टाइमर को लिंक के रूप में जोड़ें",
      body: `सीन के नीचे "${studio.addSource}" पर क्लिक करें और "${studio.link}" चुनें। टाइमर का लिंक "${studio.link}" वाले बॉक्स में पेस्ट करें।`,
    },
    {
      title: "साइज़ 1080 x 1920 रखें",
      body: `"${studio.customResolution}" चालू करें। W में 1080 और H में 1920 लिखें। टाइमर देखने के लिए "${studio.preview}" पर क्लिक करें, फिर इसे सीन में जोड़ें।`,
    },
    {
      title: "टाइमर की जगह तय करें और फ़ोन पर दिखने वाला रूप देखें",
      body: `टाइमर को कैमरे या गेम के ऊपर अपनी पसंद की जगह पर खींचें। "${studio.mobileView}" खोलकर देखें कि कमेंट और गिफ़्ट अंकों को न ढकें।`,
    },
    {
      title: "तैयार होने पर काउंटडाउन शुरू करें",
      body: `लिंक लोड होते ही काउंटडाउन शुरू हो जाता है। शुरुआत से दोबारा चलाने के लिए टाइमर वाला सोर्स चुनें और "${studio.reload}" पर क्लिक करें। दूसरा सीन दिखाते समय भी टाइमर चलता रहे, इसके लिए सोर्स की सेटिंग में "${studio.keepActive}" चालू करें।`,
    },
  ],
  choiceHeading: "LIVE Studio का काउंटडाउन या Time Overlay?",
  choiceItems: [
    {
      title: `LIVE Studio का "${studio.countdown}" सोर्स`,
      body: `LIVE Studio में अपना "${studio.countdown}" सोर्स है। अगर टाइमर सिर्फ़ LIVE Studio के अंदर चाहिए, तो यह सही है। अगर आप चाहते हैं कि दर्शक गिफ़्ट भेजकर समय बढ़ाएं, तो भी इसी का इस्तेमाल करें: "${studio.countdownMode}" में "${studio.extendable}" चुनें।`,
    },
    {
      title: "Time Overlay",
      body: "Time Overlay तब चुनें जब आपको इसकी कोई स्टाइल पसंद हो, 1080 x 1920 का पारदर्शी लेआउट चाहिए, या वही लिंक OBS में भी इस्तेमाल करना हो। शून्य पर क्या हो, यह भी आप तय करते हैं: 00:00 पर रुकना, छिप जाना, संदेश दिखाना या फिर से शुरू होना। Time Overlay सिर्फ़ घड़ी के हिसाब से चलता है, इसलिए गिफ़्ट से इसका समय नहीं बढ़ता।",
    },
  ],
  obsHeading: "OBS से काउंटडाउन जोड़ें",
  obsIntro: "अगर आप OBS Studio से TikTok पर स्ट्रीम करते हैं, तो यह तरीका अपनाएं।",
  obsSteps: [
    {
      title: "कैनवास को वर्टिकल करें",
      body: `OBS में "${obs.settings}" > "${obs.video}" खोलें। "${obs.baseResolution}" और "${obs.outputResolution}" को 1080x1920 पर सेट करें।`,
    },
    {
      title: "ब्राउज़र सोर्स जोड़ें",
      body: `"${obs.sources}" में + पर क्लिक करें और "${obs.browser}" चुनें। टाइमर का लिंक पेस्ट करें, फिर "${obs.width}" को 1080 और "${obs.height}" को 1920 रखें। हर बार सीन खुलने पर काउंटडाउन दोबारा शुरू हो, इसके लिए "${obs.refreshOnActive}" चालू करें।`,
    },
    {
      title: "OBS को TikTok से जोड़ें",
      body: `अगर आपका TikTok अकाउंट सर्वर URL और स्ट्रीम-की (Stream Key) देता है, तो OBS में "${obs.settings}" > "${obs.stream}" खोलें, "${obs.custom}" चुनें और दोनों पेस्ट करें। अपनी स्ट्रीम-की किसी को न दिखाएं।`,
    },
  ],
  phoneHeading: "फ़ोन से लाइव जाने पर",
  phoneParagraphs: [
    `TikTok के सहायता पेज "${studio.link}" सोर्स को LIVE Studio में बताते हैं, जो कंप्यूटर पर चलता है। फिर भी आप वीडियो फ़ोन से बना सकते हैं: LIVE Studio में "${studio.addSource}" पर क्लिक करें और "${studio.phoneCamera}" चुनें। फ़ोन पर TikTok खोलें, ${studio.sharePath} पर जाएं और QR कोड स्कैन करें। इसके बाद टाइमर को "${studio.link}" सोर्स के रूप में सबसे ऊपर जोड़ें।`,
    `अगर आप सिर्फ़ फ़ोन के ऐप से लाइव जाते हैं, तो टाइमर का लिंक किसी दूसरे फ़ोन, टैबलेट या लैपटॉप पर खोलें और वह स्क्रीन कैमरे के सामने रखें। लिंक कॉपी करने से पहले "${tool.backgroundLabel}" को "${tool.solidLabel}" पर सेट करें, ताकि कैमरे में अंक आसानी से पढ़े जाएं।`,
  ],
  faqHeading: "आम सवाल",
  faqItems: [
    {
      question: "LIVE Studio में काउंटडाउन क्यों नहीं दिख रहा?",
      answer: `पहले लिंक को वेब ब्राउज़र में खोलें। अगर वहां टाइमर दिखता है, तो LIVE Studio में सोर्स चुनें और "${studio.reload}" पर क्लिक करें। यह भी देखें कि पूरा लिंक पेस्ट हुआ है और सोर्स की सूची में टाइमर कैमरे या गेम से ऊपर है।`,
    },
    {
      question: "टाइमर का बैकग्राउंड पारदर्शी क्यों नहीं है?",
      answer: `"${tool.backgroundLabel}" को "${tool.transparentLabel}" पर सेट करें, लिंक दोबारा कॉपी करें और पुराना लिंक बदल दें। बैकग्राउंड की सेटिंग लिंक में ही रहती है। कुछ स्टाइल में लाइनें, फ़्रेम या हल्का रंग डिज़ाइन का हिस्सा होता है। Center Mono सिर्फ़ अंक दिखाता है। अगर लाइव में चेकर पैटर्न दिखे, तो आपने प्रीव्यू टैब का पता पेस्ट किया है। "${tool.copyButton}" बटन का इस्तेमाल करें।`,
    },
    {
      question: "टाइमर कटा हुआ या बहुत छोटा क्यों दिखता है?",
      answer: `जब तक आप "${studio.customResolution}" चालू नहीं करते, LIVE Studio लिंक को 800 x 600 पर खोलता है। इसे चालू करें और W में 1080 और H में 1920 लिखें। अगर किनारे सिर्फ़ दर्शकों को कटे दिखते हैं, तो "${studio.screenAdaptation}" खोलें और "${studio.fillScreen}" की जगह "${studio.fitToScreen}" चुनें।`,
    },
    {
      question: "काउंटडाउन शून्य पर पहुंचने पर क्या होता है?",
      answer: `यह आप लिंक कॉपी करने से पहले "${tool.endBehaviorLabel}" में चुनते हैं: "${tool.endHold}", "${tool.endHide}", "${tool.endMessage}" या "${tool.endLoop}"। वही काउंटडाउन फिर से चलाने के लिए सोर्स पर "${studio.reload}" पर क्लिक करें।`,
    },
    {
      question: "क्या टाइमर जोड़ने के बाद समय बदला जा सकता है?",
      answer:
        "हां। टाइमर पेज पर नया समय सेट करें, नया लिंक कॉपी करें और सोर्स की सेटिंग में पुराने लिंक की जगह पेस्ट करें। हर लिंक अपना समय और स्टाइल अलग रखता है।",
    },
    {
      question: "क्या टाइमर किसी तय समय तक गिन सकता है?",
      answer: `हां। टाइमर पेज पर "${tool.modeUntil}" चुनें और तारीख और समय सेट करें। सोर्स दोबारा लोड करने पर भी बचा हुआ समय सही रहता है।`,
    },
  ],
  sourcesHeading: "आधिकारिक सहायता पेज",
  sourcesIntro: "TikTok या OBS के अपडेट होने पर मेनू के नाम बदल सकते हैं।",
  relatedHeading: "दूसरे टाइमर",
};
