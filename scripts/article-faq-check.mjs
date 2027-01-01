import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { join } from "node:path";

// Run after the production build. Compares the FAQPage on every article with the FAQ a reader sees on the same page.
// It has its own rules for reading the page instead of using src/data/faq-schema.ts, so a mistake there shows up here.
// A mismatch fails. A formatting slip in an article, such as a question without an answer, only prints a warning.
const faqHeading = /^(frequently asked questions|faqs?|常见问题|soalan lazim)[:：]?$/i;
const flat = (text) => text.replace(/\s+/g, " ").trim();
const visible = (html) => flat(html
  .replace(/<\/?(br|p|[ou]l|li|table|t[rhd]|h\d|pre|div|blockquote)\b/g, " $&")
  .replace(/<("[^"]*"|'[^']*'|[^'">])+>/g, "")
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&"));

function visibleFaq(article) {
  const sections = article.split(/<h2\b[^>]*>/).slice(1).map((section) => section.split("</h2>"));
  const faqs = sections.filter(([heading]) => faqHeading.test(visible(heading))).flatMap(([, body]) => body.split(/<h3\b[^>]*>/).slice(1));
  return faqs.map((faq) => {
    const [question, rest] = faq.split("</h3>");
    const paragraphs = rest.split(/<hr\b/)[0].split(/(?<=<\/p>)/);
    // A WhatsApp link after the first paragraph is a call to action, however it is worded, and not part of the answer.
    const action = paragraphs.findIndex((paragraph, index) => index > 0 && paragraph.includes("https://wa.me/"));
    return { question: visible(question), answer: visible(paragraphs.slice(0, action < 0 ? undefined : action).join("")) };
  });
}

let articles = 0;
let faqPages = 0;
let answers = 0;
for (const path of (await readdir("dist", { recursive: true })).sort()) {
  if (!path.endsWith(".html")) continue;
  const html = await readFile(join("dist", path), "utf8");
  const start = html.indexOf('<article class="legal article-content"');
  if (start < 0) continue;
  articles++;
  const asked = visibleFaq(html.slice(start).split(/<aside class="article-lead-cta"|<\/article>/)[0].replace(/<!--[\s\S]*?-->/g, ""));
  const faq = asked.filter(({ answer }) => answer);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => {
    assert.doesNotThrow(() => JSON.parse(json), `${path}: JSON-LD parses`);
    const data = JSON.parse(json);
    return data["@graph"] ?? [data];
  }).filter((schema) => schema["@type"] === "FAQPage");
  assert.equal(schemas.length, faq.length ? 1 : 0, `${path}: one FAQPage if the article has an FAQ, otherwise none`);
  if (faq.length < asked.length) console.warn(`WARN ${path}: ${asked.length - faq.length} question(s) without an answer`);
  if (!faq.length) {
    console.warn(`WARN ${path}: no FAQPage, because no FAQ could be read`);
    continue;
  }
  const questions = schemas[0].mainEntity;
  assert.deepEqual(questions.map(({ name }) => flat(name)), faq.map(({ question }) => question), `${path}: same questions in the same order`);
  for (const [index, { question, answer }] of faq.entries()) {
    assert.equal(flat(questions[index].acceptedAnswer.text), answer, `${path}: answer to "${question}"`);
  }
  faqPages++;
  answers += faq.length;
}
assert.ok(faqPages > 0, "Expected articles with an FAQPage in dist");
console.log(`PASS: ${articles} articles, ${faqPages} with an FAQPage; ${answers} questions and answers match the page.`);
