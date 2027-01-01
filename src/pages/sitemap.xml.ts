import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import siteData from "../data/site.json";

export const prerender = true;

const staticPaths = [
  "/",
  "/about/",
  "/ai-agents/",
  "/ai-visibility/",
  "/calculator/",
  "/contact/",
  "/hardware-store-ads/",
  "/insights/",
  "/marketing-team/",
  "/marketing-team/zh/",
  "/pricing/",
  "/services/",
  "/zh/",
  "/zh/about/",
  "/zh/ai-agents/",
  "/zh/ai-visibility/",
  "/zh/calculator/",
  "/zh/contact/",
  "/zh/insights/",
  "/zh/pricing/",
  "/zh/services/",
  ...(siteData.showWork ? ["/work/"] : []),
];

interface SitemapEntry {
  path: string;
  lastModified?: Date;
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'\"]/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    "\"": "&quot;",
  })[character] ?? character);

export const GET: APIRoute = async ({ site }) => {
  if (!site) {
    return new Response("Sitemap unavailable until PUBLIC_SITE_URL is configured.\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const [services, servicesZh, caseStudies, insights, insightsZh] = await Promise.all([
    getCollection("services", ({ data }) => !data.draft),
    getCollection("servicesZh", ({ data }) => !data.draft),
    getCollection("caseStudies", ({ data }) => !data.draft),
    getCollection("insights", ({ data }) => !data.draft),
    getCollection("insightsZh", ({ data }) => !data.draft),
  ]);

  const entries: SitemapEntry[] = [
    ...staticPaths.map((path) => ({ path })),
    ...services.map((entry) => ({ path: `/services/${entry.id}/` })),
    ...servicesZh.map((entry) => ({ path: `/zh/services/${entry.id}/` })),
    ...(siteData.showWork ? caseStudies : []).map((entry) => ({ path: `/work/${entry.id}/` })),
    ...insights.map((entry) => ({
      path: `/insights/${entry.id}/`,
      lastModified: entry.data.updatedDate ?? entry.data.publishDate,
    })),
    ...insightsZh.map((entry) => ({
      path: `/zh/insights/${entry.id}/`,
      lastModified: entry.data.updatedDate ?? entry.data.publishDate,
    })),
  ].sort((a, b) => a.path.localeCompare(b.path));

  const urls = entries.map(({ path, lastModified }) => {
    const location = escapeXml(new URL(path, site).toString());
    const lastmod = lastModified
      ? `<lastmod>${lastModified.toISOString().slice(0, 10)}</lastmod>`
      : "";
    return `<url><loc>${location}</loc>${lastmod}</url>`;
  }).join("");

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
