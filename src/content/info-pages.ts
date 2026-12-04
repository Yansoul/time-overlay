import type { EnabledLocale } from "@/lib/i18n";
import { publicationConfig } from "@/lib/publication";

export const INFO_PAGE_KEYS = ["about", "privacy", "contact", "terms"] as const;
export type InfoPageKey = (typeof INFO_PAGE_KEYS)[number];
export type InfoPageLocale = "en" | "zh-hans";

export type InfoPageLink = {
  label: string;
  href: string;
  description?: string;
};

export type InfoPageSection = {
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  links?: readonly InfoPageLink[];
};

export type InfoPageContent = {
  metadata: {
    title: string;
    description: string;
  };
  eyebrow: string;
  heading: string;
  lead: string;
  updatedLabel: string;
  updatedAt: string;
  sections: readonly InfoPageSection[];
};

const UPDATED_AT = "2026-10-26";
const PRIVACY_UPDATED_AT = "2026-12-04";

function displayEmail(): string {
  return publicationConfig.contactEmail || "[public contact email pending]";
}

function displayJurisdiction(locale: InfoPageLocale): string {
  if (publicationConfig.jurisdiction) {
    return publicationConfig.jurisdiction;
  }
  return locale === "zh-hans" ? "[适用地区待确认]" : "[jurisdiction pending]";
}

