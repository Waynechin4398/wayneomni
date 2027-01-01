// Content, single 24-hour switch, and pricing math for /marketing-team/ (EN) and /marketing-team/zh/ (ZH).
// Every fee, threshold, percentage, cap, setup fee, platform and included service comes
// directly from src/data/pricing.json so prices are never typed by hand.
import pricing from "./pricing.json";
import site from "./site.json";

export type Lang = "en" | "zh";

// One switch for all "24 hours" / "24 小时" wording and dial markers across both languages.
// Set false (or build with MARKETING_TEAM_24H=false) to switch title, description, headline,
// hero picture, timeline and FAQ together to "every day" / "每天". Preview defaults to true.
export const SHOW_24H = import.meta.env.MARKETING_TEAM_24H !== "false";

const {
  minimumFee,
  percentFrom,
  percent,
  maximumFee,
  annualSaving,
  customAbove,
  setupFeePerPlatform,
  platforms,
  services,
} = pricing;

export const rm = (amount: number) => `RM${amount.toLocaleString("en-US")}`;
export const serviceFee = (spend: number) =>
  spend < percentFrom ? minimumFee : Math.min((spend * percent) / 100, maximumFee);
export const lessSaving = (amount: number) => (amount * (100 - annualSaving)) / 100;
export const annualFee = (spend: number) => lessSaving(serviceFee(spend));
export const yearTotal = (spend: number) => annualFee(spend) * 12;
export const yearSaving = (spend: number) => (serviceFee(spend) - annualFee(spend)) * 12;

export const pricingModel = {
  minimumFee,
  percentFrom,
  percent,
  maximumFee,
  annualSaving,
  customAbove,
  setupFeePerPlatform,
  platforms,
  services,
  annualPercent: lessSaving(percent),
  annualMinimum: lessSaving(minimumFee),
  annualMinimumYear: lessSaving(minimumFee) * 12,
  annualMinimumSaving: (minimumFee - lessSaving(minimumFee)) * 12,
  annualMaximum: lessSaving(maximumFee),
  maxYearSaving: yearSaving(customAbove),
  picker: pricing.picker.amounts.map((spend) => ({
    spend,
    label: `${rm(spend)}${serviceFee(spend) === maximumFee ? "+" : ""}`,
    isStart: spend === pricing.picker.start,
    monthly: serviceFee(spend),
    annual: annualFee(spend),
    year: yearTotal(spend),
    saving: yearSaving(spend),
  })),
};
const pm = pricingModel;

// Chinese equivalents aligned 1-to-1 with src/data/pricing.json -> services.
const ZH_SERVICES_MAP: Record<string, string> = {
  "Ad account and conversion tracking audit": "检查广告账户与转化追踪设定",
  "Campaign setup and structure": "搭建广告系列与投放架构",
  "Ad copy and a creative testing plan": "撰写广告文案与素材测试计划",
  "Ad images": "制作广告图片",
  "Ad video editing": "剪辑广告视频",
  "Daily account checks by my AI agents": "AI 系统每天检查广告账户",
  "Every change reviewed and approved by me": "每一项改动由我审核批准",
  "Budget moved towards the ads that bring real enquiries": "把预算调向真正带来询问的广告",
  "Landing page recommendations": "提供 landing page 优化建议",
  "Weekly optimisation notes and a monthly report": "每周优化记录与月度报告",
};

export const zhServices = services.map((item) => ZH_SERVICES_MAP[item] ?? item);

const waBase = site.whatsappUrl.split("?")[0];
export const WA_REF = {
  en: "[ref: marketing-team-en]",
  zh: "[ref: marketing-team-zh]",
} as const;

export const WA_HREF = {
  en: `${waBase}?text=${encodeURIComponent(`Hi Wayne, I saw your marketing team page and want to ask about running my ads. ${WA_REF.en}`)}`,
  zh: `${waBase}?text=${encodeURIComponent(`你好 Wayne，我看了你的 AI 营销团队页面，想了解广告代投。${WA_REF.zh}`)}`,
} as const;

