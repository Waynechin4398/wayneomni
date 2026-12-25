// POST /api/checklist — email the Google Ads audit checklist (lead magnet).
//
// Deliberately simpler than /api/lead: no D1 write and no AI triage.
// 1. Origin, honeypot, optional Turnstile, email + consent checks
// 2. Respond to the browser straight away
// 3. In the background: send the PDF link to the visitor, and a short note to Wayne
//
// Abuse guard: Resend idempotency keys are per address per day, so the form
// can send at most one checklist email to the same address in 24 hours.

import { isAllowedOrigin, verifyTurnstile } from "../leads/handler.js";
import { sendWithResend } from "../leads/email.js";

export const CHECKLIST = {
  title: "Google Ads account audit checklist",
  pdfUrl: "https://wayneomni.com/downloads/google-ads-audit-checklist.pdf",
  articleUrl: "https://wayneomni.com/insights/google-ads-audit-checklist/",
  pricingUrl: "https://wayneomni.com/pricing/?utm_source=checklist&utm_medium=email&utm_campaign=gads-audit",
  whatsappUrl: "https://wa.me/601123394398?text=Hi%20Wayne%2C%20I%20downloaded%20the%20Google%20Ads%20checklist.",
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
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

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

export function validateChecklist(body) {
  const email = clean(body.email, 254).toLowerCase();
  const name = clean(body.name, 120);
  const consent = ["on", "true", "yes", "1", true].includes(body.consent);
  const errors = {};
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (/https?:\/\//i.test(name)) errors.name = "Please enter your name without links.";
  if (!consent) errors.consent = "Please confirm I can email you the checklist.";
  return { email, name, errors };
}

export function buildChecklistEmail({ name }) {
  const hi = name ? `Hi ${name},` : "Hi,";
  const subject = "Your Google Ads audit checklist";
  const text = [
    hi,
    "",
    "Here's the 30-point Google Ads audit checklist you asked for:",
    CHECKLIST.pdfUrl,
    "",
    "Start with tracking and search terms. Most accounts I look at fail there first, and both are free to fix.",
    "",
    `The full guide behind each check: ${CHECKLIST.articleUrl}`,
    "",
    "If you'd like a second pair of eyes, reply to this email or WhatsApp me and I'll tell you the top fixes for your account.",
    `Prefer to pay for results? Our lead generation plans guarantee a set number of leads each month, with ad spend included: ${CHECKLIST.pricingUrl}`,
    "",
    "Wayne",
    "Wayne Omni",
  ].join("\n");
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.6;color:#111;max-width:560px">
<p>${escapeHtml(hi)}</p>
<p>Here's the 30-point Google Ads audit checklist you asked for:</p>
<p><a href="${CHECKLIST.pdfUrl}" style="display:inline-block;background:#d9ff3b;color:#111;padding:12px 18px;border-radius:999px;font-weight:700;text-decoration:none">Download the checklist (PDF)</a></p>
<p>Start with tracking and search terms. Most accounts I look at fail there first, and both are free to fix.</p>
<p>The full guide behind each check: <a href="${CHECKLIST.articleUrl}">Google Ads audit checklist</a>.</p>
<p>If you'd like a second pair of eyes, reply to this email or <a href="${CHECKLIST.whatsappUrl}">WhatsApp me</a> and I'll tell you the top fixes for your account.</p>
<p>Prefer to pay for results? Our <a href="${CHECKLIST.pricingUrl}">lead generation plans</a> guarantee a set number of leads each month, with ad spend included.</p>
<p>Wayne<br>Wayne Omni</p>
</div>`;
  return { subject, text, html };
}

export async function sendChecklist({ email, name, page, env, key }) {
  const message = buildChecklistEmail({ name });
  const copy = await sendWithResend(env, {
    from: setting(env, "COPY_FROM"),
    to: email,
    replyTo: setting(env, "REPLY_TO"),
    subject: message.subject,
    html: message.html,
    text: message.text,
    idempotencyKey: `checklist-copy-${key}`,
  });
  const note = `Checklist download: ${name || "(no name)"} <${email}> from ${page || "unknown page"}. Visitor email: ${copy.status}.`;
  const alert = await sendWithResend(env, {
    from: setting(env, "ALERT_FROM"),
    to: setting(env, "NOTIFY_TO"),
    replyTo: email,
    subject: `Checklist download: ${email}`,
    html: `<p>${escapeHtml(note)}</p><p>Not a lead request yet. A good moment for a short, personal follow-up in a few days.</p>`,
    text: `${note}\n\nNot a lead request yet. A good moment for a short, personal follow-up in a few days.`,
    idempotencyKey: `checklist-alert-${key}`,
  });
  return { copy, alert };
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

  const { email, name, errors } = validateChecklist(body);
  if (Object.keys(errors).length) {
    return json(422, { ok: false, error: Object.values(errors)[0], fields: errors });
  }

  const ip = request.headers.get("cf-connecting-ip") || "";
  const tokenOk = await verifyTurnstile(env, clean(body["cf-turnstile-response"] ?? body.turnstile, 4096), ip);
  if (!tokenOk) {
    return json(400, { ok: false, error: "The spam check didn't pass. Please refresh the page and try again." });
  }

  const day = new Date().toISOString().slice(0, 10);
  const key = (await sha256Hex(`${email}:${day}`)).slice(0, 32);
  const page = clean(body.page, 200);
  const task = sendChecklist({ email, name, page, env, key }).catch((error) => console.error("checklist send failed", error));
  if (typeof waitUntil === "function") waitUntil(task);
  else await task;

  return json(200, { ok: true, pdfUrl: CHECKLIST.pdfUrl });
}
