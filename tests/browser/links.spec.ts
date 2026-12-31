import { expect, type Locator, type Page } from "@playwright/test";
import { LOCALES, PAGES } from "../../src/domain/routes.ts";
import { test } from "./giscus.ts";

const NOTICES = { en: "Opens in a new tab", es: "Se abre en una pestaña nueva" };
const VERSIONS = LOCALES.flatMap((locale) =>
  [PAGES.home[locale], PAGES["epic-win"][locale]].map((path) => ({ locale, path })),
);
const OTHER = "<!doctype html><title>Another website</title>";

async function externalLinks(page: Page, base: string): Promise<Locator[]> {
  const own = [new URL(base).host, "alvarogonzalezalvarez.com"];
  const found = [];
  for (const link of await page.locator("a[href^='http']").all()) {
    const href = await link.getAttribute("href");
    if (!own.includes(new URL(href ?? "").host)) found.push(link);
  }
  expect(found.length).toBeGreaterThan(0);
  return found;
}

/** Follows the first link to another website, which the test answers, and gives its tab. */
async function follow(page: Page, base: string): Promise<Page> {
  const [link] = await externalLinks(page, base);
  if (!link) throw new Error("No link to another website");
  const href = await link.getAttribute("href");
  await page
    .context()
    .route(href ?? "", (route) => route.fulfill({ contentType: "text/html", body: OTHER }));
  const [tab] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
  await expect(tab).toHaveTitle("Another website");
  return tab;
}

for (const { locale, path } of VERSIONS) {
  test(`${path} describes its links to other websites, without naming them so`, async ({
    page,
    baseURL,
  }) => {
    await page.goto(path);
    for (const link of await externalLinks(page, baseURL ?? "")) {
      await expect(link).toHaveAccessibleDescription(NOTICES[locale]);
      await expect(link).toHaveAccessibleName(/\S/);
      await expect(link).not.toHaveAccessibleName(new RegExp(NOTICES[locale]));
    }
  });

  test(`${path} does not show the notice`, async ({ page }) => {
    await page.goto(path);
    const notice = page.getByText(NOTICES[locale]);
    await expect(notice).toHaveCount(1);
    await expect(notice).toBeHidden();
  });

  test(`${path} gives the other website no reference to it`, async ({ page, baseURL }) => {
    await page.goto(path);
    const tab = await follow(page, baseURL ?? "");
    expect(await tab.evaluate(() => window.opener === null)).toBe(true);
  });

  test.describe(`${path} without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("opens another website in a new tab, and stays", async ({ page, baseURL }) => {
      await page.goto(path);
      const address = page.url();
      const tab = await follow(page, baseURL ?? "");
      expect(tab).not.toBe(page);
      expect(page.url()).toBe(address);
      expect(page.context().pages()).toHaveLength(2);
    });
  });
}

for (const locale of LOCALES) {
  const path = PAGES.home[locale];
  const demo = { en: "Demo", es: "Demo (en inglés)" }[locale];

  test(`${path} names each link of a personal project with its project`, async ({ page }) => {
    await page.goto(path);
    const section = page.locator("#personal-projects");
    const names = [];
    for (const project of await section.locator("article").all()) {
      const heading = await project.locator("h3").innerText();
      for (const link of await project.locator("a").all()) {
        const name = `${await link.innerText()}: ${heading}`;
        await expect(link).toHaveAccessibleName(name);
        names.push(name);
      }
    }
    expect(names).toContain(`${demo}: Governed cache invalidation`);
    expect(new Set(names).size).toBe(names.length);
  });
}
