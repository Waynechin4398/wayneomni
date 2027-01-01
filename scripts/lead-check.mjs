import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { handleLeadRequest } from "../server/leads/handler.js";
import { normalisePhone } from "../server/leads/phone.js";

// Checks /api/lead for both forms against an in-memory copy of the leads table.
// Every outgoing request is intercepted: no real database, email or AI call. Needs Node 22.13+.
const migrations = await Promise.all(["0001_leads", "0002_lead_source"].map((name) => readFile(new URL(`../server/leads/migrations/${name}.sql`, import.meta.url), "utf8")));

function setup({ migrated = true, ai = true, ...env } = {}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migrations[0]);
  if (migrated) sqlite.exec(migrations[1]);
  const DB = {
    prepare: (sql) => ({
      bind: (...values) => {
        // D1 allows ?1-style reuse; node:sqlite takes the same values as named parameters.
        const params = Object.fromEntries(values.map((value, index) => [`?${index + 1}`, value]));
        return { first: async () => sqlite.prepare(sql).get(params), run: async () => sqlite.prepare(sql).run(params) };
      },
    }),
  };
  const mails = [], prompts = [];
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://api.resend.com/emails", "only the mocked email API may be called");
    mails.push(JSON.parse(options.body));
    return new Response(JSON.stringify({ id: `mock-${mails.length}` }));
  };
  const AI = { run: async (_model, input) => {
    prompts.push(input.messages);
    return { response: { summary: "摘要", services: ["Landing Pages"], priority: "high", priority_reason: "原因", questions: ["问题"], reply_subject: "Subject", reply_body: "你好，我是 Wayne。" } };
  } };
  const rows = () => sqlite.prepare("SELECT * FROM leads ORDER BY created_at, rowid").all();
  return { env: { DB, RESEND_API_KEY: "test", ...(ai ? { AI } : {}), ...env }, mails, prompts, rows, sqlite };
}

async function send(context, path, body, { json = true, ip = "203.0.113.9", origin = "https://wayneomni.com" } = {}) {
  const pending = [];
  const response = await handleLeadRequest(new Request(`https://wayneomni.com${path}`, {
    method: "POST",
    headers: { origin, "cf-connecting-ip": ip, ...(json ? { "content-type": "application/json", accept: "application/json" } : { "content-type": "application/x-www-form-urlencoded" }) },
    body: json ? JSON.stringify(body) : new URLSearchParams(body),
  }), context.env, (work) => pending.push(work));
  await Promise.all(pending);
  return response;
}

