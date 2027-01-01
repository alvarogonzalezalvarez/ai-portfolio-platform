import { SITE_ORIGIN } from "./site.ts";

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Language of the site root, offered to readers of any other language. */
export const DEFAULT_LOCALE: Locale = "en";

/** Every indexable page, with its path in each language. */
export const PAGES = {
  home: { en: "/", es: "/es/" },
  blog: { en: "/blog/", es: "/es/blog/" },
  "cache-lab": {
    en: "/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/",
    es: "/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/",
  },
  repository: {
    en: "/blog/governing-ai-agents-with-spec-driven-development/",
    es: "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/",
  },
  "epic-win": {
    en: "/blog/github-pages-cloudflare-and-google-domains-epic-win/",
    es: "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/",
  },
  privacy: { en: "/privacy/", es: "/es/privacidad/" },
} as const satisfies Record<string, Record<Locale, `/${string}`>>;

export type PageId = keyof typeof PAGES;

const isPageId = (key: string): key is PageId => key in PAGES;
export const PAGE_IDS: readonly PageId[] = Object.keys(PAGES).filter(isPageId);

/** The pages that are articles, each with its texts in `content/articles/<id>/`. */
export const ARTICLE_IDS = [
  "cache-lab",
  "repository",
  "epic-win",
] as const satisfies readonly PageId[];
export type ArticleId = (typeof ARTICLE_IDS)[number];

/** The RSS feed of each language. A feed is not a page, so it is not in `PAGES`. */
export const FEEDS = { en: "/blog/feed.xml", es: "/es/blog/feed.xml" } as const satisfies Record<
  Locale,
  `/${string}`
>;

/** Index of the Markdown versions, made for AI clients. */
export const LLMS_TXT = "/llms.txt";

/** Path of the Markdown version of the page at `path`. */
export function markdownPath(path: string): string {
  return `${path}index.md`;
}

/** Last part of the URL of a page, without slashes. */
export function slugOf(page: PageId, locale: Locale): string {
  return PAGES[page][locale].split("/").at(-2) ?? "";
}

export interface Alternate {
  hreflang: Locale | "x-default";
  href: string;
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).href;
}

export function pageUrl(page: PageId, locale: Locale): string {
  return absoluteUrl(PAGES[page][locale]);
}

/** Every language version of a page, itself included, then the default one. */
export function alternates(page: PageId): Alternate[] {
  return [
    ...LOCALES.map((locale) => ({ hreflang: locale, href: pageUrl(page, locale) })),
    { hreflang: "x-default", href: pageUrl(page, DEFAULT_LOCALE) },
  ];
}
