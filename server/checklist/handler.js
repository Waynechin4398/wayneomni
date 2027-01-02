// POST /api/checklist — email the Google Ads audit checklist (EN & ZH lead magnet).
//
// 1. Origin, honeypot, optional Turnstile, email + consent checks
// 2. Record the download in D1 `leads` (if env.DB is bound; no AI triage)
// 3. Respond to the browser straight away with { ok: true, id, lang, pdfUrl }
// 4. In the background: send the one-off PDF link email to the visitor (EN or ZH),
//    and a short alert to Wayne. No follow-up email sequence.
//
// Abuse guard: Resend idempotency keys are per address + lang per day, so the form
// sends at most one checklist email per language to the same address in 24 hours.

import { isAllowedOrigin, verifyTurnstile, SITE } from "../leads/handler.js";
import { sendWithResend, escapeHtml } from "../leads/email.js";

const INK = "#111111";
const PAPER = "#f2f1ec";
const LIME = "#d4ff3a";
const MUTED = "#5d5d58";

export const CHECKLIST = {
  en: {
    lang: "en",
    title: "Google Ads account audit checklist",
    pdfUrl: "https://wayneomni.com/downloads/google-ads-audit-checklist.pdf",
    articleUrl: "https://wayneomni.com/insights/google-ads-audit-checklist/",
    pricingUrl: "https://wayneomni.com/pricing/",
    contactUrl: "https://wayneomni.com/contact/?utm_source=checklist&utm_medium=email&utm_campaign=gads-audit",
    whatsappUrl: "https://wa.me/601123394398?text=Hi%20Wayne%2C%20I%20downloaded%20the%20Google%20Ads%20checklist.",
    pagePath: "wayneomni.com/google-ads-audit-checklist/",
  },
  zh: {
    lang: "zh",
    title: "Google Ads 账户自查清单",
    pdfUrl: "https://wayneomni.com/downloads/google-ads-audit-checklist-zh.pdf",
    articleUrl: "https://wayneomni.com/insights/google-ads-audit-checklist/",
    pricingUrl: "https://wayneomni.com/pricing/",
    contactUrl: "https://wayneomni.com/contact/?utm_source=checklist&utm_medium=email&utm_campaign=gads-audit-zh",
    whatsappUrl: "https://wa.me/601123394398?text=%E4%BD%A0%E5%A5%BD%20Wayne%EF%BC%8C%E6%88%91%E4%B8%8B%E8%BD%BD%E4%BA%86%20Google%20Ads%20%E8%87%AA%E6%9F%A5%E6%B8%85%E5%8D%95%E3%80%82",
    pagePath: "wayneomni.com/zh/google-ads-audit-checklist/",
  },
};

const DEFAULTS = {
  NOTIFY_TO: "waynegtcfx@gmail.com",
  ALERT_FROM: "Wayne Omni Leads <leads@wayneomni.com>",
  COPY_FROM: "Wayne from Wayne Omni <wayne@wayneomni.com>",
  REPLY_TO: "wayne@wayneomni.com",
};
const setting = (env, key) => (typeof env[key] === "string" && env[key].trim()) || DEFAULTS[key];

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const clean = (value, max) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

function json(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const data = await request.json();
    return data && typeof data === "object" ? data : {};
  }
  if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
    return Object.fromEntries((await request.formData()).entries());
  }
  return {};
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function resolveLang(body) {
  const raw = clean(body?.lang, 16).toLowerCase();
  if (raw === "zh" || raw === "zh-hans" || raw === "zh-cn") return "zh";
  if (raw === "en") return "en";
  const page = clean(body?.page, 200).toLowerCase();
  if (page.startsWith("/zh/")) return "zh";
  return "en";
}

export function validateChecklist(body) {
  const lang = resolveLang(body);
  const email = clean(body.email, 254).toLowerCase();
  const name = clean(body.name, 120);
  const consent = ["on", "true", "yes", "1", true].includes(body.consent);
  const errors = {};
  if (!EMAIL_RE.test(email)) {
    errors.email = lang === "zh" ? "请填写有效的电邮地址。" : "Please enter a valid email address.";
  }
  if (/https?:\/\//i.test(name)) {
    errors.name = lang === "zh" ? "称呼里请不要放网址链接。" : "Please enter your name without links.";
  }
  if (!consent) {
    errors.consent = lang === "zh" ? "请先打勾同意，我才可以把清单寄给你。" : "Please confirm I can email you the checklist.";
  }
  return { lang, email, name, consent, errors };
}

