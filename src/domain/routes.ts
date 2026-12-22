import { SITE_ORIGIN } from "./site.ts";

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Language of the site root, offered to readers of any other language. */
export const DEFAULT_LOCALE: Locale = "en";

/** Every indexable page, with its path in each language. */
export const PAGES = {
  home: { en: "/", es: "/es/" },
} as const satisfies Record<string, Record<Locale, `/${string}`>>;

export type PageId = keyof typeof PAGES;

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