// All 24-hour vs daily copy lives here in one place, switched together by SHOW_24H.
const CADENCE = {
  en: SHOW_24H
    ? {
        metaTitle: "AI Marketing Team Working 24 Hours, Run by Wayne",
        metaDescription: `A marketing team working 24 hours (AI system plus Wayne’s personal approval) for one transparent service fee from ${rm(minimumFee)}/month (ad spend separate). Meta, Google, TikTok, LinkedIn and ChatGPT Ads.`,
        imageAlt: "Wayne Omni: 24-hour AI marketing team for paid ads with transparent fees",
        dialLabel: "Illustration of the Wayne Omni eye dial showing AI checks, drafts and Wayne’s approval points across the day",
        dialCaption: "AI system runs 24 hours. Wayne approves every change.",
        cycleHeading: "A day’s work, hour by hour.",
        cycleBadge: "Illustration: sample daily workflow",
        slotTimes: ["01:00", "05:30", "09:00", "14:00", "17:30"],
        faqQ: "Who works 24 hours?",
        faqA: "My AI system runs 24 hours, checking your ad accounts every day, organising the numbers and preparing ad updates. I review live changes and reply to your messages myself.",
      }
    : {
        metaTitle: "AI Marketing Team Checking Your Ads Every Day, Run by Wayne",
        metaDescription: `An AI marketing team checking your ads every day plus Wayne’s personal approval, for one transparent service fee from ${rm(minimumFee)}/month (ad spend separate). Meta, Google, TikTok, LinkedIn and ChatGPT Ads.`,
        imageAlt: "Wayne Omni: AI marketing team checking your ads every day with transparent fees",
        dialLabel: "Illustration of the Wayne Omni daily eye loop showing AI account checks, drafts and Wayne’s approval points",
        dialCaption: "AI system checks accounts every day. Wayne approves every change.",
        cycleHeading: "How each day’s work runs.",
        cycleBadge: "Illustration: sample daily workflow",
        slotTimes: ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
        faqQ: "Who is the marketing team?",
        faqA: "My AI system checks your ad accounts every day, organises the numbers and prepares ad updates. I review live changes and reply to your messages myself.",
      },
  zh: SHOW_24H
    ? {
        metaTitle: "用一个员工的价格，请 24 小时 AI 营销团队",
        metaDescription: `AI 营销系统每天检查账户、整理数据并草拟优化方案，Wayne 亲自审核上线。服务费每月 ${rm(minimumFee)} 起（广告费另计），涵盖 Meta、Google、TikTok、LinkedIn 与 ChatGPT 广告。`,
        imageAlt: "Wayne Omni：24 小时运作的 AI 营销团队，收费透明，无隐藏费用",
        dialLabel: "Wayne Omni 24 小时之眼运作表盘示意：AI 团队查账整理，Wayne 审核批准并上线",
        dialCaption: "AI 团队 24 小时运作，每一项改动由 Wayne 审核上线。",
        cycleHeading: "一天的工作，分工清清楚楚。",
        cycleBadge: "示意画面：日常运作流程",
        slotTimes: ["01:00", "05:30", "09:00", "14:00", "17:30"],
        faqQ: "24 小时团队是指真人在凌晨 3 点也会回复吗？",
        faqA: "不是。24 小时运作的是我开发的 AI 系统，每天检查广告账户、整理数据并草拟优化方案。审核上线和回复你的讯息，都由我本人亲自处理。",
      }
    : {
        metaTitle: "用一个员工的价格，请每天运作的 AI 营销团队",
        metaDescription: `AI 营销系统每天检查账户、整理数据并草拟优化方案，Wayne 亲自审核上线。服务费每月 ${rm(minimumFee)} 起（广告费另计），涵盖 Meta、Google、TikTok、LinkedIn 与 ChatGPT 广告。`,
        imageAlt: "Wayne Omni：每天运作的 AI 营销团队，收费透明，无隐藏费用",
        dialLabel: "Wayne Omni 每日运作之眼示意：AI 团队每天查账整理，Wayne 审核批准并上线",
        dialCaption: "AI 团队每天检查账户，每一项改动由 Wayne 审核上线。",
        cycleHeading: "每天的工作，分工清清楚楚。",
        cycleBadge: "示意画面：日常运作流程",
        slotTimes: ["第 1 步", "第 2 步", "第 3 步", "第 4 步", "第 5 步"],
        faqQ: "营销团队是指真人凌晨 3 点也会回复吗？",
        faqA: "不是。我开发的 AI 系统每天检查广告账户、整理数据并草拟优化方案。审核上线和回复你的讯息，都由我本人亲自处理。",
      },
};

export interface CycleSlot {
  time: string;
  actor: "ai" | "wayne";
  actorLabel: string;
  title: string;
  detail: string;
}

