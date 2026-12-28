import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { TAG_IDS, tagName } from "../../src/domain/tags.ts";
import { DIAGRAM, ENTRIES, SAMPLE_SOURCE } from "../samples/samples.ts";
import { contrast, parseColour } from "./colours.ts";
import { fileWidths } from "./images.ts";
import { openSampleArticle, openSampleList } from "./samples.ts";
import { test } from "./giscus.ts";

const SCHEMES = ["light", "dark"] as const;
const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));
const FILTER = {
  en: { legend: "Filter by tag", all: "All" },
  es: { legend: "Filtrar por etiqueta", all: "Todos" },
} as const;

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("The element is not shown");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

/** `decode()` can reject a lazy image that has not started to load, so wait for it first. */
async function scrollToImage(image: Locator) {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveJSProperty("complete", true);
  await image.evaluate(async (element) => {
    if (!(element instanceof HTMLImageElement)) throw new Error("Not an image");
    await element.decode();
  });
}

/** The outline of the element with the focus, against what is around it. */
async function focusContrast(page: Page): Promise<number> {
  const { outline, style, around } = await page.evaluate(() => {
    const focused = document.activeElement;
    if (!focused) throw new Error("Nothing has the focus");
    const { outlineColor, outlineStyle } = getComputedStyle(focused);
    let behind = "none";
    for (let element = focused.parentElement; element; element = element.parentElement) {
      behind = getComputedStyle(element).backgroundColor;
      if (behind !== "rgba(0, 0, 0, 0)") break;
    }
    return { outline: outlineColor, style: outlineStyle, around: behind };
  });
  expect(style).toBe("solid");
  return contrast(parseColour(outline), parseColour(around));
}

for (const path of ARTICLES) {
  test(`${path} shows its images from lighter WebP files`, async ({ page, request }) => {
    await page.goto(path);
    const images = await page.locator(".prose img").all();
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      await scrollToImage(image);
      const { original, shown } = await image.evaluate((element) => {
        if (!(element instanceof HTMLImageElement)) throw new Error("Not an image");
        return { original: element.src, shown: element.currentSrc };
      });
      if (!/\.(png|jpe?g)$/.test(original)) continue;
      const [copy, source] = await Promise.all([request.get(shown), request.get(original)]);
      expect(copy.headers()["content-type"], shown).toBe("image/webp");
      expect((await copy.body()).length).toBeLessThan((await source.body()).length);
    }
  });
}

test("the width of a file is not taken from its markup", async ({ page }) => {
  // With `sizes`, `naturalWidth` says 400 here, so an enlarged image would look right.
  await page.goto(PAGES.blog.en);
  await page.locator("body").evaluate((body) => {
    const copy = "/blog/img/github-pages-cloudflare-google-domains-360.webp";
    body.innerHTML = `<img srcset="${copy} 360w" sizes="400px" width="400" alt="">`;
  });
  const [image] = await fileWidths(page);
  expect(image).toMatchObject({ shown: 400, file: 360 });
});

