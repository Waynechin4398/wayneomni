// Phone-only landing page forms: no email required, no database schema changes.
// Supported forms (?form=<key>):
//   hardware-store     /hardware-store-ads/   (Chinese: name, phone, area, optional item)
//   marketing-team-en  /marketing-team/       (English: name, phone, business, optional budget)
//   marketing-team-zh  /marketing-team/zh/    (Chinese: name, phone, business, optional budget)
//
// In all of them, email is stored as "" and the fields go into brief with phone first
// ("WhatsApp：<number>\n") so the phone rate limit matches on the start of the brief.
import { normalisePhone } from "./phone.js";
import { clean } from "./text.js";

export const PHONE_FORM = "hardware-store";
export const MARKETING_TEAM_EN = "marketing-team-en";
export const MARKETING_TEAM_ZH = "marketing-team-zh";

const WA_BASE = "https://wa.me/601123394398?text=";
const HARDWARE_WA = `${WA_BASE}${encodeURIComponent("你好 Wayne，我开五金店，想了解 AI 广告。[ref: 五金店广告页]\n我的店在：")}`;
const MARKETING_EN_WA = `${WA_BASE}${encodeURIComponent("Hi Wayne, I saw your marketing team page and want to ask about running my ads. [ref: marketing-team-en]")}`;
const MARKETING_ZH_WA = `${WA_BASE}${encodeURIComponent("你好 Wayne，我看了你的 AI 营销团队页面，想了解广告代投。[ref: marketing-team-zh]")}`;

export const PHONE_FORM_TEXT = {
  origin: "这张表单只能在 wayneomni.com 送出。",
  unavailable: "表单暂时用不到。",
  unreadable: "表单读不到，请再试一次。",
  spamCheck: "没有通过防垃圾检查，请刷新页面再试一次。",
  tooMany: "这个网络短时间内送出太多次，请等一下再试。",
  alreadySent: "已经收到你的资料，我会尽快联络你。",
  notSaved: "暂时存不到你的资料，请再试一次。",
};

const EN_FORM_TEXT = {
  origin: "This form can only be sent from wayneomni.com.",
  unavailable: "The form is temporarily unavailable. Please message me on WhatsApp instead.",
  unreadable: "Could not read your form. Please try again.",
  spamCheck: "The spam check did not pass. Please refresh the page and try again.",
  tooMany: "Too many enquiries from this connection. Please try again later or WhatsApp me.",
  alreadySent: "I have already received your enquiry. I will message you on WhatsApp soon.",
  notSaved: "Could not save your enquiry right now. Please try again or WhatsApp me.",
};

const FORMS = {
  [PHONE_FORM]: {
    lang: "zh-Hans",
    page: "/hardware-store-ads/",
    anchor: "#meet",
    whatsapp: HARDWARE_WA,
    text: PHONE_FORM_TEXT,
  },
  [MARKETING_TEAM_EN]: {
    lang: "en",
    page: "/marketing-team/",
    anchor: "#enquire",
    whatsapp: MARKETING_EN_WA,
    text: EN_FORM_TEXT,
  },
  [MARKETING_TEAM_ZH]: {
    lang: "zh-Hans",
    page: "/marketing-team/zh/",
    anchor: "#enquire",
    whatsapp: MARKETING_ZH_WA,
    text: PHONE_FORM_TEXT,
  },
};

export function getPhoneForm(request) {
  const key = new URL(request.url).searchParams.get("form");
  return key && Object.hasOwn(FORMS, key) ? key : null;
}

export const phoneFormText = (formKey) => FORMS[formKey]?.text ?? PHONE_FORM_TEXT;
export const phoneSuccessUrl = (formKey) => `${(FORMS[formKey] ?? FORMS[PHONE_FORM]).page}#sent`;

// The value ends with a newline so one number can never match the start of a longer one.
export const phoneLine = (phone) => `WhatsApp：${phone}\n`;

const oneLine = (value, max) => clean(value, max).replace(/\s+/g, " ");