function emailShell({ preheader, body }) {
  // Brand eye mark rendered with inline styles so it displays in Gmail/Outlook without blocked SVGs.
  const eyeMark = `<span style="display:inline-block;width:13px;height:13px;border:2px solid ${INK};border-radius:50%;background:#ffffff;vertical-align:-2px;text-align:center;line-height:13px;"><span style="display:inline-block;width:7px;height:7px;border:1.5px solid ${INK};border-radius:50%;background:${LIME};vertical-align:top;margin-top:1.5px;"><span style="display:block;width:3px;height:3px;border-radius:50%;background:${INK};margin:2px auto 0;"></span></span></span>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${PAPER};">
<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:2px solid ${INK};border-radius:20px;font-family:Arial,Helvetica,sans-serif;color:${INK};">
<tr><td style="padding:18px 24px;border-bottom:2px solid ${INK};font-weight:800;letter-spacing:.04em;font-size:15px;">WAYNE ${eyeMark}MNI</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6;">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

export function buildChecklistEmail({ name, lang = "en" }) {
  const cfg = CHECKLIST[lang === "zh" ? "zh" : "en"];

  if (cfg.lang === "zh") {
    const hi = name ? `${name} 你好，` : "你好，";
    const subject = "你的 Google Ads 账户自查清单（3 页 PDF）";
    const text = [
      hi,
      "",
      "这是你要的 30 项 Google Ads 账户自查清单（3 页 PDF）：",
      cfg.pdfUrl,
      "",
      "建议先查账户归属、转化追踪和搜索词。大多数账户最先出问题都在这三项，而且自己就能免费修。",
      "",
      `如果想看每一项的详细说明（英文指南）：${cfg.articleUrl}`,
      "",
      "如果你想找多一双眼睛帮你看账户，直接回复这封电邮或 WhatsApp 我，我会告诉你最值得先修的地方：",
      cfg.whatsappUrl,
      "",
      "想交给我们代投广告？广告代投服务费每月 RM500 起（广告费另计：如果你有自己的广告账户，平台直接向你扣款；如果没有，我代付给平台，并给你看平台的官方发票）。",
      `查看完整收费：${cfg.pricingUrl}`,
      `或直接告诉我你的需求：${cfg.contactUrl}`,
      "",
      "Wayne",
      "Wayne Omni · wayneomni.com",
      "",
      `你收到这封一次性电邮，是因为有人在 ${cfg.pagePath} 填了这个邮箱。我们不发电子报。Wayne Omnipotent (SSM ${SITE.ssmNumber})。`,
    ].join("\n");

    const html = emailShell({
      preheader: "你的 30 项 Google Ads 账户自查清单（3 页 PDF）下载链接。",
      body: `<p style="margin:0 0 14px;">${escapeHtml(hi)}</p>
<p style="margin:0 0 16px;">这是你要的 30 项 Google Ads 账户自查清单（3 页 PDF）：</p>
<p style="margin:0 0 18px;"><a href="${cfg.pdfUrl}" style="display:inline-block;background:${LIME};color:${INK};border:2px solid ${INK};padding:11px 20px;border-radius:999px;font-weight:700;text-decoration:none;">下载中文版自查清单（PDF） ↓</a></p>
<p style="margin:0 0 14px;">建议先查账户归属、转化追踪和搜索词。大多数账户最先出问题都在这三项，而且自己就能免费修。</p>
<p style="margin:0 0 14px;">如果想看每一项的详细说明（英文指南）：<a href="${cfg.articleUrl}" style="color:${INK};font-weight:700;">Google Ads 自查清单完整指南</a>。</p>
<p style="margin:0 0 14px;">如果你想找多一双眼睛帮你看账户，直接回复这封电邮或 <a href="${cfg.whatsappUrl}" style="color:${INK};font-weight:700;">WhatsApp 我</a>，我会告诉你最值得先修的地方。</p>
<div style="margin:18px 0;padding:14px 16px;background:${PAPER};border-left:4px solid ${LIME};border-radius:8px;font-size:14px;">
<strong>想交给我们代投广告？</strong>广告代投服务费每月 <strong>RM500 起</strong>（广告费另计：如果你有自己的广告账户，平台直接向你扣款；如果没有，我代付给平台，并给你看平台的官方发票）。<a href="${cfg.pricingUrl}" style="color:${INK};font-weight:700;">查看完整收费 ↗</a>，或<a href="${cfg.contactUrl}" style="color:${INK};font-weight:700;">告诉我你的需求</a>。
</div>
<p style="margin:16px 0 0;">Wayne<br><span style="color:${MUTED};font-size:13px;">Wayne Omni · wayneomni.com</span></p>
<p style="margin:24px 0 0;font-size:11px;color:${MUTED};line-height:1.5;">你收到这封一次性电邮，是因为有人在 ${cfg.pagePath} 填了这个邮箱。我们不发电子报。Wayne Omnipotent (SSM ${escapeHtml(SITE.ssmNumber)})。</p>`,
    });
    return { subject, text, html };
  }

  const hi = name ? `Hi ${name},` : "Hi,";
  const subject = "Your Google Ads audit checklist (3-page PDF)";
  const text = [
    hi,
    "",
    "Here's the 30-point Google Ads audit checklist (3-page PDF) you asked for:",
    cfg.pdfUrl,
    "",
    "Start with account ownership, conversion tracking and search terms. Most accounts fail there first, and they're free to fix.",
    "",
    `The full guide behind each check: ${cfg.articleUrl}`,
    "",
    "If you'd like a second pair of eyes, reply to this email or WhatsApp me and I'll tell you the top fixes for your account:",
    cfg.whatsappUrl,
    "",
    "Want us to run your ads? Paid ads service fee starts from RM500/month (ad spend separate — pay the platform directly from your own account, or I pay the platform and show you the platform's invoices).",
    `See full pricing: ${cfg.pricingUrl}`,
    `Or tell me what you need: ${cfg.contactUrl}`,
    "",
    "Wayne",
    "Wayne Omni · wayneomni.com",
    "",
    `You're receiving this one-off email because this address was entered at ${cfg.pagePath}. No newsletter. Wayne Omnipotent (SSM ${SITE.ssmNumber}).`,
  ].join("\n");

  const html = emailShell({
    preheader: "Your 30-point Google Ads audit checklist (3-page PDF) download link.",
    body: `<p style="margin:0 0 14px;">${escapeHtml(hi)}</p>
<p style="margin:0 0 16px;">Here's the 30-point Google Ads audit checklist (3-page PDF) you asked for:</p>
<p style="margin:0 0 18px;"><a href="${cfg.pdfUrl}" style="display:inline-block;background:${LIME};color:${INK};border:2px solid ${INK};padding:11px 20px;border-radius:999px;font-weight:700;text-decoration:none;">Download the checklist (PDF) ↓</a></p>
<p style="margin:0 0 14px;">Start with account ownership, conversion tracking and search terms. Most accounts fail there first, and they're free to fix.</p>
<p style="margin:0 0 14px;">The full guide behind each check: <a href="${cfg.articleUrl}" style="color:${INK};font-weight:700;">Google Ads audit checklist</a>.</p>
<p style="margin:0 0 14px;">If you'd like a second pair of eyes, reply to this email or <a href="${cfg.whatsappUrl}" style="color:${INK};font-weight:700;">WhatsApp me</a> and I'll tell you the top fixes for your account.</p>
<div style="margin:18px 0;padding:14px 16px;background:${PAPER};border-left:4px solid ${LIME};border-radius:8px;font-size:14px;">
<strong>Want us to run your ads?</strong> Paid ads service fee starts from <strong>RM500/month</strong> (ad spend separate — pay the platform directly from your own account, or I pay the platform and show you the platform's invoices). <a href="${cfg.pricingUrl}" style="color:${INK};font-weight:700;">See full pricing ↗</a> or <a href="${cfg.contactUrl}" style="color:${INK};font-weight:700;">tell me what you need</a>.
</div>
<p style="margin:16px 0 0;">Wayne<br><span style="color:${MUTED};font-size:13px;">Wayne Omni · wayneomni.com</span></p>
<p style="margin:24px 0 0;font-size:11px;color:${MUTED};line-height:1.5;">You're receiving this one-off email because this address was entered at ${cfg.pagePath}. No newsletter. Wayne Omnipotent (SSM ${escapeHtml(SITE.ssmNumber)}).</p>`,
  });
  return { subject, text, html };
}

