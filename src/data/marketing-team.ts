// Content and pricing math for /marketing-team/ (EN) and /marketing-team/zh/ (ZH).
// Every fee, threshold, percentage, cap, setup fee, platform and included service comes
// directly from src/data/pricing.json so prices are never typed by hand.
import pricing from "./pricing.json";
import site from "./site.json";

export type Lang = "en" | "zh";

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
  raisedBudget: {
    from: pricing.raisedBudgetExample.from,
    to: pricing.raisedBudgetExample.to,
    monthlyDiff: serviceFee(pricing.raisedBudgetExample.to) - serviceFee(pricing.raisedBudgetExample.from),
    annualDiff: lessSaving(serviceFee(pricing.raisedBudgetExample.to) - serviceFee(pricing.raisedBudgetExample.from)),
  },
};

// Chinese equivalents aligned 1-to-1 with src/data/pricing.json -> services.
const ZH_SERVICES_MAP: Record<string, string> = {
  "Ad account and conversion tracking audit": "检查广告账户与转化追踪设定",
  "Campaign setup and structure": "搭建广告系列与投放架构",
  "Ad copy and a creative testing plan": "撰写广告文案与素材测试计划",
  "Ad images": "制作广告图片",
  "Ad video editing": "剪辑广告视频",
  "Daily account checks by my AI agents": "AI 代理每天检查广告账户",
  "Every change reviewed and approved by me": "每一项改动由我亲自审核批准",
  "Budget moved towards the ads that bring real enquiries": "把预算调向真正带来询问的广告",
  "Landing page recommendations": "提供着陆页优化建议",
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

export const DOSM_SOURCE = {
  url: "https://open.dosm.gov.my/dashboard/formal-sector-wages",
  amount: "RM3,000",
  periodEn: "June 2026",
  updatedEn: "27 October 2026",
  periodZh: "2026 年 6 月",
  updatedZh: "2026 年 10 月 27 日",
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
    h1Start: string;
    h1Highlight: string;
    h1End: string;
    lead: string;
    ctaForm: string;
    ctaWhatsapp: string;
    priceStrip: Array<{ label: string; value: string; note: string }>;
    cardLabel: string;
    aiLayerTitle: string;
    aiLayerTag: string;
    aiLayerTasks: string[];
    humanLayerTitle: string;
    humanLayerTag: string;
    humanLayerTasks: string[];
    platformsLabel: string;
    honestyNote: string;
  };
  cycle: {
    eyebrow: string;
    heading: string;
    intro: string;
    badge: string;
    barStart: string;
    barMid: string;
    barEnd: string;
    legendAi: string;
    legendWayne: string;
    slots: CycleSlot[];
    caption: string;
  };
  compare: {
    eyebrow: string;
    heading: string;
    intro: string;
    leftTitle: string;
    leftPoints: string[];
    rightTitle: string;
    rightTag: string;
    rightPoints: string[];
    salaryPrefix: string;
    salaryLinkText: string;
    salarySuffix: string;
  };
  pricing: {
    eyebrow: string;
    heading: string;
    intro: string;
    toggleLegend: string;
    monthlyLabel: string;
    annualLabel: string;
    saveBadge: string;
    tierBelowLabel: string;
    tierBelowTitle: string;
    tierPercentLabel: string;
    tierPercentTitle: string;
    tierCustomLabel: string;
    tierCustomTitle: string;
    tierCustomWord: string;
    tierCustomCopy: string;
    tierCustomNote: string;
    perMonth: string;
    ofAdSpend: string;
    paidMonthly: string;
    upfrontSuffix: string;
    savePrefix: string;
    saveUpToPrefix: string;
    perYear: string;
    maxMonthlyPrefix: string;
    maxAnnualPrefix: string;
    pickerLegend: string;
    pickerMonthlyLabel: string;
    pickerAnnualLabel: string;
    includedTitle: string;
    includedItems: string[];
    separateTitle: string;
    separateIntro: string;
    separateItems: Array<{ title: string; detail: string }>;
    platformsTitle: string;
    platformsNote: string;
    ctaForm: string;
  };
  founder: {
    eyebrow: string;
    heading: string;
    portraitAlt: string;
    paragraphs: string[];
    pillars: Array<{ figure: string; text: string }>;
  };
  enquire: {
    eyebrow: string;
    heading: string;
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
    heading: string;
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
      title: "AI Marketing Team for Paid Ads, Run by Wayne",
      description: `A 24-hour AI marketing system plus Wayne's personal approval, for one transparent service fee from ${rm(minimumFee)}/month (ad spend separate). Meta, Google, TikTok, LinkedIn and ChatGPT Ads.`,
      imageAlt: "Wayne Omni: AI marketing team for paid ads with transparent fees",
    },
    skipLink: "Skip to content",
    hero: {
      eyebrow: "AI marketing system + Wayne",
      h1Start: "A full marketing team ",
      h1Highlight: "working 24 hours",
      h1End: ", for the price of one employee.",
      lead: "I built an AI system to check your ad accounts, organise the numbers, draft ad copy and propose changes on a 24-hour cycle. I review and approve every single change myself before it goes live.",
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
          note: "Paid to the ad platform or invoiced with receipts",
        },
        {
          label: "All 5 platforms",
          value: "One fee",
          note: "Meta, Google, TikTok, LinkedIn and ChatGPT Ads",
        },
      ],
      cardLabel: "How the two-layer team works",
      aiLayerTitle: "AI Marketing System",
      aiLayerTag: "24H CYCLE",
      aiLayerTasks: [
        "Checks active ad accounts",
        "Organises spend and enquiry numbers",
        "Drafts ad copy and creative ideas",
        "Proposes budget and bid changes",
      ],
      humanLayerTitle: "Wayne",
      humanLayerTag: "6 YRS · HUMAN APPROVAL",
      humanLayerTasks: [
        "Reviews every proposed change",
        "Approves before anything goes live",
        "Replies to you personally",
      ],
      platformsLabel: "One service fee covers",
      honestyNote: "My AI agents handle the 24-hour checks and prep. I review changes and reply to you myself during working hours.",
    },
    cycle: {
      eyebrow: "Inside the system",
      heading: "See a day's work, hour by hour.",
      intro: "You are not paying for a room of junior staff. My AI agents handle the daily account checks and prep around the clock, and nothing changes in your ad account until I approve it.",
      badge: "Illustration: sample 24-hour cycle",
      barStart: "00:00",
      barMid: "12:00",
      barEnd: "24:00",
      legendAi: "AI agents (automated)",
      legendWayne: "Wayne (human approval)",
      slots: [
        {
          time: "01:00",
          actor: "ai",
          actorLabel: "AI Agents",
          title: "Check ad accounts",
          detail: "Pulls spend, clicks and enquiry data across your active ad platforms and flags anything unusual for review.",
        },
        {
          time: "05:30",
          actor: "ai",
          actorLabel: "AI Agents",
          title: "Organise the numbers",
          detail: "Groups performance by campaign, ad set and platform into one plain breakdown before the workday starts.",
        },
        {
          time: "09:00",
          actor: "wayne",
          actorLabel: "Wayne approves",
          title: "Morning review and sign-off",
          detail: "I check the numbers myself, decide which ads keep running or pause, and approve changes before they go live.",
        },
        {
          time: "14:00",
          actor: "ai",
          actorLabel: "AI Agents",
          title: "Draft ad copy and proposals",
          detail: "Writes fresh ad copy angles, creative testing ideas and budget shifts based on what brought real enquiries.",
        },
        {
          time: "17:30",
          actor: "wayne",
          actorLabel: "Wayne approves",
          title: "Final approval and client replies",
          detail: "I edit and approve winning ad updates to launch, and reply to your WhatsApp messages personally.",
        },
      ],
      caption: "Illustration of a typical daily cycle. Automated system work runs around the clock. I review changes and answer messages personally during working hours, not at 3 am.",
    },
    compare: {
      eyebrow: "Why a system beats one hire",
      heading: "One salary budget. Very different output.",
      intro: "Hiring one in-house marketer means one person carries strategy, ad setup, creative production and reporting on their own.",
      leftTitle: "Hiring one full-time marketer",
      leftPoints: [
        "One person splits time across ad setup, copy, images, video edits and spreadsheets",
        "Works fixed office hours and stops during leave or staff turnover",
        "Fixed monthly salary plus employer contributions, hiring time and training",
      ],
      rightTitle: "Wayne Omni (AI system + Wayne)",
      rightTag: `From ${rm(minimumFee)} to ${rm(maximumFee)}/mo`,
      rightPoints: [
        "AI agents check accounts, organise numbers, draft copy and propose changes on a 24-hour cycle",
        "Wayne (6 years in paid ads) reviews and approves every change before launch",
        "One transparent service fee covers all 5 ad platforms, including ad images and video editing",
      ],
      salaryPrefix: "Service fee comparison only. Ad spend is separate. For reference, the median monthly formal-sector wage in Malaysia was RM3,000 in June 2026 (",
      salaryLinkText: "Department of Statistics Malaysia, OpenDOSM",
      salarySuffix: ", updated 27 October 2026).",
    },
    pricing: {
      eyebrow: "Transparent fees",
      heading: "Every cost on the table. Nothing hidden.",
      intro: `One service fee covers your total monthly ad spend across all platforms. Pay yearly upfront to save ${annualSaving}% on the service fee.`,
      toggleLegend: "Choose billing period",
      monthlyLabel: "Monthly",
      annualLabel: "Annual",
      saveBadge: `Save ${annualSaving}%`,
      tierBelowLabel: "Monthly ad spend",
      tierBelowTitle: `Below ${rm(percentFrom)}`,
      tierPercentLabel: "Monthly ad spend",
      tierPercentTitle: `${rm(percentFrom)} to ${rm(customAbove)}`,
      tierCustomLabel: "Monthly ad spend",
      tierCustomTitle: `Above ${rm(customAbove)}`,
      tierCustomWord: "Customised plan",
      tierCustomCopy: "Tell me your ad spend, platforms and goals. I will put together a clear plan for you.",
      tierCustomNote: `The ${annualSaving}% annual saving does not apply to this tier.`,
      perMonth: "/month",
      ofAdSpend: "of ad spend",
      paidMonthly: "Paid monthly",
      upfrontSuffix: "paid yearly upfront",
      savePrefix: "Save",
      saveUpToPrefix: "Save up to",
      perYear: "a year",
      maxMonthlyPrefix: `Maximum ${rm(maximumFee)}/month`,
      maxAnnualPrefix: `Maximum ${rm(lessSaving(maximumFee))}/month`,
      pickerLegend: "Check the fee for your monthly ad spend",
      pickerMonthlyLabel: "Monthly plan",
      pickerAnnualLabel: "Annual plan",
      includedTitle: "Included in the service fee",
      includedItems: services,
      separateTitle: "Charged separately",
      separateIntro: "You see every cost upfront so nothing catches you by surprise.",
      separateItems: [
        {
          title: "Your ad spend",
          detail: "Paid directly to the ad platform if you have your own ad account. If you do not, I pay the platform, show you its invoices and invoice you for that month's ad budget.",
        },
        {
          title: `One-time ${rm(setupFeePerPlatform)} setup fee per platform`,
          detail: "Charged once per platform on top of the service fee. Meta Ads (Facebook and Instagram) counts as one platform.",
        },
        {
          title: "Video recording",
          detail: "Ad video editing is included. Filming or recording new footage is quoted separately.",
        },
        {
          title: "Landing pages and websites",
          detail: "Landing page recommendations are included. Building a new landing page or website is quoted separately.",
        },
      ],
      platformsTitle: "All 5 platforms under one service fee",
      platformsNote: "Split your budget across any combination of these platforms. Ads in ChatGPT are clearly labelled as ads and never buy or change ChatGPT's answers.",
      ctaForm: "Ask about your budget",
    },
    founder: {
      eyebrow: "Who runs your ads",
      heading: "Built and steered personally by Wayne.",
      portraitAlt: "Wayne, founder of Wayne Omni",
      paragraphs: [
        "I have 6 years of hands-on experience running paid ad campaigns. I built this AI marketing system so business owners can get daily ad management without paying large agency overhead or managing a full-time hire.",
        "When you send an enquiry or message me on WhatsApp, you talk directly to me. My AI agents do the heavy daily checking and drafting, and I review and approve every single change before it goes live.",
      ],
      pillars: [
        { figure: "6 years", text: "Hands-on experience running paid advertising campaigns." },
        { figure: "Every change", text: "Reviewed and approved by me before anything goes live." },
        { figure: "Direct line", text: "No account managers. You speak directly with me on WhatsApp." },
      ],
    },
    enquire: {
      eyebrow: "Start a conversation",
      heading: "Tell me what you sell. I will reply personally.",
      bullets: [
        "I read your enquiry myself and reply to you on WhatsApp",
        "We look at which ad platforms match your product and budget",
        "You get a clear breakdown of service fee and setup cost before deciding",
      ],
      whatsappCta: "WhatsApp Wayne directly",
      formTitle: "Send a short enquiry",
      formNote: "Takes under a minute. No email required.",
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
      doneWhatsapp: "Message Wayne on WhatsApp now",
      failWhatsapp: "Message Wayne on WhatsApp instead",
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
      heading: "Straight answers before you enquire.",
      items: [
        {
          question: "Who is the 24-hour team? Is someone awake at 3 am?",
          answer: "The 24-hour work is automated by my AI marketing system: checking ad accounts, organising numbers, drafting ad copy and preparing change proposals. I review and approve every live change and reply to your messages myself during working hours.",
        },
        {
          question: "Do I pay my ad spend to you or to the ad platform?",
          answer: "If you have your own ad account, the platform bills you directly. If you do not have one, I pay the platform, show you its invoices and invoice you for that month's ad budget.",
        },
        {
          question: "Can ChatGPT Ads buy a recommendation inside ChatGPT's answer?",
          answer: "No. Ads in ChatGPT are clearly labelled as ads and do not change or influence ChatGPT's answers.",
        },
        {
          question: "How does the 20% annual saving work?",
          answer: `When you pay the service fee for a full year upfront, you save ${annualSaving}% on the service fee (for ad spend up to ${rm(customAbove)}/month). Ad spend is never paid upfront for the year, and the saving does not apply to ad spend, the one-time ${rm(setupFeePerPlatform)} platform setup fee or the customised plan. If you raise your monthly ad budget during the year, I calculate the service fee difference with the same ${annualSaving}% saving.`,
        },
        {
          question: "What if I do not have videos or a landing page yet?",
          answer: "Ad images, ad video editing and landing page recommendations are included in the service fee. If you need video recording or a new landing page or website built, I quote those separately upfront.",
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
      title: "24 小时 AI 营销团队代投广告，Wayne 亲自把关",
      description: `一份员工薪水的服务费预算，由 AI 系统 24 小时检查与整理广告，Wayne 亲自审核批准每一项改动。服务费每月 ${rm(minimumFee)} 起（广告费另计），涵盖 Meta、Google、TikTok、LinkedIn 与 ChatGPT 广告。`,
      imageAlt: "Wayne Omni：24 小时运作的 AI 营销团队，收费透明，无隐藏费用",
    },
    skipLink: "跳到主要内容",
    hero: {
      eyebrow: "AI 营销系统 + Wayne 亲自把关",
      h1Start: "一份员工薪水的预算，请来 ",
      h1Highlight: "24 小时运作的 AI 营销团队",
      h1End: "。",
      lead: "我开发了一套 AI 营销系统，按 24 小时周期检查广告账户、整理数据、写文案并提出优化方案。每一项改动上线前，都由我亲自审核批准。",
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
          note: "平台直接扣款，或由我代付并附官方账单",
        },
        {
          label: "五大广告平台",
          value: "只收一份费用",
          note: "Meta、Google、TikTok、LinkedIn、ChatGPT 广告",
        },
      ],
      cardLabel: "双层运作方式",
      aiLayerTitle: "AI 营销系统",
      aiLayerTag: "24 小时周期",
      aiLayerTasks: [
        "检查投放中的广告账户",
        "整理花费与询问数据",
        "草拟广告文案与测试方向",
        "提出预算与出价调整建议",
      ],
      humanLayerTitle: "Wayne 亲自把关",
      humanLayerTag: "6 年经验 · 真人审核",
      humanLayerTasks: [
        "逐项审核 AI 提出的改动",
        "确认批准后才会正式上线",
        "亲自回复你的每一条讯息",
      ],
      platformsLabel: "一份服务费涵盖平台",
      honestyNote: "24 小时自动运作的是 AI 系统。审核改动和回复你的讯息，都由我本人在工作时间处理。",
    },
    cycle: {
      eyebrow: "系统怎么运作",
      heading: "看看这套系统一天怎么帮你干活。",
      intro: "你不是在养一屋子人。AI 代理全天按周期负责查账、整理数据和草拟方案，但广告账户里的任何变动，都必须经过我批准才会生效。",
      badge: "示意画面：24 小时日常运作流程",
      barStart: "00:00",
      barMid: "12:00",
      barEnd: "24:00",
      legendAi: "AI 代理（自动执行）",
      legendWayne: "Wayne（亲自审核批准）",
      slots: [
        {
          time: "01:00",
          actor: "ai",
          actorLabel: "AI 代理",
          title: "检查广告账户",
          detail: "拉取各平台投放中的花费、点击与询问记录，把有异常波动的广告标出来待审核。",
        },
        {
          time: "05:30",
          actor: "ai",
          actorLabel: "AI 代理",
          title: "整理数据重点",
          detail: "按广告系列、广告组和平台归类整理，在开工前排好一份一眼能看懂的数据摘要。",
        },
        {
          time: "09:00",
          actor: "wayne",
          actorLabel: "Wayne 亲自批准",
          title: "早间审核与决策",
          detail: "我亲自核对数据，决定哪些广告保留、哪些暂停，所有改动审核批准后才上线。",
        },
        {
          time: "14:00",
          actor: "ai",
          actorLabel: "AI 代理",
          title: "草拟文案与优化建议",
          detail: "根据真正带来询问的表现，写出新的广告文案角度、素材测试计划和预算调整建议。",
        },
        {
          time: "17:30",
          actor: "wayne",
          actorLabel: "Wayne 亲自批准",
          title: "最终签核上线与回复",
          detail: "我修改并批准要上线的新广告和调整方案，同时亲自在 WhatsApp 回复你的问题。",
        },
      ],
      caption: "以上为日常运作示意。自动检查与整理工作由 AI 系统全天执行；审核改动与回复讯息由我在工作时间亲自完成，不是真人凌晨 3 点值班。",
    },
    compare: {
      eyebrow: "同样一笔预算",
      heading: "请一名员工，还是启用整套系统？",
      intro: "很多老板纠结要不要自己请一个营销员工。但一个人同时扛策略、投广告、做图剪片和报表，很难顾全。",
      leftTitle: "自己请一名全职营销员工",
      leftPoints: [
        "一个人兼顾广告投放、写文案、做图、剪片和整理报表",
        "固定上班时间，请假或离职时广告推进就停下来",
        "每月固定薪水外，还有公积金、社险、招聘与培训成本",
      ],
      rightTitle: "找 Wayne Omni（AI 系统 + Wayne）",
      rightTag: `每月 ${rm(minimumFee)} 至 ${rm(maximumFee)}`,
      rightPoints: [
        "AI 代理按 24 小时周期查账户、整理数据、写文案并提建议",
        "6 年经验的 Wayne 亲自审核批准每一项改动，把控投放质量",
        "一份透明服务费覆盖 5 大广告平台，包含广告图片制作与视频剪辑",
      ],
      salaryPrefix: "这里只比较服务费，广告费另计。作个参考：2026 年 6 月马来西亚正规部门月薪中位数为 RM3,000（来源：",
      salaryLinkText: "马来西亚统计局 OpenDOSM",
      salarySuffix: "，2026 年 10 月 27 日更新）。",
    },
    pricing: {
      eyebrow: "收费透明",
      heading: "所有费用写清楚，没有隐藏收费。",
      intro: `你在各个平台的每月广告费合起来算一份服务费。一次付清全年服务费，直接省 ${annualSaving}%。`,
      toggleLegend: "选择付款方式",
      monthlyLabel: "按月付",
      annualLabel: "按年付",
      saveBadge: `省 ${annualSaving}%`,
      tierBelowLabel: "每月广告费",
      tierBelowTitle: `低于 ${rm(percentFrom)}`,
      tierPercentLabel: "每月广告费",
      tierPercentTitle: `${rm(percentFrom)} 至 ${rm(customAbove)}`,
      tierCustomLabel: "每月广告费",
      tierCustomTitle: `超过 ${rm(customAbove)}`,
      tierCustomWord: "定制方案",
      tierCustomCopy: "告诉我你的广告预算、想投的平台和目标，我为你定制清楚的合作方案。",
      tierCustomNote: `此档位不适用全年预付省 ${annualSaving}% 优惠。`,
      perMonth: "/月",
      ofAdSpend: "广告费比例",
      paidMonthly: "按月结算",
      upfrontSuffix: "全年一次付清",
      savePrefix: "一年省",
      saveUpToPrefix: "一年最高省",
      perYear: "",
      maxMonthlyPrefix: `月付上限 ${rm(maximumFee)}/月`,
      maxAnnualPrefix: `年付上限 ${rm(lessSaving(maximumFee))}/月`,
      pickerLegend: "选一个每月广告费，直接看服务费",
      pickerMonthlyLabel: "按月付服务费",
      pickerAnnualLabel: "按年付折合每月",
      includedTitle: "服务费包含的工作",
      includedItems: zhServices,
      separateTitle: "另外计费的项目",
      separateIntro: "先把不包含的部分讲明白，合作过程不会突然多出额外账单。",
      separateItems: [
        {
          title: "广告费本身",
          detail: "如果你有自己的广告账户，平台直接向你扣款。如果没有，我先代付给平台，把平台官方发票给你看，再向你开当月广告预算账单。",
        },
        {
          title: `一次性开户设置费：每个平台 ${rm(setupFeePerPlatform)}`,
          detail: "在服务费之外，每个平台只收一次。Meta 广告（Facebook 与 Instagram）算同一个平台。",
        },
        {
          title: "视频拍摄",
          detail: "服务费包含广告视频剪辑。如果需要上门或外包拍摄新素材，另外报价。",
        },
        {
          title: "着陆页与网站制作",
          detail: "服务费包含着陆页优化建议。如果需要全新制作着陆页或网站，另外报价。",
        },
      ],
      platformsTitle: "五大广告平台，合算一份服务费",
      platformsNote: "你可以只投一个平台，也可以跨平台分配预算。ChatGPT 里的广告会明确标示为广告，付费不会买到或改变 ChatGPT 的回答。",
      ctaForm: "问问我的预算怎么算",
    },
    founder: {
      eyebrow: "谁来负责你的广告",
      heading: "Wayne 亲自开发，亲自把关。",
      portraitAlt: "Wayne，Wayne Omni 创办人",
      paragraphs: [
        "我有 6 年一线广告投放经验。自己开发这套 AI 营销系统，是因为很多老板都在两难：请一个全职员工，什么都要自己盯；找大代理公司，收费贵，一个月才看一次报告。",
        "你在这里填表或发 WhatsApp，直接对接的就是我本人。AI 代理负责每天繁琐的检查、整理和草拟工作，每一项改动上线前，都由我亲自审核批准。",
      ],
      pillars: [
        { figure: "6 年", text: "实战广告投放经验，懂获客也懂转化。" },
        { figure: "逐项把关", text: "AI 提出建议，我亲自审核批准后才上线。" },
        { figure: "直接对接", text: "没有中间传话的客户经理，有事直接 WhatsApp 我。" },
      ],
    },
    enquire: {
      eyebrow: "开始聊聊",
      heading: "告诉我你卖什么，我亲自回复你。",
      bullets: [
        "每份资料我都亲自看，直接用 WhatsApp 联络你",
        "一起看你的产品和预算适合投哪些广告平台",
        "决定合作前，先把服务费和设置费算清楚给你看",
      ],
      whatsappCta: "直接 WhatsApp 问 Wayne",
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
      doneWhatsapp: "想快一点，现在 WhatsApp 我",
      failWhatsapp: "直接 WhatsApp 我",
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
      heading: "询问之前，先把话说清楚。",
      items: [
        {
          question: "24 小时团队是指真人在凌晨 3 点也会回复吗？",
          answer: "不是。24 小时运作的是我开发的 AI 营销系统，负责检查广告账户、整理数据、写广告文案和准备调整建议。审核上线和回复你的讯息，都由我本人在工作时间处理。",
        },
        {
          question: "广告费是付给你，还是直接付给平台？",
          answer: "如果你有自己的广告账户，平台会直接向你扣款。如果没有，我先代付给平台，给你看平台的官方账单，再向你开当月广告预算的账单。",
        },
        {
          question: "在 ChatGPT 打广告，可以让 AI 在回答里推荐我吗？",
          answer: "不能。ChatGPT 里的广告会明确标示为广告，付费不会改变也不会影响 ChatGPT 的回答内容。",
        },
        {
          question: "年付省 20% 怎么算？如果中途加广告预算怎么办？",
          answer: `一次付清全年服务费，服务费可省 ${annualSaving}%（适用每月广告费不超过 ${rm(customAbove)} 的档位）。广告费本身不用按年预付，${annualSaving}% 优惠也不适用在广告费、每个平台一次性 ${rm(setupFeePerPlatform)} 开户设置费以及定制方案。如果中途提高每月广告预算，我按新预算计算服务费差额，同样享有 ${annualSaving}% 优惠。`,
        },
        {
          question: "如果我还没有拍视频，也没有着陆页怎么办？",
          answer: "服务费已经包含广告图片制作、广告视频剪辑和着陆页优化建议。如果需要拍摄新视频，或者制作新的着陆页与网站，我会提前另外报价。",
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