for (const locale of LOCALES) {
  const [home, blog] = [PAGES.home[locale], PAGES.blog[locale]];
  const portraitOf = async (page: Page, path: string, width: number) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const portrait = page.locator(".masthead .portrait");
    await expect(portrait).toHaveCSS("border-radius", "50%");
    const box = await boxOf(portrait);
    expect(box.width).toBeCloseTo(box.height, 1);
    return { box, title: await boxOf(page.locator("h1")) };
  };

  test(`${blog} has the portrait of ${home}`, async ({ page }) => {
    for (const width of [1280, 412]) {
      const own = await portraitOf(page, home, width);
      const { box, title } = await portraitOf(page, blog, width);
      expect([box.x, box.width]).toEqual([own.box.x, own.box.width]);
      if (width === 412) expect(box.bottom).toBeLessThanOrEqual(title.y);
    }
  });

  for (const article of ARTICLE_IDS.map((id) => PAGES[id][locale])) {
    test(`${article} has its cover in the place of the portrait`, async ({ page }) => {
      const portrait = await portraitOf(page, home, 1280);
      await page.goto(article);
      const cover = page.locator(".masthead img");
      await expect(cover).toHaveCount(1);
      await cover.evaluate(async (image) => {
        if (image instanceof HTMLImageElement) await image.decode();
      });
      const wide = await boxOf(cover);
      const proportions = await cover.evaluate((image) => {
        return Number(image.getAttribute("width")) / Number(image.getAttribute("height"));
      });
      expect(wide.width / wide.height).toBeCloseTo(proportions, 1);
      expect(wide.right).toBeCloseTo(portrait.box.right, 0);
      expect((await boxOf(page.locator("h1"))).right).toBeLessThanOrEqual(wide.x);

      await page.setViewportSize({ width: 412, height: 900 });
      const narrow = await boxOf(cover);
      expect(narrow.height).toBeLessThanOrEqual(100);
      expect(narrow.bottom).toBeLessThanOrEqual((await boxOf(page.locator("h1"))).y);
    });
  }

  for (const [name, open] of [
    ["the real articles", (page: Page) => page.goto(blog)],
    ["twelve articles", (page: Page) => openSampleList(page, locale)],
  ] as const) {
    test(`${blog} is compact with ${name}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await open(page);
      const entries = await page.locator("article.teaser").all();
      expect(entries.length).toBe(name === "twelve articles" ? 12 : ARTICLE_IDS.length);
      for (const entry of entries) {
        const image = await boxOf(entry.locator("img"));
        expect(image.right).toBeLessThanOrEqual((await boxOf(entry.locator("h3"))).x);
        expect((await boxOf(entry)).height).toBeLessThanOrEqual(320);
      }
      await page.setViewportSize({ width: 412, height: 900 });
      for (const entry of entries) {
        const image = await boxOf(entry.locator("img"));
        const title = await boxOf(entry.locator("h3"));
        expect(image.width).toBeLessThanOrEqual(412 / 3);
        expect(image.right).toBeLessThanOrEqual(title.x);
        // At the same height: they share part of it.
        expect(Math.max(image.y, title.y)).toBeLessThan(Math.min(image.bottom, title.bottom));
      }
    });
  }

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test(`${blog} shows only the articles with the chosen tag`, async ({ page }) => {
      await openSampleList(page, locale);
      const url = page.url();
      const group = page.getByRole("group", { name: FILTER[locale].legend });
      const all = group.getByRole("radio", { name: FILTER[locale].all, exact: true });
      const shown = async () => {
        // By their role, so that an article that a screen reader still finds is not hidden.
        const titles = await page.getByRole("article").getByRole("heading").allTextContents();
        return titles.map((title) => title.trim());
      };
      const every = ENTRIES.map(({ title }) => title);

      await expect(group.getByRole("radio")).toHaveCount(TAG_IDS.length + 1);
      await expect(all).toBeChecked();
      expect(await shown()).toEqual(every);
      for (const tag of TAG_IDS) {
        const expected = ENTRIES.filter(({ tags }) => tags.includes(tag));
        expect(expected.length).toBeGreaterThan(0);
        expect(expected.length).toBeLessThan(every.length);
        // On its name, as a reader does.
        await group.getByText(tagName(tag, locale), { exact: true }).click();
        expect(await shown(), tag).toEqual(expected.map(({ title }) => title));
        expect(page.url()).toBe(url);
      }
      await group.getByText(FILTER[locale].all, { exact: true }).click();
      expect(await shown()).toEqual(every);
    });

    test(`${blog} shows its real articles with each of their tags`, async ({ page }) => {
      await page.goto(blog);
      const group = page.getByRole("group", { name: FILTER[locale].legend });
      await expect(
        group.getByRole("radio", { name: FILTER[locale].all, exact: true }),
      ).toBeChecked();
      const entries = await page.locator("article.teaser").evaluateAll((elements) =>
        elements.map((entry) => ({
          title: entry.querySelector("h3")?.textContent?.trim() ?? "",
          tags: [...entry.querySelectorAll(".tags li")].map((tag) => tag.textContent?.trim()),
        })),
      );
      expect(entries).toHaveLength(ARTICLE_IDS.length);
      for (const tag of TAG_IDS) {
        const name = tagName(tag, locale);
        await group.getByText(name, { exact: true }).click();
        const expected = entries.filter(({ tags }) => tags.includes(name));
        expect(expected.length).toBeGreaterThan(0);
        const shown = await page.getByRole("article").getByRole("heading").allTextContents();
        expect(
          shown.map((title) => title.trim()),
          name,
        ).toEqual(expected.map(({ title }) => title));
      }
    });
  });

  test(`${blog} lets the keyboard choose every tag`, async ({ page }) => {
    for (const colorScheme of SCHEMES) {
      await page.emulateMedia({ colorScheme });
      await page.goto(blog);
      const options = page.getByRole("radio");
      await options.first().focus();
      for (let index = 0; index <= TAG_IDS.length; index++) {
        await expect(options.nth(index)).toBeFocused();
        await expect(options.nth(index)).toBeChecked();
        expect(await focusContrast(page)).toBeGreaterThanOrEqual(3);
        await page.keyboard.press("ArrowDown");
      }
      await expect(options.first()).toBeChecked();
    }
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625 });

    test(`${blog} has light images`, async ({ page, request }) => {
      await page.goto(blog);
      const images = await page
        .locator("main article img")
        .evaluateAll((elements) =>
          elements.map((image) => (image instanceof HTMLImageElement ? image.currentSrc : "")),
        );
      expect(images.length).toBeGreaterThan(0);
      for (const image of images) {
        const file = await request.get(image);
        expect(file.headers()["content-type"]).toBe("image/webp");
        expect((await file.body()).length).toBeLessThanOrEqual(30_000);
      }
    });

    test(`${blog} loads the last images when the reader gets to them`, async ({ page }) => {
      const requested = new Set<string>();
      page.on("request", (request) => {
        const entry = new URL(request.url()).searchParams.get("entry");
        if (entry) requested.add(entry);
      });
      await openSampleList(page, locale);
      await page.waitForLoadState("networkidle");
      expect([...requested]).toEqual(expect.arrayContaining(["0", "1", "2"]));
      expect(requested.has("11")).toBe(false);
      await expect(page.locator("article img[loading=lazy]")).toHaveCount(9);
      await page.locator("article.teaser").last().scrollIntoViewIfNeeded();
      await expect(() => expect(requested.has("11")).toBe(true)).toPass({ timeout: 4000 });
    });
  });
}

for (const width of [320, 412]) {
  test(`wide content of an article scrolls on its own at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openSampleArticle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const areas = [
      page.getByRole("group", { name: "Table: Checks of each change" }),
      page.getByRole("group", { name: "Code", exact: true }).first(),
      page.getByRole("group", { name: "Diagram: The way of a change" }),
    ];
    for (const area of areas) {
      await area.scrollIntoViewIfNeeded();
      const { inside, shown } = await area.evaluate((element) => ({
        inside: element.scrollWidth,
        shown: element.clientWidth,
      }));
      expect(inside).toBeGreaterThan(shown);
      await area.focus();
      // The keyboard, and not only the pointer, moves it up to its end.
      await expect(async () => {
        await page.keyboard.press("ArrowRight");
        const left = await area.evaluate((element) => element.scrollLeft + element.clientWidth);
        expect(left).toBeGreaterThanOrEqual(inside - 1);
      }).toPass({ timeout: 8000, intervals: [30] });
    }
  });
}