export async function sendChecklist({ id, email, name, lang, page, env, key }) {
  const message = buildChecklistEmail({ name, lang });
  const copy = await sendWithResend(env, {
    from: setting(env, "COPY_FROM"),
    to: email,
    replyTo: setting(env, "REPLY_TO"),
    subject: message.subject,
    html: message.html,
    text: message.text,
    idempotencyKey: `checklist-copy-${lang}-${key}`,
  });
  const note = `Checklist download (${lang.toUpperCase()}): ${name || "(no name)"} <${email}> from ${page || "unknown page"}. Visitor email: ${copy.status}.`;
  const alert = await sendWithResend(env, {
    from: setting(env, "ALERT_FROM"),
    to: setting(env, "NOTIFY_TO"),
    replyTo: email,
    subject: `Checklist download (${lang.toUpperCase()}): ${email}`,
    html: `<p>${escapeHtml(note)}</p><p>One-off checklist download. No automated follow-up emails are sent.</p>`,
    text: `${note}\n\nOne-off checklist download. No automated follow-up emails are sent.`,
    idempotencyKey: `checklist-alert-${lang}-${key}`,
  });
  if (env.DB && id) {
    await env.DB.prepare("UPDATE leads SET notify_status = ?1, copy_status = ?2 WHERE id = ?3")
      .bind(alert.status, copy.status, id)
      .run()
      .catch((error) => console.error("checklist lead update failed", error));
  }
  return { copy, alert };
}

