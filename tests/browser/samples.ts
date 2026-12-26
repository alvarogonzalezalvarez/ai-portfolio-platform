import type { Page } from "@playwright/test";
import { PAGES, type Locale } from "../../src/domain/routes.ts";
import { DIAGRAM, DIAGRAM_PATH, sampleText, withEntries, withText } from "../samples/samples.ts";

/** Opens a page of the site after changing its HTML on its way to the browser. */
async function openChanged(page: Page, path: string, change: (html: string) => string) {
  await page.route(
    (url) => url.pathname === path,
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: change(await response.text()) });
    },
  );
  await page.goto(path);
}

/** The real article with a table, highlighted code and a diagram as its text. */
export async function openSampleArticle(page: Page, locale: Locale = "en") {
  await page.route(`**${DIAGRAM_PATH}`, (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: DIAGRAM }),
  );
  const text = await sampleText(locale);
  await openChanged(page, PAGES["epic-win"][locale], (html) => withText(html, text));
}

/** The real blog page with twelve invented articles in its list. */
export async function openSampleList(page: Page, locale: Locale = "en") {
  await openChanged(page, PAGES.blog[locale], (html) => withEntries(html, locale));
}
