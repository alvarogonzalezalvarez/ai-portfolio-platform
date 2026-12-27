import { expect, test, type Page } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { contrast, parseColour } from "./colours.ts";

/** The blank side of a large letter, or the padding of a code, before the edge of the text. */
const BLANK = 5;
const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));

/** The first letter of the text, and where each line of its paragraph starts after it. */
function opening(page: Page) {
  return page
    .locator(".prose > p")
    .first()
    .evaluate((paragraph) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const lines: { top: number; bottom: number; left: number }[] = [];
      let letter = { left: 0, right: 0, height: 0 };
      for (let first = true; walker.nextNode(); first = false) {
        range.selectNodeContents(walker.currentNode);
        if (first) {
          range.setEnd(walker.currentNode, 1);
          const { left, right, height } = range.getBoundingClientRect();
          letter = { left, right, height };
          range.selectNodeContents(walker.currentNode);
          range.setStart(walker.currentNode, 1);
        }
        for (const { top, bottom, left } of range.getClientRects()) {
          const middle = (top + bottom) / 2;
          const line = lines.find((one) => one.top < middle && middle < one.bottom);
          if (line) line.left = Math.min(line.left, left);
          else lines.push({ top, bottom, left });
        }
      }
      const starts = lines.toSorted((a, b) => a.top - b.top).map(({ left }) => left);
      return { letter, starts, edge: paragraph.getBoundingClientRect().left };
    });
}

for (const path of ARTICLES) {
  test(`${path} starts with a capital letter three lines high`, async ({ page }) => {
    for (const width of [320, 412, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { letter, starts, edge } = await opening(page);
      expect(Math.abs(letter.left - edge), `letter at ${width}`).toBeLessThanOrEqual(BLANK);
      expect(starts.length).toBeGreaterThan(3);
      for (const [index, start] of starts.entries()) {
        const name = `line ${index + 1} at ${width}`;
        if (index < 3) expect(start, name).toBeGreaterThanOrEqual(letter.right);
        else expect(Math.abs(start - edge), name).toBeLessThanOrEqual(BLANK);
      }
    }
  });

  test(`${path} has only one capital letter, readable in both schemes`, async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const letters = await page.locator(".prose p").evaluateAll((paragraphs) =>
        paragraphs.map((paragraph) => {
          const { color, fontSize } = getComputedStyle(paragraph, "::first-letter");
          const own = getComputedStyle(paragraph);
          return { color, special: color !== own.color || fontSize !== own.fontSize };
        }),
      );
      expect(letters.map(({ special }) => special).indexOf(true)).toBe(0);
      expect(letters.filter(({ special }) => special)).toHaveLength(1);
      const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const colour = parseColour(letters[0]?.color ?? "");
      expect(contrast(colour, parseColour(background))).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`${path} keeps its first word whole for a screen reader`, async ({ page }) => {
    await page.goto(path);
    const paragraph = page.locator(".prose > p").first();
    const [word = ""] = ((await paragraph.textContent()) ?? "").trim().split(/\s/);
    expect(word.length).toBeGreaterThan(1);
    expect(await paragraph.ariaSnapshot()).toMatch(
      new RegExp(`^- paragraph:(?:\\n  - text:)? "?${word} `),
    );
  });
}
