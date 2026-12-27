import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { CLIENT, GISCUS, test } from "./giscus.ts";

const ARTICLE = PAGES["epic-win"].en;
const VERSIONS = ARTICLE_IDS.flatMap((id) =>
  LOCALES.map((locale) => ({ locale, path: PAGES[id][locale] as string })),
);
const TITLES = { en: "Comments", es: "Comentarios" };
const WINDOWS = [
  { width: 412, height: 915 },
  { width: 1280, height: 720 },
];

/** How many times the script of giscus has been asked for. */
function requestsOf(page: Page): () => number {
  let requests = 0;
  page.on("request", (request) => {
    if (request.url() === CLIENT) requests++;
  });
  return () => requests;
}

/** Scrolls until the section is `below` pixels under the window, and lets the page react. */
async function scrollNear(page: Page, below: number) {
  await page.locator(".comments").evaluate((section, distance) => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight - distance, behavior: "instant" });
  }, below);
  await page.waitForTimeout(300);
}

const scrollToEnd = (page: Page) => scrollNear(page, -100_000);

/** A frame is there, so the script of giscus has run. */
async function loadComments(page: Page) {
  await page.locator(".comments").scrollIntoViewIfNeeded();
  await expect(page.locator(".giscus iframe")).toHaveCount(1);
}

for (const size of WINDOWS) {
  test.describe(`in a window of ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size });

    for (const { path } of VERSIONS) {
      test(`${path} contacts no other host until it is scrolled`, async ({ page, baseURL }) => {
        const hosts = new Set<string>();
        page.on("request", (request) => hosts.add(new URL(request.url()).host));
        await page.goto(path, { waitUntil: "networkidle" });
        expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
      });
    }

    test("the comments load one window height before them, and only once", async ({ page }) => {
      const requests = requestsOf(page);
      await page.goto(ARTICLE, { waitUntil: "networkidle" });
      await scrollNear(page, size.height + 50);
      expect(requests()).toBe(0);
      await scrollNear(page, size.height - 50);
      expect(requests()).toBe(1);
      await scrollToEnd(page);
      await scrollNear(page, size.height * 2);
      await scrollToEnd(page);
      expect(requests()).toBe(1);
    });
  });
}

test("the distance follows the height of the window", async ({ page }) => {
  const requests = requestsOf(page);
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto(ARTICLE, { waitUntil: "networkidle" });
  await page.setViewportSize({ width: 915, height: 412 });
  await scrollNear(page, 500);
  expect(requests()).toBe(0);
  await scrollNear(page, 350);
  expect(requests()).toBe(1);
});

// Chromium takes a percentage here as a part of the height, as the standard does not, so no
// behaviour in this browser tells the two apart.
test("the distance is given in pixels, which every browser reads alike", async ({ page }) => {
  await page.addInitScript(() => {
    const Observer = window.IntersectionObserver;
    window.IntersectionObserver = class extends Observer {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
        document.documentElement.dataset["margin"] = options?.rootMargin ?? "";
      }
    };
  });
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto(ARTICLE);
  await expect(page.locator("html")).toHaveAttribute("data-margin", "0px 0px 915px");
});

test("a reader who comes back from signing in gets the comments at once", async ({ page }) => {
  const requests = requestsOf(page);
  await page.goto(`${ARTICLE}?giscus=session`);
  await expect.poll(requests).toBe(1);
});

for (const { locale, path } of VERSIONS) {
  test(`${path} asks giscus for what the page says, and names its frame`, async ({ page }) => {
    await page.goto(path);
    await loadComments(page);
    const dataOf = (selector: string) =>
      page.locator(selector).evaluate((element) =>
        element
          .getAttributeNames()
          .filter((name) => name.startsWith("data-"))
          .toSorted()
          .map((name) => [name, element.getAttribute(name)]),
      );
    const asked = await dataOf(`script[src="${CLIENT}"]`);
    expect(asked).toEqual(await dataOf(".giscus"));
    expect(asked).toEqual(
      expect.arrayContaining([
        ["data-theme", "preferred_color_scheme"],
        ["data-lang", locale],
      ]),
    );
    await expect(page.locator(".giscus iframe")).toHaveAccessibleName(TITLES[locale]);
  });

  test(`${path} fits its comments to the column of text`, async ({ page }) => {
    for (const width of [320, 412, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await loadComments(page);
      const sides = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((element) => {
            const { left, right } = element.getBoundingClientRect();
            return [left, right];
          });
      const [frame, text] = [await sides(".giscus iframe"), await sides(".prose > p")];
      expect(frame[0]).toBeCloseTo(text[0] ?? 0, 0);
      expect(frame[1]).toBeCloseTo(text[1] ?? 0, 0);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scroll).toBeLessThanOrEqual(width);
    }
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} is accessible at its comments, ${colorScheme} scheme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      for (const size of WINDOWS) {
        await page.setViewportSize(size);
        await page.goto(path);
        await loadComments(page);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const found = violations.flatMap(({ id, nodes }) =>
          nodes.map(({ target }) => `${id} at ${target.join(" ")}`),
        );
        expect(found).toEqual([]);
      }
    });
  }

  test(`${path} keeps its link when giscus does not answer`, async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.route(`${GISCUS}/**`, (route) => route.abort());
    await page.goto(path);
    const failed = page.waitForEvent("requestfailed", (request) => request.url() === CLIENT);
    await scrollToEnd(page);
    await failed;
    await expect(page.locator(".comments p")).toHaveCount(2);
    await expect(page.locator(".comments a")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test.describe(`${path} without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("shows the article, and where its comments are", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main article .prose")).toBeVisible();
      await expect(page.locator(".comments p").first()).toBeVisible();
      await expect(page.locator(".comments a")).toHaveAttribute(
        "href",
        /github\.com.*\/discussions\/categories\/comments$/,
      );
    });
  });
}
