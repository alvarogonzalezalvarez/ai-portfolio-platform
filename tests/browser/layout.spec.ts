import { readFileSync } from "node:fs";
import { expect, type Locator, type Page } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { fileWidths } from "./images.ts";
import { ALL_PAGES } from "./pages.ts";
import { test } from "./giscus.ts";

const HOMES = LOCALES.map((locale) => PAGES.home[locale]);
const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));
/** The sections that the menu leads to. */
const MENU_SECTIONS = ["#about", "#personal-projects", "#resume", "#portfolio", "#contact"];
/** Every section with its title at the side on a wide window. */
const SECTIONS = [
  "#about",
  "#personal-projects",
  "#latest-article",
  "#resume",
  "#portfolio",
  "#contact",
];

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("The element is not shown");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

function styleOf(locator: Locator) {
  return locator.evaluate((element) => {
    const { color, fontFamily, fontSize, fontStyle, fontWeight } = getComputedStyle(element);
    return { color, fontFamily, fontSize, fontStyle, fontWeight };
  });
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

/** How many of the elements each row has. */
async function rowsOf(page: Page, selector: string): Promise<number[]> {
  const rows = new Map<number, number>();
  for (const item of await page.locator(selector).all()) {
    const { y } = await boxOf(item);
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
    expect(await rowsOf(page, "#portfolio li")).toEqual([2, 2, 2, 2]);
    expect(new Set(await rowsOf(page, "#personal-projects article"))).toEqual(new Set([1]));
  });

  test(`${path} uses one column on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 900 });
    await page.goto(path);
    for (const [label, content] of await pairs(page)) {
      expect(label.bottom).toBeLessThanOrEqual(content.y);
    }
    expect(await rowsOf(page, "#portfolio li")).toEqual(Array.from({ length: 8 }, () => 1));
    expect(new Set(await rowsOf(page, "#personal-projects article"))).toEqual(new Set([1]));
  });

  test(`${path} lets each work be opened from its whole panel`, async ({ page }) => {
    await page.goto(path);
    for (const work of await page.locator("#portfolio li").all()) {
      const link = await work.locator("a").getAttribute("href");
      const note = work.locator("p");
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

for (const path of HOMES) {
  for (const [width, most] of [
    [320, 3],
    [412, 2],
    [704, 1],
    [1280, 1],
  ] as const) {
    test(`${path} has at most ${most} lines in its menu at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const links = page.locator(".site-header nav:first-child li");
      await expect(links).toHaveCount(MENU_SECTIONS.length + 2);
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
      const lines = await rowsOf(page, ".site-header nav:first-child li");
      expect(lines.length).toBeLessThanOrEqual(most);
    });
  }

  // The widths around each change of the height that the menu reserves.
  for (const width of [320, 367, 368, 412, 703, 704, 1280]) {
    test(`${path} keeps the menu at hand at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      for (const section of MENU_SECTIONS) {
        // Without scrolling back: the link is where the visitor is.
        const link = page.locator(`.site-header a[href="${section}"]`);
        await expect(link).toBeInViewport();
        await link.click();
        await expect(page).toHaveURL(new RegExp(`${section}$`));
        // The address changes first, and then the page glides to the section.
        await expect(async () => {
          const menu = await boxOf(page.locator(".site-header"));
          const title = await boxOf(page.locator(section).locator("h2"));
          expect(menu.y).toBe(0);
          expect(title.y).toBeGreaterThanOrEqual(menu.bottom);
          expect(title.bottom).toBeLessThanOrEqual(900);
        }).toPass({ timeout: 4000 });
      }
    });
  }

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`${path} moves to a section with motion set to ${reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto(path);
      await page.locator('.site-header a[href="#contact"]').click();
      // The places the page goes through, one for each frame.
      const places = await page.evaluate(async () => {
        const found = new Set<number>();
        const end = performance.now() + 1500;
        while (performance.now() < end) {
          await new Promise(requestAnimationFrame);
          found.add(Math.round(window.scrollY));
        }
        return found.size;
      });
      if (reducedMotion === "reduce") expect(places).toBeLessThanOrEqual(2);
      else expect(places).toBeGreaterThan(5);
    });
  }

  test(`${path} lets the menu go in a very low window`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto(`${path}#contact`);
    await expect(page.locator(".site-header")).not.toBeInViewport();
  });

  test(`${path} lets the menu go when it would fill a narrow window`, async ({ page }) => {
    await page.setViewportSize({ width: 319, height: 900 });
    await page.goto(`${path}#contact`);
    await expect(page.locator(".site-header")).not.toBeInViewport();
  });

  for (const forcedColors of ["none", "active"] as const) {
    test(`${path} shows the icon of each profile, forced colours ${forcedColors}`, async ({
      page,
    }) => {
      await page.emulateMedia({ forcedColors });
      await page.goto(path);
      const links = await page.locator(".profiles a").evaluateAll((elements) =>
        elements.map((element) => {
          const { maskImage, width, backgroundColor } = getComputedStyle(element, "::before");
          return {
            name: element.textContent?.trim() ?? "",
            icon: decodeURIComponent(maskImage),
            width: parseFloat(width),
            colour: backgroundColor,
            linkColour: getComputedStyle(element).color,
          };
        }),
      );
      // In the header and in the contact section.
      expect(links.map(({ name }) => name)).toEqual(
        Array.from({ length: 2 }, () => ["LinkedIn", "GitHub", "X"]).flat(),
      );
      for (const { name, icon, width, colour, linkColour } of links) {
        const file = readFileSync(`src/assets/icons/${name.toLowerCase()}.svg`, "utf8");
        const shape = / d="([^"]+)"/.exec(file)?.[1];
        expect(shape).toBeTruthy();
        expect(icon, name).toContain(shape);
        expect(width).toBeGreaterThan(10);
        expect(colour, name).toBe(linkColour);
      }
    });
  }
}

