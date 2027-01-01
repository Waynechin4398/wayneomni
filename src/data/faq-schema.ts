// FAQPage structured data, shared by FaqBlock and the articles. An article's FAQ is read from its own body.
interface Faq { question: string; answer: string }

/** JSON for the ld+json script tag. "<" is escaped, so an answer that mentions "</script>" cannot close the tag. */
export const faqPageJson = (faqs: Faq[]) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  }).replaceAll("<", "\\u003c");

const headingNames = "frequently asked questions|faqs?|常见问题|soalan lazim";
const faqHeading = new RegExp(`^(?:${headingNames})[:：]?$`, "i");
const mentionsFaq = new RegExp(`<h\\d\\b[^>]*>(?:(?!</h)[\\s\\S])*?(?:${headingNames})`, "i");

// Where an answer ends: the next <h3> or <h2>, a divider, or the article's closing call to action. That is a later
// paragraph that opens in bold and links to WhatsApp, and some articles have no divider above it.
const answerEnd = /(?=<h[23]\b|<hr\b|(?<!<\/h3>\s*)<p><strong>(?:(?!<\/p>)[\s\S])*?href="https:\/\/wa\.me\/)/;

const inlineTag = /^(?:a|abbr|b|code|del|em|i|img|kbd|mark|s|small|span|strong|sub|sup|u)$/;

/** The words a reader sees, with a line break between paragraphs, list items and table cells. */
const visibleText = (html: string) =>
  html
    .replace(/\s+/g, " ")
    .replace(/<\/?(\w+)(?:"[^"]*"|'[^']*'|[^'">])*>/g, (_, tag) => (inlineTag.test(tag) ? "" : "\n"))
    .replace(/ *\n\s*/g, "\n")
    .replace(/ {2,}/g, " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .trim();

/** The questions and answers in an article's FAQ. A slip in the Markdown prints a warning and never stops the build. */
export function articleFaqs({ filePath, rendered }: { filePath?: string; rendered?: { html: string } }) {
  const html = (rendered?.html ?? "").replace(/<!--[\s\S]*?-->/g, "");
  const faqs: Faq[] = [];
  let inFaq = false;
  for (const part of html.split(answerEnd)) {
    const [, level, heading, body] = part.match(/^<h([23])\b[^>]*>([\s\S]*?)<\/h\1>([\s\S]*)/) ?? [];
    if (!level) continue;
    const question = visibleText(heading);
    const answer = visibleText(body);
    if (level === "2") inFaq = faqHeading.test(question);
    else if (inFaq && question && answer) faqs.push({ question, answer });
  }
  if (!faqs.length && mentionsFaq.test(html)) {
    // Astro prints the page path without a line break, so the warning starts on a new line.
    console.warn(`\nWARN ${filePath}: has an FAQ heading but no readable question, so the page gets no FAQPage. Use "## Frequently asked questions", then "### Question" with the answer below it.`);
  }
  return faqs;
}
