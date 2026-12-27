import { expect, type Page } from "@playwright/test";
import { BEACON } from "../../src/domain/analytics.ts";
import { PAGES } from "../../src/domain/routes.ts";
import { PORTRAIT, SITE_ORIGIN } from "../../src/domain/site.ts";
import { ANALYTICS, answerForOthers, test } from "./giscus.ts";
import { ALL_PAGES } from "./pages.ts";

const PREVIEW = "https://ai-portfolio-platform-preview.example.workers.dev";
const ARTICLE = PAGES["epic-win"].en;
const onDomain = (path: string) => `${SITE_ORIGIN}${path}`;

/** The addresses that the page asks the analytics for, from now on. */
function requestsToService(page: Page): string[] {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (ANALYTICS.includes(new URL(request.url()).host)) requests.push(request.url());
  });
  return requests;
}

const open = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" });
const textOf = (page: Page) => page.locator("body").innerText();

test("the files of the site are served at the domain", async ({ page }) => {
  await open(page, onDomain("/"));
  await expect(page.locator("h1")).toBeVisible();
});

for (const { path, status } of ALL_PAGES) {
  test.describe(path, () => {
    test("loads the script of the service once on the domain", async ({ page }) => {
      const requests = requestsToService(page);
      const hosts = new Set<string>();
      page.on("request", (request) => hosts.add(new URL(request.url()).host));
      const response = await open(page, onDomain(path));
      expect(response?.status()).toBe(status);
      expect(requests).toEqual([BEACON.src]);
      const script = page.locator(`script[src="${BEACON.src}"]`);
      await expect(script).toHaveAttribute("data-cf-beacon", BEACON.settings);
      expect([...hosts]).toEqual([new URL(SITE_ORIGIN).host, new URL(BEACON.src).host]);
    });

    test("contacts no analytics in the local container", async ({ page }) => {
      const requests = requestsToService(page);
      await open(page, path);
      expect(requests).toEqual([]);
    });

    test("shows the same when the service fails", async ({ page }) => {
      await open(page, onDomain(path));
      const text = await textOf(page);
      const errors: Error[] = [];
      page.on("pageerror", (error) => errors.push(error));
      await page.route(
        (url) => ANALYTICS.includes(url.host),
        (route) => route.abort(),
      );
      const failed = page.waitForEvent("requestfailed", (request) => request.url() === BEACON.src);
      await open(page, onDomain(path));
      await failed;
      expect(await textOf(page)).toBe(text);
      expect(errors).toEqual([]);
    });

    test("shows the same without JavaScript, and contacts nobody", async ({
      page,
      browser,
      baseURL,
    }) => {
      await open(page, onDomain(path));
      const text = await textOf(page);
      const context = await browser.newContext({ javaScriptEnabled: false });
      await answerForOthers(context, baseURL ?? "");
      const plain = await context.newPage();
      const requests = requestsToService(plain);
      await open(plain, onDomain(path));
      expect(await textOf(plain)).toBe(text);
      expect(requests).toEqual([]);
      await context.close();
    });
  });
}

test("a preview is not counted", async ({ page }) => {
  const requests = requestsToService(page);
  await open(page, `${PREVIEW}/`);
  await expect(page.locator("h1")).toBeVisible();
  expect(requests).toEqual([]);
});

test("a jump to a section is not asked to be counted", async ({ page }) => {
  await open(page, onDomain("/"));
  const settings = await page.locator(`script[src="${BEACON.src}"]`).getAttribute("data-cf-beacon");
  expect(JSON.parse(settings ?? "")).toMatchObject({ spa: false });
});

test("the session of a reader is not sent, then or on the next page", async ({ page }) => {
  const requests = requestsToService(page);
  await open(page, onDomain(`${ARTICLE}?giscus=session`));
  await expect(page).toHaveURL(onDomain(ARTICLE));
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);

  await page.locator('a[href="/"]').first().click();
  await expect.poll(() => requests).toEqual([BEACON.src]);
  expect(await page.evaluate(() => document.referrer)).toBe(onDomain(ARTICLE));
});

test("the script of the service waits for the images", async ({ page }) => {
  const order: string[] = [];
  page.on("request", (request) => {
    if (request.url() === BEACON.src) order.push("analytics");
  });
  page.on("requestfinished", (request) => {
    if (request.url() === onDomain(PORTRAIT)) order.push("image");
  });
  await page.route(onDomain(PORTRAIT), async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.fallback();
  });
  await open(page, onDomain("/"));
  await expect.poll(() => order).toEqual(["image", "analytics"]);
});