export interface PageCopy {
  lang: Lang;
  htmlLang: string;
  ogLocale: string;
  path: string;
  altPath: string;
  altLang: string;
  altLabel: string;
  formKey: "marketing-team-en" | "marketing-team-zh";
  gaPrefix: string;
  meta: {
    title: string;
    description: string;
    imageAlt: string;
  };
  skipLink: string;
  hero: {
    eyebrow: string;
    lead: string;
    ctaForm: string;
    ctaWhatsapp: string;
    priceStrip: Array<{ label: string; value: string; note: string }>;
    dialLabel: string;
    dialTop: string;
    dialRight: string;
    dialBottom: string;
    dialLeft: string;
    dialCaption: string;
  };
  cycle: {
    eyebrow: string;
    headingParts: string[];
    intro: string;
    badge: string;
    legendAi: string;
    legendWayne: string;
    slots: CycleSlot[];
  };
  compare: {
    eyebrow: string;
    headingParts: string[];
    leftTitle: string;
    leftPoints: string[];
    rightTitle: string;
    rightTag: string;
    rightPoints: string[];
    note: string;
  };
  pricing: {
    eyebrow: string;
    headingParts: string[];
    intro: string;
    tiers: Array<{
      kicker: string;
      title: string;
      main: string;
      unit: string;
      annualLine: string;
      note: string;
      featured?: boolean;
      word?: boolean;
    }>;
    pickerLegend: string;
    pickerMonthlyLabel: string;
    pickerAnnualLabel: string;
    pickerSavingLabel: string;
    perMonth: string;
    perYear: string;
    upfrontPrefix: string;
    includedTitle: string;
    includedItems: string[];
    separateTitle: string;
    separateItems: Array<{ title: string; detail: string }>;
    platformsTitle: string;
    platformsEligibility: string;
    platformsNote: string;
  };
  founder: {
    eyebrow: string;
    headingParts: string[];
    portraitAlt: string;
    paragraphs: string[];
  };
  enquire: {
    eyebrow: string;
    headingParts: string[];
    bullets: string[];
    whatsappCta: string;
    formTitle: string;
    formNote: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    businessLabel: string;
    businessPlaceholder: string;
    budgetLabel: string;
    budgetOptional: string;
    budgetPlaceholder: string;
    trapLabel: string;
    consentText: string;
    pdpaLinkText: string;
    pdpaHref: string;
    submitLabel: string;
    sendingLabel: string;
    doneTitle: string;
    doneBody: string;
    doneWhatsapp: string;
    failWhatsapp: string;
    errors: {
      name: string;
      phone: string;
      business: string;
      consent: string;
      generic: string;
    };
  };
  faq: {
    eyebrow: string;
    headingParts: string[];
    items: Array<{ question: string; answer: string }>;
  };
  footer: {
    privacyLabel: string;
    pdpaLabel: string;
    pdpaHref: string;
  };
  sticky: {
    formLabel: string;
    whatsappLabel: string;
  };
}

