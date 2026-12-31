// The meeting form on /hardware-store-ads/: name, WhatsApp number, area, optional product. No email.
//
// The leads table is unchanged. email is stored as "" and the phone, area and product go into brief,
// phone first, so the phone rate limit can match on the start of the brief.
import { normalisePhone } from "./phone.js";
import { clean } from "./text.js";

export const PHONE_FORM = "hardware-store";
const PAGE = "/hardware-store-ads/";
const WHATSAPP = `https://wa.me/601123394398?text=${encodeURIComponent("你好 Wayne，我开五金店，想了解 AI 广告。[ref: 五金店广告页]\n我的店在：")}`;

export const PHONE_FORM_TEXT = {
  origin: "这张表单只能在 wayneomni.com 送出。",
  unavailable: "表单暂时用不到。",
  unreadable: "表单读不到，请再试一次。",
  spamCheck: "没有通过防垃圾检查，请刷新页面再试一次。",
  tooMany: "这个网络短时间内送出太多次，请等一下再试。",
  alreadySent: "已经收到你的资料，我会尽快联络你。",
  notSaved: "暂时存不到你的资料，请再试一次。",
};

// The value ends with a newline so one number can never match the start of a longer one.
export const phoneLine = (phone) => `WhatsApp：${phone}\n`;

const oneLine = (value, max) => clean(value, max).replace(/\s+/g, " ");

export function validatePhoneLead(body) {
  const lead = {
    name: oneLine(body.name, 120),
    email: "",
    phone: normalisePhone(clean(body.phone, 40)),
    area: oneLine(body.area, 80),
    item: oneLine(body.item, 120),
    company: "",
    website: "",
    source_page: clean(body.page, 200) || PAGE,
    heard_from: "",
    first_touch: clean(body.first_touch, 200),
  };
  lead.brief = `${phoneLine(lead.phone)}店在哪一区：${lead.area}\n最想多卖：${lead.item || "没有填"}\n表单：五金店 AI 广告，想约见面`;
  const consent = [true, "on", "true", "yes"].includes(body.consent);
  const errors = {};
  if (!lead.name) errors.name = "请填写怎么称呼你。";
  else if (/https?:\/\//i.test(lead.name)) errors.name = "称呼里请不要放链接。";
  if (!lead.phone) errors.phone = "请填写正确的 WhatsApp 号码，例如 012-345 6789。";
  if (!lead.area) errors.area = "请填写店在哪一区。";
  if (!consent) errors.consent = "请先打勾，我才可以联络你。";
  return { lead, consent, errors };
}

// Error page for browsers without JavaScript. message is already stripped of markup.
export function phoneErrorPage(status, message) {
  return new Response(
    `<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>没有送出去 · Wayne Omni</title><body style="font-family:system-ui,sans-serif;font-size:18px;max-width:560px;margin:12vh auto;padding:0 20px;line-height:1.7"><h1>${status === 429 ? "已经收到了" : "没有送出去"}</h1><p>${message}</p><p>也可以<a href="${WHATSAPP}">直接 WhatsApp 我</a>，或者<a href="${PAGE}#meet">回到表单</a>。</p></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}
