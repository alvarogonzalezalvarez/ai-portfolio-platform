import { LOCALES, PAGES } from "../../src/domain/routes.ts";

/** Every page of the site, with the status it must answer. The last one is the error page. */
export const ALL_PAGES = [
  ...Object.values(PAGES).flatMap((page) =>
    LOCALES.map((locale) => ({ path: page[locale] as string, status: 200 })),
  ),
  { path: "/does-not-exist/", status: 404 },
];