async function saveChecklistLead(env, record) {
  if (!env.DB) return;
  const base = [
    record.id,
    record.created_at,
    record.name || "(no name)",
    record.email,
    null,
    null,
    record.brief,
    record.consent ? 1 : 0,
    record.source_page,
    record.country,
    record.ip_hash,
    record.user_agent,
    "checklist",
  ];
  const baseSql = "INSERT INTO leads (id, created_at, name, email, company, website, brief, consent, source_page, country, ip_hash, user_agent, status";
  const baseValues = "VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13";
  try {
    await env.DB.prepare(`${baseSql}, first_touch) ${baseValues}, ?14)`)
      .bind(...base, record.first_touch || null)
      .run();
  } catch (error) {
    if (!/no column|has no column/i.test(String(error?.message || error))) throw error;
    await env.DB.prepare(`${baseSql}) ${baseValues})`).bind(...base).run();
  }
}

export async function handleChecklistRequest(request, env, waitUntil) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
  }
  if (!isAllowedOrigin(request.headers.get("origin"), request.url)) {
    return json(403, { ok: false, error: "This form can only be sent from wayneomni.com." });
  }

  let body;
  try {
    body = await readBody(request);
  } catch {
    return json(400, { ok: false, error: "Couldn't read the form. Please try again." });
  }

  // Honeypot: pretend success so bots learn nothing.
  if (clean(body.fax, 200)) return json(200, { ok: true });

  const { lang, email, name, consent, errors } = validateChecklist(body);
  if (Object.keys(errors).length) {
    return json(422, { ok: false, error: Object.values(errors)[0], fields: errors });
  }

  const ip = request.headers.get("cf-connecting-ip") || "";
  const tokenOk = await verifyTurnstile(env, clean(body["cf-turnstile-response"] ?? body.turnstile, 4096), ip);
  if (!tokenOk) {
    return json(400, {
      ok: false,
      error: lang === "zh" ? "防垃圾验证未通过，请刷新页面后再试。" : "The spam check didn't pass. Please refresh the page and try again.",
    });
  }

  const cfg = CHECKLIST[lang];
  const day = new Date().toISOString().slice(0, 10);
  const key = (await sha256Hex(`${email}:${lang}:${day}`)).slice(0, 32);
  const page = clean(body.page, 200) || (lang === "zh" ? "/zh/google-ads-audit-checklist/" : "/google-ads-audit-checklist/");
  const host = new URL(request.url).hostname;
  const ipHash = ip ? (await sha256Hex(`${env.IP_SALT || "wayne-omni-leads"}:${ip}`)).slice(0, 32) : null;
  const id = crypto.randomUUID();

  try {
    await saveChecklistLead(env, {
      id,
      created_at: new Date().toISOString(),
      name,
      email,
      brief: lang === "zh" ? "Google Ads 自查清单下载（中文）" : "Google Ads audit checklist download (EN)",
      consent,
      source_page: `${host}${page}`.slice(0, 250),
      country: request.cf?.country || request.headers.get("cf-ipcountry") || null,
      ip_hash: ipHash,
      user_agent: clean(request.headers.get("user-agent"), 300) || null,
      first_touch: clean(body.first_touch, 200) || null,
    });
  } catch (error) {
    console.error("checklist lead insert failed", error);
  }

  const task = sendChecklist({ id, email, name, lang, page, env, key }).catch((error) => console.error("checklist send failed", error));
  if (typeof waitUntil === "function") waitUntil(task);
  else await task;

  return json(200, { ok: true, id, lang, pdfUrl: cfg.pdfUrl });
}