const quiet = async (work) => { const { error } = console; console.error = () => {}; try { return await work(); } finally { console.error = error; } };
const EMAIL = "/api/lead", PHONE = "/api/lead?form=hardware-store", MT_EN = "/api/lead?form=marketing-team-en", MT_ZH = "/api/lead?form=marketing-team-zh";
const brief = { name: "Test Person", email: "Test@Example.com", company: "Example Co", website: "example.com", brief: "We need more enquiries this month.", area: "Penang", consent: "on", page: "/contact/", heard: "Google search", first_touch: "google search · /" };
const visit = { name: "陈先生", phone: "012-345 6789", area: "蕉赖", item: "水管 <b>", consent: "on", page: "/hardware-store-ads/", first_touch: "chatgpt · /hardware-store-ads/" };
const mtEn = { name: "Alex Tan", phone: "+60 12-345 6789", business: "B2B custom packaging <script>", budget: "RM5,000", consent: "on", page: "/marketing-team/", first_touch: "chatgpt · /marketing-team/" };
const mtZh = { name: "林老板", phone: "012-345 6789", business: "定制衣柜和室内装修", budget: "RM4,000", consent: "on", page: "/marketing-team/zh/", first_touch: "chatgpt · /marketing-team/zh/" };
const tests = {
  "phone numbers": () => {
    for (const typed of ["012-345 6789", "0123456789", "+60 12-345 6789", "60123456789", "12 345 6789", "(012) 345 6789", "０１２３４５６７８９", "0060123456789"]) assert.equal(normalisePhone(typed), "+60123456789", typed);
    assert.equal(normalisePhone("011-2339 4398"), "+601123394398");
    assert.equal(normalisePhone("03-1234 5678"), "+60312345678");
    assert.equal(normalisePhone("+65 9123 4567"), "+6591234567");
    for (const typed of ["", undefined, "123", "abc", "012-345", "a@b.com", "0123456789012345", "+60 1"]) assert.equal(normalisePhone(typed), "", String(typed));
  },
  "contact form: saved, alert with reply-to, copy to the lead": async () => {
    const c = setup();
    const response = await send(c, EMAIL, brief);
    const result = await response.json();
    assert.deepEqual([response.status, result.ok, result.copy], [200, true, true]);
    const [row] = c.rows();
    assert.equal(row.email, "test@example.com");
    assert.equal(row.brief, "Lead plan: Area: Penang\n\nWe need more enquiries this month.");
    assert.equal(row.heard_from, "Google search");
    assert.match(row.copy_status, /^sent/);
    assert.equal(c.mails.length, 2);
    assert.equal(c.mails[0].reply_to, "test@example.com");
    assert.equal(c.mails[0].subject, "[High] New lead: Test Person — Example Co");
    assert.deepEqual(c.mails[1].to, ["test@example.com"]);
  },
  "contact form: ChatGPT Ads is a listed service, an unknown one is kept as text only": async () => {
    const c = setup();
    c.env.AI = { run: async (_model, input) => {
      c.prompts.push(input.messages);
      return { response: { summary: "Summary", services: ["ChatGPT Ads", "Unlisted Ads"], priority: "high", priority_reason: "Reason", questions: [], reply_subject: "Subject", reply_body: "Body" } };
    } };
    assert.equal((await send(c, EMAIL, { ...brief, service: "ChatGPT Ads" })).status, 200);
    assert.equal((await send(c, EMAIL, { ...brief, email: "other@example.com", service: "Unlisted Ads" })).status, 200);
    const [listed, unlisted] = c.rows();
    assert.equal(listed.brief, "Lead plan: Interested service: ChatGPT Ads · Area: Penang\n\nWe need more enquiries this month.");
    assert.equal(unlisted.brief, "Lead plan: Interested service: Unlisted Ads · Area: Penang\n\nWe need more enquiries this month.");
    for (const row of [listed, unlisted]) assert.deepEqual(JSON.parse(row.ai_summary).services, ["ChatGPT Ads"], "the AI can only tag listed services");
    for (const messages of c.prompts) assert.ok(JSON.stringify(messages).includes("TikTok Ads, ChatGPT Ads, Paid Media"), "the AI is told about ChatGPT Ads");
  },
  "contact form: email and brief stay required, limit stays per email": async () => {
    const c = setup();
    const missing = await send(c, EMAIL, { ...brief, email: "", brief: "" });
    assert.equal(missing.status, 422);
    assert.deepEqual(Object.keys((await missing.json()).fields), ["email", "brief"]);
    assert.equal((await send(c, EMAIL, { ...visit })).status, 422, "phone fields alone do not pass the contact form");
    assert.equal(c.rows().length, 0);
    const codes = [];
    for (let i = 0; i < 3; i += 1) codes.push((await send(c, EMAIL, brief, { ip: `203.0.113.${i}` })).status);
    assert.deepEqual(codes, [200, 200, 429]);
    assert.equal(c.mails.filter((mail) => mail.to[0] === "test@example.com").length, 1, "one copy per 24 hours");
  },
  "contact form without JavaScript": async () => {
    const c = setup();
    const ok = await send(c, EMAIL, brief, { json: false });
    assert.deepEqual([ok.status, ok.headers.get("location")], [303, "https://wayneomni.com/contact/thanks/"]);
    assert.match(await (await send(c, EMAIL, { name: "x" }, { json: false })).text(), /That didn't go through/);
  },
  "phone form: saved without email, one alert, no copy": async () => {
    const c = setup();
    const response = await send(c, PHONE, visit);
    const result = await response.json();
    assert.deepEqual([response.status, result.ok, result.copy], [200, true, false]);
    const [row] = c.rows();
    assert.equal(row.email, "");
    assert.equal(row.brief, "WhatsApp：+60123456789\n店在哪一区：蕉赖\n最想多卖：水管 <b>\n表单：五金店 AI 广告，想约见面");
    assert.equal(row.source_page, "wayneomni.com/hardware-store-ads/");
    assert.equal(row.first_touch, "chatgpt · /hardware-store-ads/");
    assert.equal(row.copy_status, "skipped: no email");
    assert.match(row.notify_status, /^sent/);
    assert.equal(c.mails.length, 1);
    const [alert] = c.mails;
    assert.ok(!("reply_to" in alert), "no empty reply-to");
    assert.equal(alert.subject, "[High] New lead: 陈先生 — 五金店，蕉赖");
    for (const part of ["+60123456789", "蕉赖", "https://wa.me/60123456789"]) assert.ok(alert.html.includes(part) && alert.text.includes(part), part);
    assert.ok(alert.html.includes("水管 &lt;b&gt;") && !alert.html.includes("水管 <b>") && !alert.html.includes("mailto:"));
    assert.ok(!JSON.stringify(c.prompts).includes("123456789"), "the number is not sent to the AI provider");
  },
  "phone form: optional product, no AI, migration 0002 missing": async () => {
    const c = setup({ migrated: false, ai: false });
    assert.equal((await send(c, PHONE, { ...visit, item: "" })).status, 200);
    assert.match(c.rows()[0].brief, /最想多卖：没有填/);
    assert.ok(c.mails[0].html.includes("https://wa.me/60123456789") && c.mails[0].text.includes("没有填"));
  },
  "phone form: Chinese field errors": async () => {
    const c = setup();
    const response = await send(c, PHONE, { phone: "123" });
    const { error, fields } = await response.json();
    assert.equal(response.status, 422);
    assert.deepEqual(Object.keys(fields), ["name", "phone", "area", "consent"]);
    for (const message of [error, ...Object.values(fields)]) assert.match(message, /[\u4e00-\u9fff]/);
    assert.equal(c.rows().length, 0);
  },
  "phone form: limit counts the number, however it is typed": async () => {
    const c = setup();
    const codes = [];
    for (const [i, phone] of ["012-345 6789", "+60123456789", "0123456789", "019-876 5432"].entries()) {
      const response = await send(c, PHONE, { ...visit, phone }, { ip: `203.0.113.${i}` });
      codes.push(response.status);
      if (response.status === 429) assert.match((await response.json()).error, /已经收到/);
    }
    assert.deepEqual(codes, [200, 200, 429, 200]);
    c.sqlite.exec("UPDATE leads SET created_at = '2020-01-01T00:00:00.000Z'");
    assert.equal((await send(c, PHONE, visit, { ip: "203.0.113.50" })).status, 200, "the limit expires");
    assert.equal((await send(c, EMAIL, brief, { ip: "203.0.113.51" })).status, 200, "email leads are counted separately");
  },
  "both forms: IP limit, honeypot, origin": async () => {
    const c = setup();
    for (let i = 0; i < 5; i += 1) assert.equal((await send(c, PHONE, { ...visit, phone: `012-345 678${i}` })).status, 200);
    const limited = await send(c, PHONE, { ...visit, phone: "019-876 5432" });
    assert.equal(limited.status, 429);
    assert.match((await limited.json()).error, /太多次/);
    assert.equal((await send(c, PHONE, { ...visit, fax: "bot" }, { ip: "198.51.100.1" })).status, 200);
    assert.equal(c.rows().length, 5, "honeypot is not saved");
    assert.equal((await send(c, PHONE, visit, { origin: "https://example.com" })).status, 403);
  },
  "phone form without JavaScript": async () => {
    const c = setup();
    const ok = await send(c, PHONE, visit, { json: false });
    assert.deepEqual([ok.status, ok.headers.get("location")], [303, "https://wayneomni.com/hardware-store-ads/#sent"]);
    const page = await (await send(c, PHONE, { ...visit, phone: "123" }, { json: false })).text();
    assert.ok(page.includes("没有送出去") && page.includes("https://wa.me/601123394398") && page.includes("/hardware-store-ads/#meet"));
  },
  "phone form: database failure asks to retry": () => quiet(async () => {
    const c = setup();
    c.sqlite.exec("DROP TABLE leads");
    const response = await send(c, PHONE, visit);
    assert.equal(response.status, 500);
    assert.match((await response.json()).error, /再试一次/);
    assert.equal(c.mails.length, 0);
  }),
  "marketing-team EN form: saved without email, shows page + English, phone omitted from AI": async () => {
    const c = setup();
    const response = await send(c, MT_EN, mtEn);
    const result = await response.json();
    assert.deepEqual([response.status, result.ok, result.copy], [200, true, false]);
    assert.ok(result.id);
    const [row] = c.rows();
    assert.equal(row.email, "");
    assert.equal(row.brief, "WhatsApp：+60123456789\nBusiness sells: B2B custom packaging <script>\nMonthly ad budget: RM5,000\nForm: Marketing team landing page (English)");
    assert.equal(row.source_page, "wayneomni.com/marketing-team/");
    assert.equal(row.copy_status, "skipped: no email");
    assert.equal(c.mails.length, 1);
    const [alert] = c.mails;
    assert.equal(alert.subject, "[High] New lead: Alex Tan — Marketing team page (EN)");
    assert.ok(alert.html.includes("English (/marketing-team/)") && alert.text.includes("English (/marketing-team/)"));
    assert.ok(alert.html.includes("B2B custom packaging &lt;script&gt;") && !alert.html.includes("<script>"));
    assert.ok(alert.html.includes("https://wa.me/60123456789"));
    assert.ok(!JSON.stringify(c.prompts).includes("123456789"), "phone number is not sent to AI");
  },
  "marketing-team ZH form: saved without email, shows page + Chinese, optional budget": async () => {
    const c = setup({ ai: false });
    const response = await send(c, MT_ZH, { ...mtZh, budget: "" });
    const result = await response.json();
    assert.deepEqual([response.status, result.ok, result.copy], [200, true, false]);
    const [row] = c.rows();
    assert.equal(row.source_page, "wayneomni.com/marketing-team/zh/");
    assert.match(row.brief, /每月广告预算：没有填/);
    assert.match(row.brief, /AI 营销团队页面（中文）/);
    const [alert] = c.mails;
    assert.equal(alert.subject, "New lead: 林老板 — AI 营销团队页（中文）");
    assert.ok(alert.html.includes("中文 (/marketing-team/zh/)") && alert.text.includes("中文 (/marketing-team/zh/)"));
  },
  "marketing-team forms: validation, no-JS fallback, phone rate limit": async () => {
    const c = setup();
    const badEn = await send(c, MT_EN, { phone: "123" });
    assert.equal(badEn.status, 422);
    assert.deepEqual(Object.keys((await badEn.json()).fields), ["name", "phone", "business", "consent"]);
    const badZh = await send(c, MT_ZH, { phone: "123" });
    assert.equal(badZh.status, 422);
    for (const msg of Object.values((await badZh.json()).fields)) assert.match(msg, /[\u4e00-\u9fff]/);
    const noJsEn = await send(c, MT_EN, mtEn, { json: false });
    assert.deepEqual([noJsEn.status, noJsEn.headers.get("location")], [303, "https://wayneomni.com/marketing-team/#sent"]);
    const noJsZh = await send(c, MT_ZH, mtZh, { json: false, ip: "203.0.113.20" });
    assert.deepEqual([noJsZh.status, noJsZh.headers.get("location")], [303, "https://wayneomni.com/marketing-team/zh/#sent"]);
    const limited = await send(c, MT_EN, mtEn, { ip: "203.0.113.21" });
    assert.equal(limited.status, 429);
    assert.match((await limited.json()).error, /already received/i);
    const errPageEn = await (await send(c, MT_EN, { ...mtEn, phone: "123" }, { json: false })).text();
    assert.ok(errPageEn.includes("Could not send enquiry") && errPageEn.includes("/marketing-team/#enquire"));
    const errPageZh = await (await send(c, MT_ZH, { ...mtZh, phone: "123" }, { json: false })).text();
    assert.ok(errPageZh.includes("没有送出去") && errPageZh.includes("/marketing-team/zh/#enquire"));
  },
};

for (const [name, run] of Object.entries(tests)) {
  await run();
  console.log(`ok  ${name}`);
}
console.log(`PASS: ${Object.keys(tests).length} lead API checks.`);