function buildEnglishPages(): Record<InfoPageKey, InfoPageContent> {
  const operator = publicationConfig.operatorName;
  const author = publicationConfig.authorName;
  const email = displayEmail();
  const jurisdiction = displayJurisdiction("en");

  return {
    about: {
      metadata: {
        title: "About Time Overlay",
        description:
          "Learn who operates Time Overlay, why the transparent countdown generator is local-first, and how its technical guides are reviewed.",
      },
      eyebrow: "Publication record",
      heading: "A small, focused tool for transparent countdown graphics",
      lead:
        "Time Overlay is built and published by " +
        operator +
        ". It gives video editors and streamers a practical way to design, preview, and export countdown overlays without uploading their footage or project files to a rendering service.",
      updatedLabel: "Last reviewed",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "What the product does",
          paragraphs: [
            "The generator renders timer frames in the browser. A creator can choose a duration, canvas size, placement, typography, visual preset, and output format, then preview the result before downloading it. PNG sequences are the reliability-first output; supported browsers can also produce transparent video formats for single-file workflows.",
            "The template library is organized around real editing, livestreaming, social, event, fitness, cinematic, and minimal use cases. Templates are starting points rather than locked designs: the controls remain available and the export stays on the creator's device.",
          ],
        },
        {
          heading: "Why local-first matters",
          paragraphs: [
            "A timer graphic does not require access to the underlying video. Time Overlay therefore keeps preview and export work in the browser instead of asking creators to upload footage. This reduces unnecessary transfer, shortens the path from idea to asset, and makes the privacy boundary easier to understand.",
            "Local processing still depends on the browser, device memory, codec support, and requested duration. The product calls out heavy exports and recommends a PNG fallback when a transparent video encoder is unavailable or unreliable.",
          ],
        },
        {
          heading: "How the guides are reviewed",
          paragraphs: [
            "The editorial owner is " +
              author +
              ". Each guide separates what Time Overlay itself produces from what an external editor officially supports. Product behavior is checked against the current generator and automated export tests; editor and streaming compatibility is cross-checked against first-party documentation from OBS, Adobe, Blackmagic Design, Apple, or FFmpeg.",
            "When an editor has not been tested directly on the current device, the guide says so rather than presenting a documentation check as a hands-on import test. Material corrections change the visible review date and are reflected in the guide source list.",
          ],
        },
        {
          heading: "Business and editorial transparency",
          paragraphs: [
            "The core generator is available without an account. Time Overlay displays clearly labelled advertising and may test paid export conveniences in the future, but commercial placement does not change compatibility verdicts or guide recommendations.",
            "Questions, corrections, and accessibility reports can be sent to " +
              email +
              ". Please do not send private footage, account credentials, or files that contain personal information unless support explicitly asks for a safe diagnostic sample.",
          ],
        },
      ],
    },
    privacy: {
      metadata: {
        title: "Privacy Policy",
        description:
          "Read how Time Overlay handles local timer exports, analytics data, cookies, advertising technologies, retention, and privacy requests.",
      },
      eyebrow: "Trust record",
      heading: "Privacy policy",
      lead:
        "This policy explains what information Time Overlay processes, what stays on your device, which analytics providers may receive usage data, and how to contact " +
        operator +
        " about a privacy request.",
      updatedLabel: "Effective and last updated",
      updatedAt: PRIVACY_UPDATED_AT,
      sections: [
        {
          heading: "Scope and operator",
          paragraphs: [
            "This policy applies to timeoverlay.co and its localized pages, generator, guides, comparison pages, and related public web routes. The site is operated by " +
              operator +
              ". The public privacy contact is " +
              email +
              ".",
          ],
        },
        {
          heading: "What stays on your device",
          paragraphs: [
            "Timer preview and export are designed to run locally in your browser. Time Overlay does not require you to upload the video that will sit underneath the timer, and the generated PNG or video asset is assembled for download on your device.",
            "Browser limitations can cause an export to fail or fall back to another format. Diagnostic events may describe the requested format, duration, resolution, browser capability, progress, or error category, but the exported frames and your underlying footage are not included in those analytics events.",
          ],
        },
        {
          heading: "Information collected automatically",
          bullets: [
            "Page and referral information, including the page visited, approximate acquisition source, and navigation timing.",
            "Device and browser information such as browser family, operating system, viewport, language, and general capability signals.",
            "Product interaction events such as opening the template library, selecting a template, starting an export, completion, cancellation, unsupported output, or a categorized failure.",
            "Approximate location derived by an analytics provider from network information. Time Overlay does not ask for precise GPS location.",
            "Diagnostic and performance information needed to understand page speed, rendering failures, and export reliability.",
          ],
        },
        {
          heading: "Analytics providers",
          paragraphs: [
            "Time Overlay currently integrates Google Analytics, PostHog, Microsoft Clarity, Ahrefs Web Analytics, and PVUV. These services may use cookies, local storage, or similar identifiers and may process technical usage data under their own terms. PostHog is also used for product events and may autocapture page interactions; Clarity helps identify usability friction through aggregated interaction diagnostics.",
            "Analytics is used to measure whether the generator works, which formats need better fallbacks, how content is discovered, and whether navigation is understandable. It is not used to inspect the contents of a generated overlay file or underlying video footage.",
            "PVUV measures page visits and product events such as exports, live link copies, and checkout steps, using an anonymous visitor identifier stored in a cookie. If you buy Pro, that identifier is kept with the Stripe checkout, and Time Overlay's server reports the confirmed purchase to PVUV with its amount and currency, but not your name, email, or card details. PVUV does not run on live timer pages.",
          ],
          links: [
            { label: "Google Privacy Policy", href: "https://policies.google.com/privacy" },
            { label: "PostHog Privacy", href: "https://posthog.com/privacy" },
            { label: "Microsoft Privacy Statement", href: "https://privacy.microsoft.com/privacystatement" },
            { label: "Ahrefs Privacy Policy", href: "https://ahrefs.com/privacy-policy" },
            { label: "PVUV Privacy Policy", href: "https://www.pvuv.ai/privacy" },
          ],
        },
        {
          heading: "Advertising and Google cookies",
          paragraphs: [
            "Time Overlay uses Google AdSense. Third-party vendors including Google may use cookies to serve ads based on a visitor's prior visits to this or other websites. Google's advertising cookies allow Google and its partners to personalize advertising where consent and applicable law permit.",
            "Visitors can manage personalized advertising through Google's Ads Settings. Other advertising vendors may provide their own opt-out controls. Where Google requires a certified consent management platform, Time Overlay will present that choice before requesting personalized ads. Advertising is not currently necessary to use the generator.",
          ],
          links: [
            { label: "Google Ads Settings", href: "https://adssettings.google.com/" },
            { label: "How Google uses data on partner sites", href: "https://policies.google.com/technologies/partner-sites" },
            { label: "Industry opt-out choices", href: "https://www.aboutads.info/choices/" },
          ],
        },
        {
          heading: "Payments",
          paragraphs: [
            "Time Overlay sells optional paid products through Stripe. Payment card details are entered and processed on Stripe's own checkout; Time Overlay does not store card numbers or other payment credentials on its servers.",
            "To verify a purchase or restore it later, Time Overlay asks Stripe about the checkout session using the session reference from your checkout link or the email address used at checkout. That lookup happens at Stripe; Time Overlay does not build a customer database from it.",
          ],
        },
        {
          heading: "Product waitlists",
          paragraphs: [
            "If you join the Time Overlay Desktop waitlist, Time Overlay stores the email address you enter together with your answers (platform, intended use, and price expectation) and an approximate country derived from your network. These are kept in PostHog and used only to announce the beta and to decide what to build first.",
            "Waitlist emails are not sold or shared for advertising. To be removed from a waitlist, email the privacy contact above.",
          ],
        },
        {
          heading: "Email updates",
          paragraphs: [
            "After an export, you can enter your email address to hear about new templates and product updates. Time Overlay stores the address, the time you signed up, where on the site you signed up, and an approximate country derived from your network. These are kept in PostHog and used only to send those updates. Your browser also remembers that you signed up, so the form is not shown again.",
            "The addresses are not sold or shared for advertising. To unsubscribe or have your address deleted, email the privacy contact above.",
          ],
        },
        {
          heading: "Live links and OBS status",
          paragraphs: [
            "When you open the live link dialog, your browser creates a random link number and keeps it in its local storage. It is not derived from your name, email, license, or device. Live links you copy include this number, and later links copied in the same browser reuse it. Links copied before this was introduced have no number and keep working.",
            "Time Overlay sends the number to PostHog when you copy a live link and when that link is opened, for example as an OBS browser source. This shows whether copied links are used later and which kinds of timer people rely on. Clearing this site's data gives later links a new number; links you already copied keep the old one.",
            "Inside OBS, the live page reads whether OBS is streaming or recording when it loads, and records the first time streaming or recording starts after that. This is sent to PostHog with the link number, if the link has one, to understand whether the timer is used in real broadcasts and recordings. The page does not read your stream key, streaming platform, scenes, audio, or video. When the status cannot be read, it is recorded as unknown.",
          ],
        },
        {
          heading: "Live link feedback",
          paragraphs: [
            "After you copy a live link, Time Overlay may ask what you use the timer for, what is not working well, and how to reach you. Every question is optional. The answers are used to understand how the timer is used and to improve it. Contact details are used only to talk with you about your feedback, not for marketing.",
            "Answers go through Time Overlay's server to a survey service run by the same operator, and a copy is posted to the team's private chat group in Feishu. They are stored with the timer mode, length, end behavior, template, page language, link number, and an approximate country derived from your network. The full live link is not included. A random identifier in a cookie, used only for this feature, connects your answers to each other.",
            "PostHog, Google Analytics, and PVUV receive the use you selected. PostHog also receives the link number and whether the question was shown or skipped. Your written feedback and contact details are not sent to them.",
            "To have your feedback and contact details deleted, email " +
              email +
              " and include the contact you left or your link number, which is the value after lid= in the live link. Both the stored answers and the copy in the team chat will be deleted.",
          ],
        },
        {
          heading: "Cookies and browser controls",
          paragraphs: [
            "Essential browser storage may retain interface or export preferences needed for the tool to behave consistently. Analytics providers may set additional identifiers. You can clear site data, block cookies, use browser privacy controls, or use provider opt-out tools; blocking storage can reduce measurement and may reset preferences.",
          ],
        },
        {
          heading: "Legal basis, retention, and transfers",
          paragraphs: [
            "Depending on location, processing may rely on consent, legitimate interests in operating and improving the service, or compliance with legal obligations. Third-party providers determine parts of their own retention schedules. Time Overlay keeps product-level reporting only as long as it remains useful for reliability, security, trend comparison, or legal obligations, then deletes or aggregates it where practical.",
            "Providers may process data in countries other than your own. Their contractual safeguards and privacy terms govern those transfers. Time Overlay does not sell generator files or the contents of user projects.",
          ],
        },
        {
          heading: "Your choices and requests",
          paragraphs: [
            "Depending on applicable law, you may request access, correction, deletion, restriction, portability, or objection regarding personal data controlled by " +
              operator +
              ". Send the request to " +
              email +
              " and describe the browser, approximate date, and relevant page without attaching private media. Reasonable identity verification may be required before a request is fulfilled.",
          ],
        },
        {
          heading: "Children, security, and policy changes",
          paragraphs: [
            "Time Overlay is a general creative utility and is not directed to children under the minimum digital-consent age in their location. Reasonable technical and organizational safeguards are used, but no internet service can guarantee absolute security.",
            "Material policy changes will update the date on this page. Continued use after an update means the revised policy applies to subsequent use, subject to any additional consent required by law.",
          ],
        },
      ],
    },
    contact: {
      metadata: {
        title: "Contact Time Overlay",
        description:
          "Contact the Time Overlay operator for product support, corrections, privacy requests, accessibility feedback, and business enquiries.",
      },
      eyebrow: "Support channel",
      heading: "Contact Time Overlay",
      lead:
        "Use the public address below for generator support, documentation corrections, privacy requests, accessibility issues, or a responsible business enquiry.",
      updatedLabel: "Contact details reviewed",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "Public contact",
          paragraphs: [
            "Email: " + email,
            "Operator: " + operator,
            "A concise report with the page URL, browser version, operating system, requested duration, resolution, and export format is usually enough to begin diagnosing a generator problem.",
          ],
        },
        {
          heading: "What to include",
          bullets: [
            "The exact page URL and what you expected to happen.",
            "Browser and operating-system versions.",
            "For export issues: duration, resolution, frame rate, output format, and any visible error message.",
            "For a guide correction: the claim, the first-party source that contradicts it, and the date you checked it.",
            "For accessibility feedback: the input method or assistive technology and the blocked task.",
          ],
        },
        {
          heading: "Please do not send",
          paragraphs: [
            "Do not email passwords, one-time codes, payment details, private keys, confidential client footage, or a full project archive. Reproduce an issue with a short non-sensitive sample when possible. Time Overlay does not need the video underneath your timer to diagnose most export problems.",
          ],
        },
        {
          heading: "Response expectations",
          paragraphs: [
            "Messages are reviewed on a best-effort basis. Security, privacy, broken-export, and factual-correction reports are prioritized. A response time is not guaranteed, and the free service does not currently include an individual support service-level agreement.",
          ],
        },
      ],
    },
    terms: {
      metadata: {
        title: "Terms of Use",
        description:
          "Read the Time Overlay terms covering acceptable use, generated assets, third-party services, disclaimers, liability, and governing law.",
      },
      eyebrow: "Service terms",
      heading: "Terms of use",
      lead:
        "These terms govern use of timeoverlay.co, its local browser generator, downloadable outputs, templates, documentation, and related public pages operated by " +
        operator +
        ".",
      updatedLabel: "Effective and last updated",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "Acceptance and eligibility",
          paragraphs: [
            "By using Time Overlay, you agree to these terms and the privacy policy. If you do not agree, do not use the service. You must be able to enter into a binding agreement in your location or use the service with the permission of a parent, guardian, or authorized organization.",
          ],
        },
        {
          heading: "The service",
          paragraphs: [
            "Time Overlay provides an in-browser interface for previewing and exporting timer graphics. Features, formats, templates, browser support, and availability may change. Exports depend on local browser APIs, device resources, codecs, and third-party editing software; a successful preview does not guarantee every external editor will import every format.",
            "The service may impose practical limits or recommend a fallback to protect device stability. Maintenance, security work, provider failures, or technical constraints can interrupt availability without advance notice.",
          ],
        },
        {
          heading: "Generated output and permitted use",
          paragraphs: [
            "Subject to these terms, you may use timer assets generated by Time Overlay in personal and commercial video, streaming, presentation, event, and client projects. This permission covers the rendered output, not ownership of the Time Overlay software, brand, source code, site design, or documentation.",
            "You are responsible for rights in any material you combine with an output and for checking the requirements of platforms, clients, broadcasters, and editing tools. Do not imply endorsement by Time Overlay or use the Time Overlay name or marks as your own product identity.",
          ],
        },
        {
          heading: "Acceptable use",
          bullets: [
            "Do not use the service to violate law, intellectual-property rights, privacy, or another person's contractual rights.",
            "Do not attempt to disrupt the service, bypass technical limits, distribute malware, probe private systems, or interfere with other visitors.",
            "Do not copy or republish substantial parts of the site or guides as a competing service without permission.",
            "Do not use automated traffic, misleading ad interactions, or other activity intended to manipulate analytics or advertising systems.",
          ],
        },
        {
          heading: "Third-party services and documentation",
          paragraphs: [
            "Guides may link to OBS, Adobe, Blackmagic Design, Apple, FFmpeg, Google, analytics providers, and other third parties. Their products, policies, and documentation are controlled by them. A link or compatibility note is not an endorsement, partnership, or warranty.",
            "Software support changes over time. Verify critical delivery requirements in the target editor and retain the original PNG sequence until the final composite has been checked.",
          ],
        },
        {
          heading: "Advertising and future paid features",
          paragraphs: [
            "The service may display clearly identified advertising or offer optional paid features in the future. Advertising does not purchase a favorable guide verdict. Any paid offer will identify its price, included capability, and applicable refund or cancellation terms before purchase.",
          ],
        },
        {
          heading: "Time Overlay Pro one-time purchase",
          paragraphs: [
            "Time Overlay Pro is a single one-time payment of $9 (USD). It is not a subscription and it does not renew.",
            "Pro is lifetime access: the unlock does not expire, and Pro templates added later are included at no extra cost for as long as Time Overlay is operated.",
            "The purchase unlocks Pro in the browser where the purchase was verified: a longer per-export duration cap, 60 fps, and the signature template pack. The unlock is stored locally in that browser.",
            "A purchase can be restored in another browser with the email address used at checkout, so keep that email address accessible.",
            "If Pro does not work as described, contact " +
              email +
              " within 7 days of purchase for a full refund, no questions asked. Purchases made before October 19, 2026 keep the original 14-day window.",
          ],
        },
        {
          heading: "No warranty",
          paragraphs: [
            "Time Overlay is provided on an 'as is' and 'as available' basis to the extent permitted by law. " +
              operator +
              " does not promise uninterrupted operation, error-free output, compatibility with every browser or editor, or fitness for a particular production or delivery requirement. Always preview the exported asset in the final target workflow and keep source material and backups.",
          ],
        },
        {
          heading: "Limitation of liability",
          paragraphs: [
            "To the maximum extent permitted by law, " +
              operator +
              " is not liable for indirect, incidental, special, consequential, or punitive losses, or for lost revenue, data, opportunity, production time, or client work arising from use or inability to use the service. Rights that cannot legally be excluded remain unaffected.",
          ],
        },
        {
          heading: "Governing law, changes, and contact",
          paragraphs: [
            "These terms are governed by the laws applicable in " +
              jurisdiction +
              ", without overriding mandatory consumer protections that apply where you live. If a provision is unenforceable, the remaining terms continue in effect.",
            "Material updates change the date shown above. Questions about these terms can be sent to " +
              email +
              ".",
          ],
        },
      ],
    },
  };
}