export function validatePhoneLead(body, formKey = PHONE_FORM) {
  const config = FORMS[formKey] ?? FORMS[PHONE_FORM];
  const consent = [true, "on", "true", "yes"].includes(body.consent);
  const errors = {};

  if (formKey === PHONE_FORM) {
    const lead = {
      form: PHONE_FORM,
      lang: "zh-Hans",
      name: oneLine(body.name, 120),
      email: "",
      phone: normalisePhone(clean(body.phone, 40)),
      area: oneLine(body.area, 80),
      item: oneLine(body.item, 120),
      company: "",
      website: "",
      source_page: clean(body.page, 200) || config.page,
      heard_from: "",
      first_touch: clean(body.first_touch, 200),
    };
    lead.brief = `${phoneLine(lead.phone)}店在哪一区：${lead.area}\n最想多卖：${lead.item || "没有填"}\n表单：五金店 AI 广告，想约见面`;
    if (!lead.name) errors.name = "请填写怎么称呼你。";
    else if (/https?:\/\//i.test(lead.name)) errors.name = "称呼里请不要放链接。";
    if (!lead.phone) errors.phone = "请填写正确的 WhatsApp 号码，例如 012-345 6789。";
    if (!lead.area) errors.area = "请填写店在哪一区。";
    if (!consent) errors.consent = "请先打勾，我才可以联络你。";
    return { lead, consent, errors };
  }

  const isEn = formKey === MARKETING_TEAM_EN;
  const lead = {
    form: formKey,
    lang: config.lang,
    name: oneLine(body.name, 120),
    email: "",
    phone: normalisePhone(clean(body.phone, 40)),
    business: oneLine(body.business, 200),
    budget: oneLine(body.budget, 80),
    company: "",
    website: "",
    source_page: clean(body.page, 200) || config.page,
    heard_from: "",
    first_touch: clean(body.first_touch, 200),
  };

  if (isEn) {
    lead.brief = `${phoneLine(lead.phone)}Business sells: ${lead.business}\nMonthly ad budget: ${lead.budget || "Not provided"}\nForm: Marketing team landing page (English)`;
    if (!lead.name) errors.name = "Please enter your name.";
    else if (/https?:\/\//i.test(lead.name)) errors.name = "Please enter your name without links.";
    if (!lead.phone) errors.phone = "Please enter a valid WhatsApp number, such as +60 12-345 6789.";
    if (!lead.business) errors.business = "Please tell me what your business sells.";
    if (!consent) errors.consent = "Please tick the box so I can contact you.";
  } else {
    lead.brief = `${phoneLine(lead.phone)}生意卖什么：${lead.business}\n每月广告预算：${lead.budget || "没有填"}\n表单：AI 营销团队着陆页（中文）`;
    if (!lead.name) errors.name = "请填写怎么称呼你。";
    else if (/https?:\/\//i.test(lead.name)) errors.name = "称呼里请不要放链接。";
    if (!lead.phone) errors.phone = "请填写正确的 WhatsApp 号码，例如 012-345 6789。";
    if (!lead.business) errors.business = "请填写你的生意卖什么。";
    if (!consent) errors.consent = "请先打勾，我才可以联络你。";
  }

  return { lead, consent, errors };
}

// Error page for browsers without JavaScript. message is already stripped of markup.
export function phoneErrorPage(status, message, formKey = PHONE_FORM) {
  const config = FORMS[formKey] ?? FORMS[PHONE_FORM];
  if (config.lang === "en") {
    const heading = status === 429 ? "Already received" : "Could not send enquiry";
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enquiry not sent · Wayne Omni</title><body style="font-family:system-ui,sans-serif;font-size:18px;max-width:560px;margin:12vh auto;padding:0 20px;line-height:1.7"><h1>${heading}</h1><p>${message}</p><p>You can <a href="${config.whatsapp}">message me on WhatsApp</a> or <a href="${config.page}${config.anchor}">go back to the form</a>.</p></body></html>`,
      { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
    );
  }
  return new Response(
    `<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>没有送出去 · Wayne Omni</title><body style="font-family:system-ui,sans-serif;font-size:18px;max-width:560px;margin:12vh auto;padding:0 20px;line-height:1.7"><h1>${status === 429 ? "已经收到了" : "没有送出去"}</h1><p>${message}</p><p>也可以<a href="${config.whatsapp}">直接 WhatsApp 我</a>，或者<a href="${config.page}${config.anchor}">回到表单</a>。</p></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}
