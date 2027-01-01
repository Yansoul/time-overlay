import { tiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/app-labels";
import type { TiktokLiveGuideCopy } from "@/content/tiktok-live-guide/types";
import { streamToolUiLabels } from "@/content/stream-tools/ui-labels";

const { studio, obs } = tiktokLiveGuideAppLabels.th;
const tool = streamToolUiLabels.th;

export const thTiktokLiveGuide: TiktokLiveGuideCopy = {
  title: "วิธีใส่นับถอยหลังในไลฟ์ TikTok (LIVE Studio)",
  description:
    "ใส่ตัวนับถอยหลังพื้นหลังโปร่งใสในไลฟ์ TikTok: คัดลอกลิงก์แนวตั้ง 9:16 เพิ่มลิงก์ใน LIVE Studio แล้วตั้งขนาดเป็น 1080 x 1920",
  eyebrow: "คู่มือไลฟ์ TikTok",
  h1: "วิธีใส่ตัวนับถอยหลังในไลฟ์สด TikTok",
  intro: `เลือกตัวจับเวลา (ตัวนับถอยหลัง) แนวตั้ง 9:16 ตั้งเวลา แล้วคัดลอกลิงก์ ใน TikTok LIVE Studio ให้คลิก "${studio.addSource}" เลือก "${studio.link}" แล้ววางลิงก์ เปิด "${studio.customResolution}" แล้วใส่ 1080 ที่ช่อง W และ 1920 ที่ช่อง H`,
  ctaLabel: "สร้างตัวนับถอยหลังสำหรับไลฟ์ TikTok",
  ctaNote: "ฟรี ไม่มีลายน้ำ เปิดมาเป็นขนาด 1080 x 1920 พื้นหลังโปร่งใส",
  reviewedLabel: "ตรวจชื่อปุ่มกับ LIVE Studio 1.41.2 เมื่อ",
  cardLabel: "วิธีใส่ตัวนับถอยหลังในไลฟ์สด TikTok",
  imageAlt:
    "ตัวจับเวลา Time Overlay ขนาด 1080 x 1920 แสดงเวลา 05:00 ในตัวอย่าง พร้อมลิงก์สำหรับคัดลอก",
  imageCaption: `ปุ่มด้านบนจะเปิดหน้านี้ ตั้งเวลาแล้วคลิก "${tool.copyButton}"`,
  studioHeading: "เพิ่มตัวนับถอยหลังใน TikTok LIVE Studio",
  studioIntro: "บัญชี TikTok ของคุณต้องมีสิทธิ์ไลฟ์ก่อนจึงจะเริ่มไลฟ์ได้",
  studioAccessLinkLabel: "วิธีขอสิทธิ์ไลฟ์",
  studioSteps: [
    {
      title: "คัดลอกลิงก์ตัวจับเวลาแนวตั้ง",
      body: `ที่หน้าตัวจับเวลา ตรวจว่า "${tool.resolutionLabel}" เป็น 1080x1920 เลือกเวลาที่มีให้หรือพิมพ์นาทีและวินาทีเอง ที่ "${tool.endBehaviorLabel}" เลือกสิ่งที่ผู้ชมจะเห็นเมื่อครบเวลา แล้วคลิก "${tool.copyButton}"`,
    },
    {
      title: "เปิดฉากแนวตั้ง",
      body: `ในส่วนฉากของ LIVE Studio ให้เปลี่ยนเป็น "${studio.portrait}" เลือกฉากของคุณ หรือคลิก "${studio.addScene}" เพื่อสร้างฉากใหม่`,
    },
    {
      title: "เพิ่มตัวจับเวลาเป็นลิงก์",
      body: `ใต้ฉาก คลิก "${studio.addSource}" แล้วเลือก "${studio.link}" วางลิงก์ตัวจับเวลาในช่อง "${studio.link}"`,
    },
    {
      title: "ตั้งขนาดเป็น 1080 x 1920",
      body: `เปิด "${studio.customResolution}" ใส่ 1080 ที่ช่อง W และ 1920 ที่ช่อง H คลิก "${studio.preview}" เพื่อตรวจตัวจับเวลา แล้วเพิ่มลงในฉาก`,
    },
    {
      title: "จัดตำแหน่งและตรวจหน้าจอบนมือถือ",
      body: `ลากตัวจับเวลาไปไว้ตรงที่ต้องการ เหนือภาพกล้องหรือเกม เปิด "${studio.mobileView}" เพื่อดูว่าคอมเมนต์และของขวัญไม่บังตัวเลข`,
    },
    {
      title: "เริ่มนับถอยหลังเมื่อพร้อม",
      body: `การนับถอยหลังจะเริ่มทันทีที่ลิงก์โหลดเสร็จ ถ้าต้องการเริ่มใหม่ตั้งแต่ต้น ให้เลือกตัวจับเวลาแล้วคลิก "${studio.reload}" ถ้าต้องการให้นับต่อระหว่างแสดงฉากอื่น ให้เปิด "${studio.keepActive}" ในการตั้งค่า`,
    },
  ],
  choiceHeading: "ใช้ตัวนับถอยหลังของ LIVE Studio หรือ Time Overlay ดี",
  choiceItems: [
    {
      title: `"${studio.countdown}" ใน LIVE Studio`,
      body: `LIVE Studio มี "${studio.countdown}" ของตัวเอง เหมาะถ้าคุณใช้ตัวจับเวลาแค่ใน LIVE Studio และเป็นตัวที่ต้องใช้ถ้าอยากให้ผู้ชมเพิ่มเวลาด้วยของขวัญ โดยตั้ง "${studio.countdownMode}" เป็น "${studio.extendable}"`,
    },
    {
      title: "Time Overlay",
      body: "เลือก Time Overlay ถ้าคุณชอบสไตล์ของเรา ต้องการเลย์เอาต์โปร่งใสขนาด 1080 x 1920 หรืออยากใช้ลิงก์เดียวกันใน OBS คุณยังเลือกได้ว่าเมื่อถึงศูนย์จะให้ค้างที่ 00:00 ซ่อน แสดงข้อความ หรือเริ่มนับใหม่ Time Overlay เดินตามเวลาเท่านั้น ของขวัญจึงไม่เพิ่มเวลาให้",
    },
  ],
  obsHeading: "เพิ่มตัวนับถอยหลังด้วย OBS",
  obsIntro: "ใช้วิธีนี้ถ้าคุณไลฟ์ไปที่ TikTok จาก OBS Studio",
  obsSteps: [
    {
      title: "ปรับแคนวาสเป็นแนวตั้ง",
      body: `ใน OBS เปิด "${obs.settings}" > "${obs.video}" ตั้ง "${obs.baseResolution}" และ "${obs.outputResolution}" เป็น 1080x1920`,
    },
    {
      title: "เพิ่มเบราว์เซอร์ลงในฉาก",
      body: `ที่ "${obs.sources}" คลิก + แล้วเลือก "${obs.browser}" วางลิงก์ตัวจับเวลา ตั้ง "${obs.width}" เป็น 1080 และ "${obs.height}" เป็น 1920 ถ้าต้องการให้เริ่มนับใหม่ทุกครั้งที่เปิดฉาก ให้เปิดตัวเลือก "${obs.refreshOnActive}" (ภาษาอังกฤษคือ "Refresh browser when scene becomes active" ตัวเลือกนี้จะรีเฟรชเบราว์เซอร์เมื่อเปิดฉาก คำแปลภาษาไทยในโปรแกรมคลาดเคลื่อน)`,
    },
    {
      title: "เชื่อม OBS กับ TikTok",
      body: `ถ้าบัญชี TikTok ของคุณมี URL เซิร์ฟเวอร์และสตรีมคีย์ให้ เปิด "${obs.settings}" > "${obs.stream}" ใน OBS เลือก "${obs.custom}" แล้ววางทั้งสองอย่าง อย่าให้คนอื่นเห็นสตรีมคีย์`,
    },
  ],
  phoneHeading: "ถ้าไลฟ์ด้วยมือถือ",
  phoneParagraphs: [
    `หน้าช่วยเหลือของ TikTok อธิบายการเพิ่ม "${studio.link}" ไว้ใน LIVE Studio ซึ่งใช้บนคอมพิวเตอร์ แต่คุณยังถ่ายด้วยมือถือได้ ใน LIVE Studio คลิก "${studio.addSource}" แล้วเลือก "${studio.phoneCamera}" บนมือถือให้เปิด TikTok ไปที่ ${studio.sharePath} แล้วสแกนคิวอาร์โค้ด จากนั้นเพิ่มตัวจับเวลาไว้ด้านบนด้วย "${studio.link}"`,
    `ถ้าไลฟ์จากแอปบนมือถืออย่างเดียว ให้เปิดลิงก์ตัวจับเวลาบนมือถืออีกเครื่อง แท็บเล็ต หรือโน้ตบุ๊ก แล้ววางหน้าจอนั้นให้อยู่ในภาพ ก่อนคัดลอกลิงก์ ให้ตั้ง "${tool.backgroundLabel}" เป็น "${tool.solidLabel}" เพื่อให้อ่านตัวเลขผ่านกล้องได้ง่าย`,
  ],
  faqHeading: "คำถามที่พบบ่อย",
  faqItems: [
    {
      question: "ทำไมตัวนับถอยหลังไม่ขึ้นใน LIVE Studio",
      answer: `ลองเปิดลิงก์ในเว็บเบราว์เซอร์ก่อน ถ้าเห็นตัวจับเวลา ให้เลือกรายการนั้นใน LIVE Studio แล้วคลิก "${studio.reload}" ตรวจด้วยว่าวางลิงก์ครบทั้งหมด และตัวจับเวลาอยู่เหนือกล้องหรือเกมในรายการ`,
    },
    {
      question: "ทำไมพื้นหลังไม่โปร่งใส",
      answer: `ตั้ง "${tool.backgroundLabel}" เป็น "${tool.transparentLabel}" คัดลอกลิงก์อีกครั้ง แล้วใช้แทนลิงก์เดิม ค่าพื้นหลังจะบันทึกอยู่ในลิงก์ บางสไตล์มีเส้น กรอบ หรือสีจาง ๆ เป็นส่วนหนึ่งของดีไซน์ ส่วน Center Mono แสดงเฉพาะตัวเลข ถ้าเห็นลายตารางหมากรุกในไลฟ์ แปลว่าคุณวางที่อยู่ของหน้าตัวอย่าง ให้ใช้ปุ่ม "${tool.copyButton}" แทน`,
    },
    {
      question: "ทำไมตัวจับเวลาถูกตัดขอบหรือเล็กเกินไป",
      answer: `LIVE Studio จะเปิดลิงก์ที่ขนาด 800 x 600 จนกว่าคุณจะเปิด "${studio.customResolution}" ให้เปิดแล้วใส่ 1080 ที่ช่อง W และ 1920 ที่ช่อง H ถ้ามีแค่ผู้ชมที่เห็นด้านข้างถูกตัด ให้เปิด "${studio.screenAdaptation}" แล้วเลือก "${studio.fitToScreen}" แทน "${studio.fillScreen}" (เติมเต็มหน้าจอ)`,
    },
    {
      question: "เมื่อนับถึงศูนย์แล้วจะเกิดอะไรขึ้น",
      answer: `คุณเลือกได้ที่ "${tool.endBehaviorLabel}" ก่อนคัดลอกลิงก์ มีให้เลือก "${tool.endHold}" "${tool.endHide}" "${tool.endMessage}" หรือ "${tool.endLoop}" ถ้าต้องการใช้ตัวนับเดิมอีกครั้ง ให้คลิก "${studio.reload}"`,
    },
    {
      question: "เปลี่ยนเวลาหลังจากเพิ่มตัวจับเวลาแล้วได้ไหม",
      answer:
        "ได้ ตั้งเวลาใหม่ที่หน้าตัวจับเวลา คัดลอกลิงก์ใหม่ แล้ววางแทนลิงก์เดิมในการตั้งค่า แต่ละลิงก์จะเก็บเวลาและสไตล์ของตัวเอง",
    },
    {
      question: "นับถอยหลังไปจนถึงเวลาที่กำหนดได้ไหม",
      answer: `ได้ เลือก "${tool.modeUntil}" ที่หน้าตัวจับเวลา แล้วตั้งวันที่และเวลา เวลาที่เหลือจะยังถูกต้องแม้โหลดใหม่`,
    },
  ],
  sourcesHeading: "หน้าช่วยเหลืออย่างเป็นทางการ",
  sourcesIntro: "ชื่อเมนูอาจเปลี่ยนเมื่อ TikTok หรือ OBS อัปเดตแอป",
  relatedHeading: "ตัวจับเวลาอื่น ๆ",
};
