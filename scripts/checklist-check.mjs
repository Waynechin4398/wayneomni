import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { handleChecklistRequest } from "../server/checklist/handler.js";

// Local mocked test suite for POST /api/checklist (EN & ZH).
// Intercepts Resend fetch calls and uses an in-memory SQLite copy of the D1 leads table.
// Never sends live network requests or real emails.

const migrations = await Promise.all(
  ["0001_leads", "0002_lead_source"].map((name) =>
    readFile(new URL(`../server/leads/migrations/${name}.sql`, import.meta.url), "utf8"),
  ),
);

function setup(envOverrides = {}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migrations[0]);
  sqlite.exec(migrations[1]);
  const DB = {
    prepare: (sql) => ({
      bind: (...values) => {
        const params = Object.fromEntries(values.map((value, index) => [`?${index + 1}`, value]));
        return {
          first: async () => sqlite.prepare(sql).get(params),
          run: async () => sqlite.prepare(sql).run(params),
        };
      },
    }),
  };
  const mails = [];
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://api.resend.com/emails", "only mocked Resend API may be called");
    mails.push({
      headers: options.headers,
      body: JSON.parse(options.body),
    });
    return new Response(JSON.stringify({ id: `mock-ck-${mails.length}` }));
  };
  const rows = () => sqlite.prepare("SELECT * FROM leads ORDER BY created_at, rowid").all();
  return { env: { DB, RESEND_API_KEY: "test", ...envOverrides }, mails, rows };
}

async function post(context, body, { origin = "https://wayneomni.com", ip = "203.0.113.10", method = "POST" } = {}) {
  const pending = [];
  const req = new Request("https://wayneomni.com/api/checklist", {
    method,
    headers: {
      origin,
      "cf-connecting-ip": ip,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });
  const response = await handleChecklistRequest(req, context.env, (p) => pending.push(p));
  await Promise.all(pending);
  return response;
}

const BANNED_RE = /RM\s?800|RM\s?3,087|RM\s?3,746|KamiDental|guaranteed\s+lead|guaranteed\s+result|no\s+lock-in|month-to-month|SST|refund/i;

const tests = {
  "EN payload: 200 response, D1 row saved, EN first email HTML/text verified": async () => {
    const c = setup();
    const res = await post(c, {
      name: "Alex",
      email: "Alex@Example.com",
      consent: "on",
      lang: "en",
      page: "/google-ads-audit-checklist/",
      first_touch: "google search · /google-ads-audit-checklist/",
    });
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.lang, "en");
    assert.equal(data.pdfUrl, "https://wayneomni.com/downloads/google-ads-audit-checklist.pdf");
    assert.ok(data.id);

    // D1 mock row
    const rows = c.rows();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].email, "alex@example.com");
    assert.equal(rows[0].name, "Alex");
    assert.equal(rows[0].consent, 1);
    assert.equal(rows[0].status, "checklist");
    assert.equal(rows[0].source_page, "wayneomni.com/google-ads-audit-checklist/");
    assert.match(rows[0].copy_status, /^sent mock-ck-1/);
    assert.match(rows[0].notify_status, /^sent mock-ck-2/);

    // Visitor email + Wayne alert
    assert.equal(c.mails.length, 2);
    const visitor = c.mails[0].body;
    assert.deepEqual(visitor.to, ["alex@example.com"]);
    assert.equal(visitor.subject, "Your Google Ads audit checklist (3-page PDF)");
    assert.ok(visitor.html.includes("https://wayneomni.com/downloads/google-ads-audit-checklist.pdf"));
    assert.ok(visitor.html.includes("RM500/month"));
    assert.ok(visitor.html.includes("https://wayneomni.com/pricing/"));
    assert.ok(visitor.html.includes("WAYNE "));
    assert.ok(visitor.html.includes("MNI"));
    assert.ok(visitor.text.includes("RM500/month"));
    assert.ok(visitor.text.includes("https://wayneomni.com/pricing/"));
    assert.ok(visitor.text.includes("pay the platform directly from your own account"));
    assert.ok(visitor.text.includes("show you the platform's invoices"));
    assert.ok(!BANNED_RE.test(visitor.html), "EN email HTML must not contain banned/old pricing terms");
    assert.ok(!BANNED_RE.test(visitor.text), "EN email text must not contain banned/old pricing terms");
    assert.ok(!/Malaysian businesses/i.test(visitor.text), "EN email must not contain old Malaysia positioning");
  },

  "ZH payload: 200 response, D1 row saved, ZH first email HTML/text verified": async () => {
    const c = setup();
    const res = await post(c, {
      name: "陈先生",
      email: "chen@example.com",
      consent: "on",
      lang: "zh",
      page: "/zh/google-ads-audit-checklist/",
      first_touch: "direct · /zh/google-ads-audit-checklist/",
    });
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.lang, "zh");
    assert.equal(data.pdfUrl, "https://wayneomni.com/downloads/google-ads-audit-checklist-zh.pdf");

    const rows = c.rows();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].email, "chen@example.com");
    assert.equal(rows[0].name, "陈先生");
    assert.equal(rows[0].brief, "Google Ads 自查清单下载（中文）");
    assert.equal(rows[0].status, "checklist");

    assert.equal(c.mails.length, 2);
    const visitor = c.mails[0].body;
    assert.deepEqual(visitor.to, ["chen@example.com"]);
    assert.equal(visitor.subject, "你的 Google Ads 账户自查清单（3 页 PDF）");
    assert.ok(visitor.html.includes("https://wayneomni.com/downloads/google-ads-audit-checklist-zh.pdf"));
    assert.ok(visitor.html.includes("RM500 起"));
    assert.ok(visitor.html.includes("https://wayneomni.com/pricing/"));
    assert.ok(visitor.text.includes("RM500 起"));
    assert.ok(visitor.text.includes("平台直接向你扣款"));
    assert.ok(visitor.text.includes("平台官方发票") || visitor.text.includes("平台的官方发票"));
    assert.ok(!BANNED_RE.test(visitor.html), "ZH email HTML must not contain banned/old pricing terms");
    assert.ok(!BANNED_RE.test(visitor.text), "ZH email text must not contain banned/old pricing terms");
  },

  "Validation, honeypot, origin, and method checks": async () => {
    const c = setup();
    const badMethod = await post(c, {}, { method: "GET" });
    assert.equal(badMethod.status, 405);

    const badOrigin = await post(c, { email: "a@b.com", consent: "on" }, { origin: "https://evil.example" });
    assert.equal(badOrigin.status, 403);

    const hp = await post(c, { email: "bot@example.com", consent: "on", fax: "spam" });
    assert.equal(hp.status, 200);
    assert.equal(c.mails.length, 0);
    assert.equal(c.rows().length, 0);

    const badZh = await post(c, { email: "invalid", consent: "", lang: "zh" });
    assert.equal(badZh.status, 422);
    const badZhData = await badZh.json();
    assert.match(badZhData.fields.email, /电邮/);
    assert.match(badZhData.fields.consent, /打勾/);
  },
};

for (const [name, fn] of Object.entries(tests)) {
  await fn();
  console.log(`PASS: ${name}`);
}
console.log("All /api/checklist mocked checks passed.");