for (const path of ARTICLES) {
  test(`${path} starts its title and its text at the same place`, async ({ page }) => {
    for (const width of [412, 768, 959, 960, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const text = await boxOf(page.locator(".prose > p").first());
      for (const part of ["h1", ".lead", "p:has(time)"]) {
        const box = await boxOf(page.locator(`.masthead ${part}`));
        expect(Math.abs(box.x - text.x), `${part} at ${width}`).toBeLessThanOrEqual(1);
      }
    }
  });

  for (const width of [412, 1280]) {
    test(`${path} has its introduction below the title at ${width} pixels`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path.startsWith("/es/") ? PAGES.home.es : PAGES.home.en);
      const home = await styleOf(page.locator(".masthead .lead"));
      await page.goto(path);
      const introduction = page.locator(".masthead .lead");
      const box = await boxOf(introduction);
      expect(box.y).toBeGreaterThanOrEqual((await boxOf(page.locator("h1"))).bottom);
      expect(box.bottom).toBeLessThanOrEqual((await boxOf(page.locator(".masthead time"))).y);
      const own = await styleOf(introduction);
      expect(own).toEqual(home);
      const text = await styleOf(page.locator(".prose > p").first());
      expect(parseFloat(own.fontSize)).toBeGreaterThan(parseFloat(text.fontSize));
    });
  }

  test(`${path} has its cover at the middle of the texts of its header`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const cover = await boxOf(page.locator(".masthead img"));
    const first = await boxOf(page.locator("h1"));
    const last = await boxOf(page.locator(".masthead .tags"));
    expect(Math.abs(cover.y + cover.bottom - first.y - last.bottom) / 2).toBeLessThanOrEqual(1);
  });

  test(`${path} centres its content`, async ({ page }) => {
    for (const width of [768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      for (const selector of [".prose > p", ".prose > h2", ".prose img", ".prose > pre"]) {
        await expect(page.locator(selector).first()).toBeVisible();
      }
      // Also the diagrams, which are inside a figure and can be narrower than it.
      const parts = await page.locator(".prose > *, .prose figure img").evaluateAll((elements) =>
        elements.map((element) => {
          const { left, right } = element.getBoundingClientRect();
          return { name: element.outerHTML.slice(0, 60), sides: left + right };
        }),
      );
      for (const { name, sides } of parts) {
        expect(Math.abs(sides - width), name).toBeLessThanOrEqual(1);
      }
    }
  });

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
      for (const { src, shown, file } of await fileWidths(page)) {
        expect(shown, src).toBeGreaterThan(0);
        expect(shown, src).toBeLessThanOrEqual(src.includes("portrait") ? file / 2 : file);
      }
    }
  });
}

for (const { path } of ALL_PAGES.filter(({ status }) => status === 200)) {
  test(`${path} centres the text of the footer`, async ({ page }) => {
    await page.goto(path);
    const dot = page.locator("#footer .author");
    expect(await dot.evaluate((name) => getComputedStyle(name, "::before").content)).toContain("·");
    for (const width of [320, 412, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("#footer .plain")).toHaveCSS("text-align", "center");
      const rows = new Map<number, { left: number; right: number }>();
      for (const item of await page.locator("#footer li").all()) {
        const { x, y, right } = await boxOf(item);
        const row = rows.get(Math.round(y)) ?? { left: x, right };
        rows.set(Math.round(y), {
          left: Math.min(row.left, x),
          right: Math.max(row.right, right),
        });
      }
      expect(rows.size).toBeGreaterThan(0);
      for (const { left, right } of rows.values()) {
        expect(Math.abs(left + right - width)).toBeLessThanOrEqual(2);
      }
    }
  });
}
