export type Locale = "en" | "zh";

export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  zh: "zh-Hans",
};

export const OG_LOCALE: Record<Locale, string> = {
  en: "en_MY",
  zh: "zh_CN",
};

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const clean = pathname.replace(/\/+$/, "");
  return `${clean}/`;
}

export function isZhPath(pathname: string): boolean {
  const p = normalizePath(pathname);
  return (
    p === "/zh/" ||
    p.startsWith("/zh/") ||
    p === "/marketing-team/zh/" ||
    p === "/pdpa/zh/" ||
    p === "/hardware-store-ads/"
  );
}

/**
 * Maps any page path to its exact counterpart in the target language.
 * Falls back to "/zh/" or "/" when no direct counterpart exists.
 */
export function getAlternatePath(pathname: string, target: Locale): string {
  const p = normalizePath(pathname);

  // Special live bilingual pairs that must keep their existing URLs intact
  if (p === "/marketing-team/" || p === "/marketing-team/zh/") {
    return target === "zh" ? "/marketing-team/zh/" : "/marketing-team/";
  }
  if (p === "/pdpa/" || p === "/pdpa/zh/" || p === "/pdpa/ms/") {
    return target === "zh" ? "/pdpa/zh/" : "/pdpa/";
  }

  // Standalone Chinese-only landing page (no EN counterpart)
  if (p === "/hardware-store-ads/") {
    return target === "zh" ? "/hardware-store-ads/" : "/";
  }

  // Hidden / non-paired routes
  if (p === "/chatgpt-pixel/" || p === "/404/" || p === "/404.html/") {
    return target === "zh" ? "/zh/" : "/";
  }

  // /work/ is hidden (redirects to /services/)
  if (p === "/work/" || p.startsWith("/work/")) {
    return target === "zh" ? "/zh/services/" : "/services/";
  }

  if (target === "zh") {
    if (p === "/zh/" || p.startsWith("/zh/")) return p;
    if (p === "/") return "/zh/";
    return `/zh${p}`;
  } else {
    if (p === "/zh/") return "/";
    if (p.startsWith("/zh/")) return p.slice(3);
    return p;
  }
}

export interface HreflangLink {
  hreflang: string;
  href: string;
}

/**
 * Returns hreflang alternate links for paired pages, or [] for standalone/hidden pages.
 */
export function getHreflangLinks(pathname: string, siteOrigin: URL | undefined): HreflangLink[] {
  if (!siteOrigin) return [];
  const p = normalizePath(pathname);

  // Standalone or utility pages without bilingual pairing
  if (
    p === "/hardware-store-ads/" ||
    p === "/chatgpt-pixel/" ||
    p === "/404/" ||
    p === "/404.html/" ||
    p === "/work/" ||
    p.startsWith("/work/")
  ) {
    return [];
  }

  if (p === "/pdpa/" || p === "/pdpa/zh/" || p === "/pdpa/ms/") {
    const enUrl = new URL("/pdpa/", siteOrigin).toString();
    const zhUrl = new URL("/pdpa/zh/", siteOrigin).toString();
    const msUrl = new URL("/pdpa/ms/", siteOrigin).toString();
    return [
      { hreflang: "en", href: enUrl },
      { hreflang: "zh-Hans", href: zhUrl },
      { hreflang: "ms", href: msUrl },
      { hreflang: "x-default", href: enUrl },
    ];
  }

  const enPath = getAlternatePath(p, "en");
  const zhPath = getAlternatePath(p, "zh");
  const enUrl = new URL(enPath, siteOrigin).toString();
  const zhUrl = new URL(zhPath, siteOrigin).toString();

  return [
    { hreflang: "en", href: enUrl },
    { hreflang: "zh-Hans", href: zhUrl },
    { hreflang: "x-default", href: enUrl },
  ];
}

export const SERVICE_GROUP_ZH: Record<string, string> = {
  Build: "建设",
  Acquire: "获客",
  Engage: "互动",
  Automate: "自动化",
};
