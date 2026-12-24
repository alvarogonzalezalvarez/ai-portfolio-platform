import { expect, test, type Locator, type Page } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { ALL_PAGES } from "./pages.ts";

const HOMES = LOCALES.map((locale) => PAGES.home[locale]);
const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));
const SECTIONS = ["#about", "#resume", "#portfolio", "#contact"];

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("The element is not shown");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

/** Pairs of boxes: the title of each section or the date of each job, and its content. */
async function pairs(page: Page) {
  const found = [];
  for (const section of SECTIONS) {
    const area = page.locator(section);
    found.push([
      await boxOf(area.locator("h2")),
      await boxOf(area.locator(".area-content")),
    ] as const);
  }
  const jobs = await page.locator("#resume .entry:has(.stack)").all();
  expect(jobs).toHaveLength(3);
  for (const job of jobs) {
    found.push([
      await boxOf(job.locator(".date")),
      await boxOf(job.locator(".details > p").first()),
    ] as const);
  }
  return found;
}

async function projectRows(page: Page): Promise<number[]> {
  const rows = new Map<number, number>();
  for (const project of await page.locator("#portfolio li").all()) {
    const { y } = await boxOf(project);
    rows.set(Math.round(y), (rows.get(Math.round(y)) ?? 0) + 1);
  }
  return [...rows.values()];
}

for (const path of HOMES) {
  test(`${path} uses side columns on a wide window`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    for (const [label, content] of await pairs(page)) {
      expect(label.right).toBeLessThanOrEqual(content.x);
      expect(label.y).toBeLessThan(content.bottom);
    }
    expect(await projectRows(page)).toEqual([2, 2, 2, 2, 2]);
  });

  test(`${path} uses one column on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 900 });
    await page.goto(path);
    for (const [label, content] of await pairs(page)) {
      expect(label.bottom).toBeLessThanOrEqual(content.y);
    }
    expect(await projectRows(page)).toEqual(Array.from({ length: 10 }, () => 1));
  });

  test(`${path} lets each project be opened from its whole panel`, async ({ page }) => {
    await page.goto(path);
    for (const project of await page.locator("#portfolio li").all()) {
      const link = await project.locator("a").getAttribute("href");
      const note = project.locator("p");
      await note.scrollIntoViewIfNeeded();
      const target = await note.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return document
          .elementFromPoint(x + width / 2, y + height / 2)
          ?.closest("a")
          ?.getAttribute("href");
      });
      expect(target).toBe(link);
    }
  });

  for (const width of [412, 1280]) {
    test(`${path} has the portrait in a circle at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const portrait = page.locator("#home img");
      const box = await boxOf(portrait);
      expect(box.width).toBeCloseTo(box.height, 1);
      await expect(portrait).toHaveCSS("border-radius", "50%");
    });
  }
}

for (const path of ARTICLES) {
  for (const width of [412, 768, 1280, 1920]) {
    test(`${path} has comfortable lines at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const averages = await page.locator("article p").evaluateAll((paragraphs) =>
        paragraphs.flatMap((paragraph) => {
          const { height } = paragraph.getBoundingClientRect();
          const lines = Math.round(height / parseFloat(getComputedStyle(paragraph).lineHeight));
          return lines > 2 ? [(paragraph.textContent?.trim().length ?? 0) / lines] : [];
        }),
      );
      expect(averages.length).toBeGreaterThan(0);
      expect(Math.max(...averages)).toBeLessThanOrEqual(80);
    });
  }
}

for (const { path } of ALL_PAGES) {
  test(`${path} does not enlarge its images`, async ({ page }) => {
    for (const width of [412, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const images = await page.locator("img").evaluateAll((elements) =>
        Promise.all(
          elements
            .filter((element) => element instanceof HTMLImageElement)
            .map(async (image) => {
              image.loading = "eager";
              await image.decode();
              const { width: shown } = image.getBoundingClientRect();
              return { src: image.src, shown, file: image.naturalWidth };
            }),
        ),
      );
      for (const { src, shown, file } of images) {
        expect(shown, src).toBeGreaterThan(0);
        expect(shown, src).toBeLessThanOrEqual(src.includes("portrait") ? file / 2 : file);
      }
    }
  });
}