test("no word of a table is split on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openSampleArticle(page);
  await page.evaluate(() => document.fonts.ready);
  const words = await page.locator(".prose table").evaluate((table) => {
    const walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
    const found: { word: string; lines: number }[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      for (const match of (node.textContent ?? "").matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        found.push({ word: match[0], lines: range.getClientRects().length });
      }
    }
    return found;
  });
  expect(words.length).toBeGreaterThan(20);
  expect(words.filter(({ lines }) => lines !== 1)).toEqual([]);
});

for (const colorScheme of SCHEMES) {
  test(`the areas of an article show their focus with the ${colorScheme} scheme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await openSampleArticle(page);
    const areas = await page.locator('.prose [tabindex="0"]').count();
    expect(areas).toBe(7);
    const reached = new Set<string>();
    // From the last link before the text, the Tab key stops at each area.
    await page.locator(".languages a").focus();
    for (let step = 0; step < areas; step++) {
      await page.keyboard.press("Tab");
      const area = await page.evaluate(() => document.activeElement?.closest(".prose [role]"));
      expect(area).not.toBeNull();
      reached.add(await page.evaluate(() => document.activeElement?.textContent ?? ""));
      expect(await focusContrast(page)).toBeGreaterThanOrEqual(3);
    }
    expect(reached.size).toBe(areas);
  });

  test(`the sample article is accessible with the ${colorScheme} scheme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    for (const width of [412, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await openSampleArticle(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const found = violations.flatMap(({ id, nodes }) =>
        nodes.map(({ target }) => `${id} at ${target.join(" ")}`),
      );
      expect(found).toEqual([]);
    }
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test(`code has readable colours with the ${colorScheme} scheme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await openSampleArticle(page);
      const blocks = await page.locator(".prose pre").evaluateAll((elements) =>
        elements.map((block) => ({
          text: block.textContent ?? "",
          background: getComputedStyle(block).backgroundColor,
          colours: [
            ...new Set(
              [...block.querySelectorAll("code, .token")].map(
                (part) => getComputedStyle(part).color,
              ),
            ),
          ],
        })),
      );
      const sources = [...SAMPLE_SOURCE.matchAll(/^```\w+\n(.*?)\n```$/gms)].map(
        ([, code]) => code,
      );
      expect(sources).toHaveLength(5);
      expect(blocks.map(({ text }) => text)).toEqual(sources);
      for (const { text, background, colours } of blocks) {
        expect(colours.length, text).toBeGreaterThan(1);
        for (const colour of colours) {
          const readable = contrast(parseColour(colour), parseColour(background));
          expect(readable, `${colour} in ${text}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  });

  test(`the texts of a diagram are readable with the ${colorScheme} scheme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openSampleArticle(page);
    const pageColour = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    // Inside the page the drawing is a picture, so its texts are read from the same file.
    await page.setContent(DIAGRAM);
    const texts = await page.locator("svg text").evaluateAll((elements) =>
      elements.map((text) => {
        const { left, top, width, height } = text.getBoundingClientRect();
        const behind = document
          .elementsFromPoint(left + width / 2, top + height / 2)
          .find((element) => element.tagName === "rect");
        return {
          text: text.textContent ?? "",
          fill: getComputedStyle(text).fill,
          behind: behind && getComputedStyle(behind).fill,
        };
      }),
    );
    expect(texts.length).toBeGreaterThan(5);
    for (const { text, fill, behind } of texts) {
      const readable = contrast(parseColour(fill), parseColour(behind ?? pageColour));
      expect(readable, text).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("a diagram follows the colour scheme inside its page", async ({ page }) => {
  const pictures = [];
  for (const colorScheme of SCHEMES) {
    await page.emulateMedia({ colorScheme });
    await openSampleArticle(page);
    const diagram = page.locator("figure img");
    await scrollToImage(diagram);
    const { data } = await sharp(await diagram.screenshot())
      .extract({ left: 40, top: 40, width: 20, height: 10 })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    pictures.push(`rgb(${[...data.subarray(0, 3)].join(", ")})`);
  }
  // The background of its boxes, which each scheme has in its own colour.
  expect(pictures).toEqual(["rgb(243, 247, 246)", "rgb(26, 36, 34)"]);
});

test("the texts of a diagram are large enough on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 900 });
  await openSampleArticle(page);
  const image = await boxOf(page.locator("figure img"));
  await expect(page.locator("figure figcaption")).toBeVisible();
  await expect(page.locator("figure img")).toHaveAttribute("alt", /.+/);
  await page.setContent(DIAGRAM);
  const { sizes, width } = await page.locator("svg").evaluate((svg) => ({
    sizes: [...svg.querySelectorAll("text")].map((text) =>
      parseFloat(getComputedStyle(text).fontSize),
    ),
    width: svg.getBoundingClientRect().width,
  }));
  expect(Math.min(...sizes) * (image.width / width)).toBeGreaterThanOrEqual(14);
});
