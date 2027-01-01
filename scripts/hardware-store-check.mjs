import { access, readFile } from "node:fs/promises";
import assert from "node:assert/strict";

// Run after the production build. Guards the claims, links and fonts on /hardware-store-ads/.
const html = await readFile("dist/hardware-store-ads/index.html", "utf8");
const settings = JSON.parse(await readFile("src/data/hardware-store-ads.json", "utf8"));
const glyphs = await readFile("src/assets/fonts/landing-heading-glyphs.txt", "utf8");
const body = html.slice(html.indexOf("<body")).replace(/<script[\s\S]*?<\/script>/g, "");
const decode = (text) => text.replace(/<[^>]+>/g, "").replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16))).replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const text = decode(body);

assert.match(html, /<html lang="zh-Hans"/);
assert.ok(html.includes('<link rel="canonical" href="https://wayneomni.com/hardware-store-ads/"') || process.env.PUBLIC_SITE_URL, "canonical");
assert.ok(html.includes("G-WPMY8CH9ZJ"), "GA4 tag");
assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html), "no Google Fonts request");
await access(`dist${html.match(/property="og:image" content="(?:https?:\/\/[^/"]+)?([^"]+)"/)[1]}`);
assert.ok((await readFile("dist/sitemap.xml", "utf8")).includes("/hardware-store-ads/"), "sitemap");

// Claims
assert.ok(!text.includes("待补"), "no placeholder cases");
assert.ok(!text.includes("获客成本"), "50% is about the cost per enquiry");
const table = decode(body.match(/<div class="cmp"[\s\S]*?<\/section>/)[0]);
assert.ok(table.includes("每个月服务费RM7,000RM500 起") && !table.includes("广告费"), "price row compares service fees only");
assert.ok(!/计算器|含广告费|RM35|RM1,050|可以保证/.test(html), "retired copy stays out of the page, its metadata and its schema");
assert.equal(text.includes("24 小时"), settings.monitoring24h, "24-hour copy follows the monitoring24h switch");
assert.ok(text.includes("付钱不会改变 AI 的回答"));

// WhatsApp links work without JavaScript and name this page
const links = [...body.matchAll(/<a\b[^>]*href="(https:\/\/wa\.me\/[^"]+)"[^>]*>/g)];
assert.ok(links.length >= 7, `expected every WhatsApp button, got ${links.length}`);
for (const [tag, href] of links) {
  const url = new URL(href.replaceAll("&amp;", "&"));
  assert.equal(url.pathname, "/601123394398");
  assert.match(url.searchParams.get("text"), /^你好 Wayne，我开五金店，想了解 AI 广告。\[ref: 五金店广告页\]\n我的店在：$/);
  assert.ok(tag.includes('data-ga-event="contact_whatsapp"') && /data-ga-location="hardware_store_\w+"/.test(tag), "tracked");
}

// FAQ schema matches the visible answers
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(schema["@type"], "FAQPage");
assert.equal(schema.mainEntity.length, (body.match(/<details/g) ?? []).length);
for (const item of schema.mainEntity) assert.ok(text.includes(item.name) && text.includes(item.acceptedAnswer.text), item.name);

// Every heading character is in the heading font (see scripts/build-landing-fonts.sh)
const headings = [...body.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/g), ...body.matchAll(/<(p) class="(?:punch|race|say)"[^>]*>([\s\S]*?)<\/\1>/g)].map(([, , inner]) => decode(inner));
const missing = [...new Set(headings.join(""))].filter((character) => character.trim() && !glyphs.includes(character));
assert.deepEqual(missing, [], "heading characters missing from landing-heading-glyphs.txt");
console.log(`PASS: /hardware-store-ads/ claims, ${links.length} WhatsApp links, ${schema.mainEntity.length} FAQ answers and ${headings.length} headings.`);