function buildChinesePages(): Record<InfoPageKey, InfoPageContent> {
  const operator = publicationConfig.operatorName;
  const author = publicationConfig.authorName;
  const email = displayEmail();
  const jurisdiction = displayJurisdiction("zh-hans");

  return {
    about: {
      metadata: {
        title: "关于 Time Overlay",
        description: "了解 Time Overlay 的运营者、本地优先设计，以及技术指南的核验方式。",
      },
      eyebrow: "发布信息",
      heading: "一个专注于透明倒计时素材的小工具",
      lead: `Time Overlay 由 ${operator} 构建和发布，帮助剪辑师与直播创作者设计、预览并导出倒计时叠加素材，无需上传底层视频或项目文件。`,
      updatedLabel: "最后核验",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "产品做什么",
          paragraphs: [
            "生成器在浏览器中渲染计时器帧。你可以设置时长、画布、位置、字体、模板和输出格式，在下载前预览结果。PNG 序列是可靠性优先的输出；浏览器支持时，也可以生成单文件透明视频。",
            "模板按剪辑、直播、社交、活动、健身、电影感和极简场景组织。模板只是起点，所有控制项仍可调整，导出过程留在用户设备上。",
          ],
        },
        {
          heading: "为什么坚持本地优先",
          paragraphs: [
            "制作计时器图形并不需要读取它下方的视频。Time Overlay 因此把预览和导出放在浏览器本地完成，减少不必要的素材传输，也让隐私边界更容易理解。",
            "本地处理仍受浏览器、设备内存、编码支持和导出时长影响。遇到高负载或透明视频编码不可用时，产品会明确建议改用 PNG 序列。",
          ],
        },
        {
          heading: "指南如何核验",
          paragraphs: [
            `内容负责人是 ${author}。指南会区分 Time Overlay 自身可验证的输出行为与外部剪辑软件的官方支持范围。产品行为通过当前生成器和自动化导出测试核验；编辑器兼容性则优先引用 OBS、Adobe、Blackmagic Design、Apple 或 FFmpeg 的第一方资料。`,
            "如果当前设备没有直接完成某个编辑器导入测试，文章会明确说明，避免把文档核对包装成实机测试。重要修订会更新页面日期和来源。",
          ],
        },
        {
          heading: "联系与商业透明",
          paragraphs: [
            `核心生成器无需账号。Time Overlay 会展示清晰标注的广告，并可能在未来测试付费导出便利功能，但商业合作不会改变兼容性结论。问题、纠错和无障碍反馈可以发送到 ${email}。请不要发送密码、验证码或包含私人信息的完整项目素材。`,
          ],
        },
      ],
    },
    privacy: {
      metadata: {
        title: "隐私政策",
        description: "了解 Time Overlay 如何处理本地导出、分析数据、Cookie、广告技术和隐私请求。",
      },
      eyebrow: "信任信息",
      heading: "隐私政策",
      lead: `本政策说明 Time Overlay 会处理哪些信息、哪些内容留在设备上、分析服务可能收到什么数据，以及如何就隐私问题联系 ${operator}。`,
      updatedLabel: "生效及最后更新",
      updatedAt: PRIVACY_UPDATED_AT,
      sections: [
        {
          heading: "适用范围与运营者",
          paragraphs: [
            `本政策适用于 timeoverlay.co、其本地化页面、生成器、指南、对比页及相关公开路由。网站由 ${operator} 运营，公开隐私联系邮箱为 ${email}。`,
          ],
        },
        {
          heading: "留在设备上的内容",
          paragraphs: [
            "计时器预览和导出设计为在浏览器本地运行。网站不要求上传位于计时器下方的视频，生成的 PNG 或透明视频也在本地组装并下载。",
            "诊断事件可能记录导出格式、时长、分辨率、浏览器能力、进度或错误类别，但不会包含导出的画面帧或你的底层视频。",
          ],
        },
        {
          heading: "自动收集的信息",
          bullets: [
            "访问页面、来源、导航与加载时间。",
            "浏览器、操作系统、视口、语言和一般能力信息。",
            "模板选择、开始导出、完成、取消、不支持或分类失败等产品事件。",
            "由分析提供商根据网络信息推断的大致地区，不包括精确 GPS。",
            "用于排查性能、渲染和导出可靠性的技术诊断。",
          ],
        },
        {
          heading: "分析服务",
          paragraphs: [
            "Time Overlay 当前接入 Google Analytics、PostHog、Microsoft Clarity、Ahrefs Web Analytics 和 PVUV。这些服务可能使用 Cookie、本地存储或类似标识符，并根据各自政策处理技术使用数据。PostHog 用于产品事件和页面交互分析；Clarity 用于发现聚合的可用性问题。",
            "这些数据用于判断生成器是否工作、哪些格式需要降级方案、用户如何发现内容以及导航是否清楚，不用于查看导出文件或底层视频内容。",
            "PVUV 用于统计页面访问和产品事件，例如导出、复制直播链接和结账步骤，并使用保存在 Cookie 中的匿名访客编号。如果你购买 Pro，该编号会随 Stripe 结账信息保存；付款确认后，Time Overlay 的服务器会向 PVUV 上报这笔购买的金额和币种，不包含你的姓名、邮箱或银行卡信息。直播计时页面不加载 PVUV。",
          ],
          links: [
            { label: "Google 隐私政策", href: "https://policies.google.com/privacy" },
            { label: "PostHog 隐私政策", href: "https://posthog.com/privacy" },
            { label: "Microsoft 隐私声明", href: "https://privacy.microsoft.com/privacystatement" },
            { label: "Ahrefs 隐私政策", href: "https://ahrefs.com/privacy-policy" },
            { label: "PVUV 隐私政策", href: "https://www.pvuv.ai/privacy" },
          ],
        },
        {
          heading: "广告与 Google Cookie",
          paragraphs: [
            "Time Overlay 使用 Google AdSense。包括 Google 在内的第三方供应商可能根据访客此前访问本网站或其他网站的情况使用 Cookie 投放广告。只有在用户同意且适用法律允许时，Google 及其合作伙伴才会用于个性化广告。",
            "访客可以通过 Google 广告设置管理个性化广告。在 Google 要求认证同意管理平台的地区，Time Overlay 会在请求个性化广告前提供相应选择。使用生成器本身不以接受广告个性化为条件。",
          ],
          links: [
            { label: "Google 广告设置", href: "https://adssettings.google.com/" },
            { label: "Google 如何使用合作伙伴网站数据", href: "https://policies.google.com/technologies/partner-sites" },
            { label: "行业退出选项", href: "https://www.aboutads.info/choices/" },
          ],
        },
        {
          heading: "支付",
          paragraphs: [
            "Time Overlay 的可选付费项目通过 Stripe 销售。银行卡信息在 Stripe 自己的结账页面输入和处理；Time Overlay 的服务器不存储银行卡号或其他支付凭据。",
            "验证或找回购买时，Time Overlay 使用结账链接中的会话引用或付款邮箱向 Stripe 查询对应的 checkout 会话；查询发生在 Stripe 侧，Time Overlay 不会据此建立用户资料库。",
          ],
        },
        {
          heading: "产品等候名单",
          paragraphs: [
            "如果你加入 Time Overlay Desktop 等候名单，Time Overlay 会保存你填写的邮箱和问卷回答（平台、用途、价格预期），以及根据网络推断的大致国家。这些信息保存在 PostHog 中，仅用于通知测试版上线和决定优先开发的功能。",
            "等候名单邮箱不会被出售，也不会用于广告。如需从名单中移除，请发邮件至上方的隐私联系邮箱。",
          ],
        },
        {
          heading: "邮件更新",
          paragraphs: [
            "导出完成后，你可以填写邮箱，接收新模板和产品更新通知。Time Overlay 会保存邮箱、订阅时间、订阅入口，以及根据网络推断的大致国家。这些信息保存在 PostHog 中，仅用于发送上述通知。浏览器也会记住你已订阅，之后不再显示订阅框。",
            "这些邮箱不会被出售，也不会用于广告。如需退订或删除邮箱，请发邮件至上方的隐私联系邮箱。",
          ],
        },
        {
          heading: "直播链接与 OBS 状态",
          paragraphs: [
            "打开直播链接弹窗时，浏览器会生成一个随机的链接编号，并保存在本地存储中。编号不是由你的姓名、邮箱、许可证或设备信息推导出来的。你复制的直播链接会带上这个编号，之后在同一浏览器中复制的链接会沿用它。此功能上线前复制的链接没有编号，仍可照常使用。",
            "你复制直播链接时，以及链接被打开时（例如作为 OBS 浏览器源），Time Overlay 会把编号发送给 PostHog，用于了解复制的链接之后是否被使用，以及哪类计时器更常用。清理本网站的数据后，新复制的链接会使用新编号；已经复制的链接仍保留原编号。",
            "在 OBS 中，直播页面会在加载时读取 OBS 是否正在推流或录制，并记录此后第一次开始推流和第一次开始录制。这些状态会连同链接编号（如果链接带有编号）发送给 PostHog，用于了解计时器是否用在真实的直播和录制中。页面不会读取你的推流密钥、直播平台、场景、音频或视频。读不到状态时，会记为“未知”。",
          ],
        },
        {
          heading: "直播链接反馈",
          paragraphs: [
            "复制直播链接后，Time Overlay 可能会询问你用计时器做什么、哪里不顺手，以及怎么联系你。所有问题都可以不答。回答用于了解计时器的使用情况并改进产品；联系方式只用于和你沟通这些反馈，不用于营销。",
            "回答会经过 Time Overlay 的服务器，保存到同一运营者的问卷服务，并在团队的飞书内部群里发送一份。随回答保存的还有计时模式、时长、结束方式、模板、页面语言、链接编号，以及根据网络推断的大致国家，不包含完整的直播链接。一个仅用于此功能的 Cookie 会保存随机编号，用来把你的几次回答对应起来。",
            "PostHog、Google Analytics 和 PVUV 会收到你选择的用途。PostHog 还会收到链接编号，以及问题是否展示过、是否被跳过。你填写的文字和联系方式不会发送给它们。",
            `如需删除反馈内容和联系方式，请发邮件至 ${email}，并附上你留下的联系方式或链接编号（直播链接中 lid= 后面的内容）。已保存的回答和团队群里的消息都会删除。`,
          ],
        },
        {
          heading: "Cookie、依据、保存与跨境处理",
          paragraphs: [
            "必要的浏览器存储可能保存界面或导出偏好；分析服务可能设置额外标识符。你可以清理网站数据、阻止 Cookie 或使用服务商提供的退出工具，但这可能重置偏好并减少统计。",
            "视所在地区不同，处理依据可能包括同意、运营和改进服务的合法利益或履行法律义务。第三方决定其部分保存周期，数据也可能在其他国家处理。Time Overlay 不出售生成器文件或用户项目内容。",
          ],
        },
        {
          heading: "你的权利与请求",
          paragraphs: [
            `在适用法律允许的范围内，你可以向 ${operator} 请求访问、更正、删除、限制、迁移或反对相关个人数据。请通过 ${email} 联系，并提供浏览器、日期范围和相关页面，不要附带私人素材。处理请求前可能需要合理验证身份。`,
          ],
        },
        {
          heading: "未成年人、安全和政策更新",
          paragraphs: [
            "Time Overlay 是通用创作工具，不面向低于所在地区数字同意年龄的儿童。网站采用合理的技术和组织措施，但任何互联网服务都无法保证绝对安全。重大政策变化会更新本页日期，并在法律要求时重新征求同意。",
          ],
        },
      ],
    },
    contact: {
      metadata: {
        title: "联系 Time Overlay",
        description: "就产品支持、内容纠错、隐私请求、无障碍反馈或商务问题联系 Time Overlay。",
      },
      eyebrow: "支持渠道",
      heading: "联系 Time Overlay",
      lead: "可通过下方公开邮箱提交生成器问题、文档纠错、隐私请求、无障碍问题或负责任的商务咨询。",
      updatedLabel: "联系信息核验",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "公开联系方式",
          paragraphs: [
            `邮箱：${email}`,
            `运营者：${operator}`,
            "报告生成器问题时，通常只需提供页面 URL、浏览器和系统版本、时长、分辨率、导出格式及错误信息。",
          ],
        },
        {
          heading: "建议包含",
          bullets: [
            "准确页面 URL、预期结果和实际结果。",
            "浏览器和操作系统版本。",
            "导出问题的时长、分辨率、帧率、格式和错误信息。",
            "指南纠错所对应的第一方来源和核验日期。",
            "无障碍问题涉及的输入方式、辅助技术和受阻任务。",
          ],
        },
        {
          heading: "请勿发送",
          paragraphs: [
            "请勿发送密码、验证码、支付资料、私钥、机密客户素材或完整项目包。尽量使用短小且不敏感的样例复现问题。多数导出故障不需要提供计时器下方的视频。",
          ],
        },
        {
          heading: "回复说明",
          paragraphs: [
            "消息按尽力原则处理，安全、隐私、导出中断和事实纠错会优先。免费服务目前不提供个人支持 SLA，也不保证固定回复时间。",
          ],
        },
      ],
    },
    terms: {
      metadata: {
        title: "使用条款",
        description: "阅读 Time Overlay 关于可接受使用、生成素材、第三方服务、免责声明和适用法律的条款。",
      },
      eyebrow: "服务条款",
      heading: "使用条款",
      lead: `本条款适用于由 ${operator} 运营的 timeoverlay.co、本地浏览器生成器、下载输出、模板、指南及相关公开页面。`,
      updatedLabel: "生效及最后更新",
      updatedAt: UPDATED_AT,
      sections: [
        {
          heading: "接受条款与服务范围",
          paragraphs: [
            "使用 Time Overlay 即表示你同意本条款和隐私政策。生成器用于预览和导出计时器图形，功能、格式、模板和可用性可能调整。输出依赖浏览器 API、设备资源、编码和第三方软件，预览成功不代表所有编辑器都能导入所有格式。",
          ],
        },
        {
          heading: "生成输出与许可使用",
          paragraphs: [
            "在遵守本条款的前提下，你可以把 Time Overlay 生成的计时器素材用于个人或商业视频、直播、演示、活动和客户项目。该许可只覆盖渲染输出，不转让 Time Overlay 软件、品牌、源代码、网站设计或文档的所有权。",
            "你需要确保与输出组合的其他素材具有合法权利，并自行核对平台、客户、播出方和剪辑工具要求。不得暗示 Time Overlay 为你的作品背书，也不得把 Time Overlay 品牌冒充为自己的产品。",
          ],
        },
        {
          heading: "可接受使用",
          bullets: [
            "不得用于违法、侵犯知识产权、隐私或合同权利的活动。",
            "不得破坏服务、绕过技术限制、传播恶意软件或干扰其他访客。",
            "未经许可不得大量复制或重新发布网站和指南以构成竞争服务。",
            "不得使用自动流量或误导性广告互动操纵分析和广告系统。",
          ],
        },
        {
          heading: "第三方服务与兼容性",
          paragraphs: [
            "指南可能链接 OBS、Adobe、Blackmagic Design、Apple、FFmpeg、Google 和分析服务。第三方自行控制其产品、政策和文档；链接或兼容说明不代表合作或担保。软件支持会变化，重要交付应在目标编辑器中验证，并保留原始 PNG 序列。",
          ],
        },
        {
          heading: "广告与未来付费功能",
          paragraphs: [
            "未来可能展示清晰标注的广告或提供可选付费功能。广告不能购买有利的兼容性结论；任何付费项目会在购买前说明价格、包含能力以及适用的退款或取消条件。",
          ],
        },
        {
          heading: "Time Overlay Pro 一次性买断",
          paragraphs: [
            "Time Overlay Pro 是 9 美元的一次性付款，不是订阅，不会自动续费。",
            "Pro 为终身使用：解锁不会过期，在 Time Overlay 持续运营期间，后续新增的 Pro 模板也无需额外付费。",
            "购买后在完成验证的浏览器中解锁 Pro：单次导出时长上限提升、60fps，以及 signature 模板包。解锁状态保存在该浏览器本地。",
            "可以在其他浏览器中凭付款时使用的邮箱找回 Pro，请保存好付款邮箱。",
            "如果 Pro 无法按说明使用，可在购买后 7 天内无理由全额退款，联系邮箱：" +
              email +
              "。2026 年 10 月 19 日之前的购买仍适用原来的 14 天退款期。",
          ],
        },
        {
          heading: "免责声明与责任限制",
          paragraphs: [
            `在法律允许的范围内，Time Overlay 按“现状”和“可用”提供。${operator} 不保证持续可用、完全无错、兼容所有浏览器或编辑器，也不保证适合某个具体制作交付。请始终在最终工作流中预览并保留备份。`,
            `在法律允许的最大范围内，${operator} 不对间接、附带、特殊、后果性或惩罚性损失，以及收入、数据、机会、制作时间或客户工作的损失负责。法律不得排除的权利不受影响。`,
          ],
        },
        {
          heading: "适用法律、更新与联系",
          paragraphs: [
            `本条款适用 ${jurisdiction} 的相关法律，但不排除用户所在地强制适用的消费者保护。条款重大更新会修改页面日期。如有问题，请联系 ${email}。`,
          ],
        },
      ],
    },
  };
}

export function isInfoPageLocale(locale: EnabledLocale): locale is InfoPageLocale {
  return locale === "en" || locale === "zh-hans";
}

export function getInfoPageContent(
  locale: InfoPageLocale,
  page: InfoPageKey,
): InfoPageContent {
  return locale === "zh-hans" ? buildChinesePages()[page] : buildEnglishPages()[page];
}