export const COPY: Record<Lang, PageCopy> = {
  en: {
    lang: "en",
    htmlLang: "en",
    ogLocale: "en_US",
    path: "/marketing-team/",
    altPath: "/marketing-team/zh/",
    altLang: "zh-Hans",
    altLabel: "中文",
    formKey: "marketing-team-en",
    gaPrefix: "marketing_team_en",
    meta: {
      title: CADENCE.en.metaTitle,
      description: CADENCE.en.metaDescription,
      imageAlt: CADENCE.en.imageAlt,
    },
    skipLink: "Skip to content",
    hero: {
      eyebrow: "AI marketing system + Wayne",
      lead: "My AI system checks your ad accounts every day, organises the numbers and drafts updates. I approve every live change and reply to you myself during working hours.",
      ctaForm: "Get a quick quote",
      ctaWhatsapp: "WhatsApp Wayne",
      priceStrip: [
        {
          label: "Service fee",
          value: `From ${rm(minimumFee)}/mo`,
          note: `${percent}% from ${rm(percentFrom)} spend, capped at ${rm(maximumFee)}/mo`,
        },
        {
          label: "Ad spend",
          value: "Separate",
          note: "You pay the platform, or I pay it and show you its invoices",
        },
        {
          label: "All 5 platforms",
          value: "One fee",
          note: "Meta, Google, TikTok, LinkedIn and ChatGPT Ads",
        },
      ],
      dialLabel: CADENCE.en.dialLabel,
      dialTop: "AI checks & sorts",
      dialRight: "Wayne approves",
      dialBottom: "AI drafts updates",
      dialLeft: "Wayne launches",
      dialCaption: CADENCE.en.dialCaption,
    },
    cycle: {
      eyebrow: "Inside the system",
      headingParts: SHOW_24H ? ["A day’s work,", "hour by hour."] : ["How each day’s", "work runs."],
      intro: "Here is how the AI team and I split the daily work.",
      badge: CADENCE.en.cycleBadge,
      legendAi: "AI system",
      legendWayne: "Wayne approves",
      slots: [
        {
          time: CADENCE.en.slotTimes[0],
          actor: "ai",
          actorLabel: "AI system",
          title: "Check ad accounts",
          detail: "Pulls spend, clicks and enquiries across active campaigns and flags unusual shifts.",
        },
        {
          time: CADENCE.en.slotTimes[1],
          actor: "ai",
          actorLabel: "AI system",
          title: "Organise the numbers",
          detail: "Groups performance by campaign and ad set into one clear morning summary.",
        },
        {
          time: CADENCE.en.slotTimes[2],
          actor: "wayne",
          actorLabel: "Wayne approves",
          title: "Morning review",
          detail: "I check the summary, decide what stays or stops, and approve live changes.",
        },
        {
          time: CADENCE.en.slotTimes[3],
          actor: "ai",
          actorLabel: "AI system",
          title: "Draft copy & proposals",
          detail: "Writes fresh ad copy angles, creative tests and budget move ideas.",
        },
        {
          time: CADENCE.en.slotTimes[4],
          actor: "wayne",
          actorLabel: "Wayne approves",
          title: "Sign-off & launch",
          detail: "I edit and approve winning updates to go live, and answer your messages.",
        },
      ],
    },
    compare: {
      eyebrow: "Why a system beats one hire",
      headingParts: ["One salary budget.", "Built like a full team."],
      leftTitle: "Hiring one in-house marketer",
      leftPoints: [
        "One person splits time across setup, copy, images, video edits and spreadsheets",
        "Work pauses during leave, busy weeks or staff turnover",
        "Fixed monthly salary plus hiring time and training",
      ],
      rightTitle: "Wayne Omni (AI system + Wayne)",
      rightTag: `${rm(minimumFee)} to ${rm(maximumFee)}/mo`,
      rightPoints: [
        "AI checks accounts every day, organises numbers and drafts ad updates",
        "Guided by 6 years of paid-ads experience, not trial and error",
        "One transparent service fee includes ad images and ad video editing",
      ],
      note: "Comparison refers to the monthly service fee only. Ad spend is separate.",
    },
    pricing: {
      eyebrow: "Transparent fees",
      headingParts: ["Every cost on the table.", "Nothing hidden."],
      intro: `One service fee covers your total monthly ad spend. Pay yearly upfront to save ${annualSaving}% on the service fee.`,
      tiers: [
        {
          kicker: "Monthly ad spend",
          title: `Below ${rm(percentFrom)}`,
          main: rm(minimumFee),
          unit: "/month",
          annualLine: `Or ${rm(pm.annualMinimum)}/month paid yearly (${rm(pm.annualMinimumYear)} upfront, save ${rm(pm.annualMinimumSaving)})`,
          note: "Flat monthly service fee across your active campaigns.",
        },
        {
          kicker: "Monthly ad spend",
          title: `${rm(percentFrom)} to ${rm(customAbove)}`,
          main: `${pm.percent}%`,
          unit: "of ad spend",
          annualLine: `Or ${pm.annualPercent}% paid yearly (capped at ${rm(pm.annualMaximum)}/mo, save up to ${rm(pm.maxYearSaving)}/yr)`,
          note: `Monthly cap is ${rm(maximumFee)}/month on your combined ad spend.`,
          featured: true,
        },
        {
          kicker: "Monthly ad spend",
          title: `Above ${rm(customAbove)}`,
          main: "Customised",
          unit: "plan",
          annualLine: `Tailored to your platforms and targets (${annualSaving}% annual saving does not apply)`,
          note: "Tell me your ad spend and goals for a clear written quote.",
          word: true,
        },
      ],
      pickerLegend: "Estimate your fee by monthly ad spend",
      pickerMonthlyLabel: "Monthly plan",
      pickerAnnualLabel: "Annual plan",
      pickerSavingLabel: `Yearly saving (${annualSaving}% off)`,
      perMonth: "/mo",
      perYear: "/year",
      upfrontPrefix: "upfront",
      includedTitle: "Included in the service fee",
      includedItems: services,
      separateTitle: "Charged separately",
      separateItems: [
        {
          title: "Ad spend",
          detail: "You pay the platform directly, or I pay it, show you its invoices and invoice you that month’s budget.",
        },
        {
          title: `Account setup (${rm(setupFeePerPlatform)} per platform, one-time)`,
          detail: "Paid once per platform on top of the service fee. Meta (Facebook and Instagram) counts as one.",
        },
        {
          title: "Video recording",
          detail: "Ad video editing is included. Filming new footage is quoted separately.",
        },
        {
          title: "Landing pages & websites",
          detail: "Landing page recommendations are included. Building new pages is quoted separately.",
        },
      ],
      platformsTitle: "All 5 platforms under one service fee",
      platformsEligibility: "Not every industry can run ChatGPT Ads, and I check this before you pay. Your ChatGPT Ads account has to be in your company’s name, and I’ll help you open it.",
      platformsNote: "Split your budget across any mix of these platforms. Ads in ChatGPT are labelled as ads and never buy or change ChatGPT’s answers.",
    },
    founder: {
      eyebrow: "Who runs your ads",
      headingParts: ["Built by Wayne.", "Run personally."],
      portraitAlt: "Wayne, founder of Wayne Omni",
      paragraphs: [
        "I have 6 years of hands-on experience running paid ad campaigns. I built this AI marketing system so business owners get daily account checks, organised data and fresh ad tests without managing an in-house hire.",
        "When you enquire here or message me on WhatsApp, you speak directly to me. There is no account manager sitting between us.",
      ],
    },
    enquire: {
      eyebrow: "Get started",
      headingParts: ["Tell me what you sell.", "I’ll reply personally."],
      bullets: [
        "I read your enquiry myself and reply on WhatsApp",
        "We pick the right ad platforms for your product and budget",
        "You get a clear fee breakdown before deciding anything",
      ],
      whatsappCta: "Or message me on WhatsApp",
      formTitle: "Send a short enquiry",
      formNote: "Under a minute. No email required.",
      nameLabel: "Your name",
      namePlaceholder: "e.g. Daniel Tan",
      phoneLabel: "WhatsApp number",
      phonePlaceholder: "+60 12-345 6789",
      businessLabel: "What does your business sell?",
      businessPlaceholder: "e.g. B2B packaging, home renovation, online courses",
      budgetLabel: "Rough monthly ad budget",
      budgetOptional: "optional",
      budgetPlaceholder: "e.g. RM3,000 or not sure yet",
      trapLabel: "Leave this field empty",
      consentText: "I agree that Wayne Omni may use these details to contact me.",
      pdpaLinkText: "PDPA notice",
      pdpaHref: "/pdpa/",
      submitLabel: "Send enquiry",
      sendingLabel: "Sending...",
      doneTitle: "Got it. Thank you.",
      doneBody: "I received your enquiry and will message you on WhatsApp personally.",
      doneWhatsapp: "Or message Wayne on WhatsApp now",
      failWhatsapp: "Or message Wayne on WhatsApp",
      errors: {
        name: "Please enter your name.",
        phone: "Please enter a valid WhatsApp number, such as +60 12-345 6789.",
        business: "Please tell me what your business sells.",
        consent: "Please tick the box so I can contact you.",
        generic: "Could not send your enquiry right now. Please try again or WhatsApp me.",
      },
    },
    faq: {
      eyebrow: "Common questions",
      headingParts: ["Straight answers", "before you enquire."],
      items: [
        {
          question: CADENCE.en.faqQ,
          answer: CADENCE.en.faqA,
        },
        {
          question: "Do I pay ad spend to you or to the platform?",
          answer: "If you have your own ad account, the platform bills you directly. If not, I pay the platform, show you its invoices and invoice you for that month’s ad budget.",
        },
        {
          question: "Can ChatGPT Ads buy a recommendation in ChatGPT’s answer?",
          answer: "No. Ads in ChatGPT are clearly labelled as ads and do not change or influence ChatGPT’s answers.",
        },
        {
          question: "How does the 20% annual saving work if my budget changes?",
          answer: `Paying the service fee upfront for the year saves ${annualSaving}% (for ad spend up to ${rm(customAbove)}/month; not on ad spend, setup fees or customised plans). If you raise your monthly ad budget later, I invoice the service fee difference with the same ${annualSaving}% saving.`,
        },
        {
          question: "What if I don’t have videos or a landing page yet?",
          answer: "Ad images, ad video editing and landing page recommendations are included. Video recording and building a landing page or website are quoted separately upfront.",
        },
        {
          question: "Do you offer AI customer service?",
          answer: "Yes. The AI customer service can fully match your tone, knows your business and products, and replies to your customers 24 hours a day. This is a separate service, not included in the ad service fee.",
        },
        {
          question: "Do you offer SEO, AEO or GEO services?",
          answer: "Yes. SEO, AEO and GEO are a separate service, not included in the ad service fee.",
        },
      ],
    },
    footer: {
      privacyLabel: "Privacy Policy",
      pdpaLabel: "PDPA Notice",
      pdpaHref: "/pdpa/",
    },
    sticky: {
      formLabel: "Get a quote",
      whatsappLabel: "WhatsApp",
    },
  },

  zh: {
    lang: "zh",
    htmlLang: "zh-Hans",
    ogLocale: "zh_CN",
    path: "/marketing-team/zh/",
    altPath: "/marketing-team/",
    altLang: "en",
    altLabel: "English",
    formKey: "marketing-team-zh",
    gaPrefix: "marketing_team_zh",
    meta: {
      title: CADENCE.zh.metaTitle,
      description: CADENCE.zh.metaDescription,
      imageAlt: CADENCE.zh.imageAlt,
    },
    skipLink: "跳到主要内容",
    hero: {
      eyebrow: "AI 营销系统 + Wayne 亲自把关",
      lead: "我开发的 AI 系统每天检查广告账户、整理数据并草拟调整方案；每一项改动上线前都由我审核批准，工作时间亲自回复你。",
      ctaForm: "留下资料，了解方案",
      ctaWhatsapp: "WhatsApp 问 Wayne",
      priceStrip: [
        {
          label: "每月服务费",
          value: `${rm(minimumFee)} 起`,
          note: `广告费 ${rm(percentFrom)} 起收 ${percent}%，封顶 ${rm(maximumFee)}/月`,
        },
        {
          label: "广告费",
          value: "另计",
          note: "平台直接扣款，或由我代付并附上平台发票",
        },
        {
          label: "五大广告平台",
          value: "一份服务费",
          note: "Meta、Google、TikTok、LinkedIn、ChatGPT 广告",
        },
      ],
      dialLabel: CADENCE.zh.dialLabel,
      dialTop: "AI 查账整理",
      dialRight: "Wayne 批准",
      dialBottom: "AI 拟方案",
      dialLeft: "Wayne 上线",
      dialCaption: CADENCE.zh.dialCaption,
    },
    cycle: {
      eyebrow: "系统怎么运作",
      headingParts: SHOW_24H ? ["一天的工作，", "分工清清楚楚。"] : ["每天的工作，", "分工清清楚楚。"],
      intro: "以下是 AI 团队和我每天的配合流程。",
      badge: CADENCE.zh.cycleBadge,
      legendAi: "AI 团队",
      legendWayne: "Wayne 批准",
      slots: [
        {
          time: CADENCE.zh.slotTimes[0],
          actor: "ai",
          actorLabel: "AI 团队",
          title: "检查广告账户",
          detail: "拉取投放中的花费、点击与询问记录，标出异常波动。",
        },
        {
          time: CADENCE.zh.slotTimes[1],
          actor: "ai",
          actorLabel: "AI 团队",
          title: "整理数据重点",
          detail: "按广告系列和广告组归类，排好一份易懂的早间摘要。",
        },
        {
          time: CADENCE.zh.slotTimes[2],
          actor: "wayne",
          actorLabel: "Wayne 批准",
          title: "早间审核",
          detail: "我核对数据，决定保留或暂停哪些广告，并批准上线改动。",
        },
        {
          time: CADENCE.zh.slotTimes[3],
          actor: "ai",
          actorLabel: "AI 团队",
          title: "草拟文案与建议",
          detail: "根据真实询问表现，写出新文案角度、素材测试和预算建议。",
        },
        {
          time: CADENCE.zh.slotTimes[4],
          actor: "wayne",
          actorLabel: "Wayne 批准",
          title: "签核上线与回复",
          detail: "我修改并批准新广告上线，同时亲自回复你的 WhatsApp。",
        },
      ],
    },
    compare: {
      eyebrow: "同样一笔预算",
      headingParts: ["请一名员工，", "还是启用整套团队？"],
      leftTitle: "自己请一名全职营销员工",
      leftPoints: [
        "一个人同时应付投放、写文案、做图、剪片和整理报表",
        "请假、忙碌或离职时，广告优化就会停下来",
        "固定月薪之外，还有招聘和培训的时间成本",
      ],
      rightTitle: "Wayne Omni（AI 团队 + Wayne）",
      rightTag: `${rm(minimumFee)} 至 ${rm(maximumFee)}/月`,
      rightPoints: [
        "AI 团队每天检查账户、整理数据并草拟优化方案",
        "背后是 6 年广告投放经验，少走试错弯路",
        "一份透明服务费已包含广告图片制作与视频剪辑",
      ],
      note: "这里只比较每月服务费，广告费另计。",
    },
    pricing: {
      eyebrow: "收费透明",
      headingParts: ["所有费用写清楚，", "没有隐藏收费。"],
      intro: `你在各个平台的每月广告费合起来算一份服务费。全年一次付清服务费，直接省 ${annualSaving}%。`,
      tiers: [
        {
          kicker: "每月广告费",
          title: `低于 ${rm(percentFrom)}`,
          main: rm(minimumFee),
          unit: "/月",
          annualLine: `按年付折合 ${rm(pm.annualMinimum)}/月（一次付 ${rm(pm.annualMinimumYear)}，省 ${rm(pm.annualMinimumSaving)}）`,
          note: "所有投放中的广告合收这份固定服务费。",
        },
        {
          kicker: "每月广告费",
          title: `${rm(percentFrom)} 至 ${rm(customAbove)}`,
          main: `${pm.percent}%`,
          unit: "广告费比例",
          annualLine: `按年付 ${pm.annualPercent}%（封顶 ${rm(pm.annualMaximum)}/月，最高省 ${rm(pm.maxYearSaving)}/年）`,
          note: `月付上限为 ${rm(maximumFee)}/月，按所有平台总广告费计算。`,
          featured: true,
        },
        {
          kicker: "每月广告费",
          title: `超过 ${rm(customAbove)}`,
          main: "定制方案",
          unit: "",
          annualLine: `按你的平台与目标单独报价（不适用年付省 ${annualSaving}%）`,
          note: "告诉我你的预算和目标，我会给你清楚的书面报价。",
          word: true,
        },
      ],
      pickerLegend: "选一个每月广告费，直接看服务费",
      pickerMonthlyLabel: "按月付",
      pickerAnnualLabel: "按年付折合每月",
      pickerSavingLabel: `年付省 ${annualSaving}%`,
      perMonth: "/月",
      perYear: "/年",
      upfrontPrefix: "全年一次付清",
      includedTitle: "服务费包含的工作",
      includedItems: zhServices,
      separateTitle: "另外计费的项目",
      separateItems: [
        {
          title: "广告费本身",
          detail: "你直接付给平台；如果没有账户，我代付并附上平台发票，再向你开当月预算账单。",
        },
        {
          title: `一次性开户设置费（每个平台 ${rm(setupFeePerPlatform)}）`,
          detail: "每个平台只收一次。Meta 广告（Facebook 与 Instagram）算同一个平台。",
        },
        {
          title: "视频拍摄",
          detail: "服务费包含广告视频剪辑；需要拍摄新素材时另外报价。",
        },
        {
          title: "Landing page 与网站制作",
          detail: "服务费包含 landing page 优化建议；制作新页面或网站时另外报价。",
        },
      ],
      platformsTitle: "五大广告平台，合算一份服务费",
      platformsEligibility: "不是每个行业都能投放 ChatGPT 广告，付款前我会先帮你确认。ChatGPT 广告账户要用你的公司名开，我会帮你开。",
      platformsNote: "可单投或跨平台分配预算。ChatGPT 里的广告会明确标示为广告，付费不会买到或改变 ChatGPT 的回答。",
    },
    founder: {
      eyebrow: "谁来负责你的广告",
      headingParts: ["Wayne 亲自开发，", "亲自对接。"],
      portraitAlt: "Wayne，Wayne Omni 创办人",
      paragraphs: [
        "我有 6 年一线广告投放经验。我开发这套 AI 营销系统，是希望老板不用自己盯全职员工，也能每天拿到清楚的账户检查、数据整理和广告测试方案。",
        "你在这里留资料或发 WhatsApp，直接对接的就是我本人，中间没有传话的客户经理。",
      ],
    },
    enquire: {
      eyebrow: "开始聊聊",
      headingParts: ["告诉我你卖什么，", "我亲自回复你。"],
      bullets: [
        "每份资料我都亲自看，直接用 WhatsApp 联络你",
        "一起看你的产品和预算适合投哪些广告平台",
        "决定前先把服务费和设置费算清楚给你看",
      ],
      whatsappCta: "或直接 WhatsApp 问 Wayne",
      formTitle: "留个资料，我找你",
      formNote: "不到一分钟，不用填电邮。",
      nameLabel: "怎么称呼你？",
      namePlaceholder: "例如：陈先生 / Lisa",
      phoneLabel: "WhatsApp 号码",
      phonePlaceholder: "012-345 6789",
      businessLabel: "你的生意卖什么？",
      businessPlaceholder: "例如：定制衣柜、B2B 包装、线上课程",
      budgetLabel: "每月大概广告预算",
      budgetOptional: "选填",
      budgetPlaceholder: "例如：RM3,000，或还不确定",
      trapLabel: "这一格请留空",
      consentText: "我同意 Wayne Omni 使用这些资料联络我。",
      pdpaLinkText: "PDPA 说明",
      pdpaHref: "/pdpa/zh/",
      submitLabel: "提交资料",
      sendingLabel: "正在提交...",
      doneTitle: "收到了，谢谢你。",
      doneBody: "我已经收到你的资料，会亲自用 WhatsApp 联络你。",
      doneWhatsapp: "或现在直接 WhatsApp 我",
      failWhatsapp: "或直接 WhatsApp 我",
      errors: {
        name: "请填写怎么称呼你。",
        phone: "请填写正确的 WhatsApp 号码，例如 012-345 6789。",
        business: "请填写你的生意卖什么。",
        consent: "请先打勾，我才可以联络你。",
        generic: "暂时没有送出去，请再试一次，或直接 WhatsApp 我。",
      },
    },
    faq: {
      eyebrow: "常见问题",
      headingParts: ["询问之前，", "先把话说清楚。"],
      items: [
        {
          question: CADENCE.zh.faqQ,
          answer: CADENCE.zh.faqA,
        },
        {
          question: "广告费是付给你，还是直接付给平台？",
          answer: "如果你有自己的广告账户，平台直接向你扣款。如果没有，我先代付给平台，给你看平台的官方发票，再向你开当月广告预算账单。",
        },
        {
          question: "在 ChatGPT 打广告，可以让 AI 在回答里推荐我吗？",
          answer: "不能。ChatGPT 里的广告会明确标示为广告，付费不会改变也不会影响 ChatGPT 的回答内容。",
        },
        {
          question: "年付省 20% 怎么算？如果中途加广告预算怎么办？",
          answer: `一次付清全年服务费可省 ${annualSaving}%（适用每月广告费不超过 ${rm(customAbove)} 的档位；不适用在广告费、开户设置费及定制方案）。中途提高预算时，我按新预算计算服务费差额，同样享有 ${annualSaving}% 优惠。`,
        },
        {
          question: "如果我还没有拍视频，也没有 landing page 怎么办？",
          answer: "服务费已包含广告图片制作、广告视频剪辑和 landing page 优化建议。如果需要拍摄新视频或制作新的 landing page 与网站，我会提前另外报价。",
        },
        {
          question: "你们有 AI 客服服务吗？",
          answer: "有。AI 客服可以完全模仿你的语气，了解你的生意和产品，24 小时帮你回复客户。这是另外一项服务，不包括在广告服务费里。",
        },
        {
          question: "你们有 SEO、AEO、GEO 服务吗？",
          answer: "有。SEO、AEO 和 GEO 是另外一项服务，不包括在广告服务费里。",
        },
      ],
    },
    footer: {
      privacyLabel: "隐私政策",
      pdpaLabel: "PDPA 说明",
      pdpaHref: "/pdpa/zh/",
    },
    sticky: {
      formLabel: "留下资料",
      whatsappLabel: "WhatsApp",
    },
  },
};
