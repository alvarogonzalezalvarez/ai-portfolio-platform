import { expect, type Page } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { contrast, parseColour } from "./colours.ts";
import { test } from "./giscus.ts";

/** The blank side of a large letter, or the padding of a code, before the edge of the text. */
const BLANK = 5;
const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));

/**
 * The first letter of the text, with the "¿" before it if there is one, and where each line of its
 * paragraph starts after it.
 */
function opening(page: Page) {
  return page
    .locator(".prose > p")
    .first()
    .evaluate((paragraph) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const lines: { top: number; bottom: number; left: number }[] = [];
      const sign = paragraph.textContent.startsWith("¿");
      const size = sign ? 2 : 1;
      let letter = { left: 0, right: 0 };
      let parts: { top: number; height: number }[] = [];
      for (let first = true; walker.nextNode(); first = false) {
        range.selectNodeContents(walker.currentNode);
        if (first) {
          range.setEnd(walker.currentNode, size);
          const { left, right } = range.getBoundingClientRect();
          letter = { left, right };
          parts = Array.from({ length: size }, (_, index) => {
            range.setStart(walker.currentNode, index);
            range.setEnd(walker.currentNode, index + 1);
            const { top, height } = range.getBoundingClientRect();
            return { top, height };
          });
          range.selectNodeContents(walker.currentNode);
          range.setStart(walker.currentNode, size);
        }
        for (const { top, bottom, left } of range.getClientRects()) {
          const middle = (top + bottom) / 2;
          const line = lines.find((one) => one.top < middle && middle < one.bottom);
          if (line) line.left = Math.min(line.left, left);
          else lines.push({ top, bottom, left });
        }
      }
      const starts = lines.toSorted((a, b) => a.top - b.top).map(({ left }) => left);
      return { sign, letter, parts, starts, edge: paragraph.getBoundingClientRect().left };
    });
}

for (const path of ARTICLES) {
  test(`${path} starts with a capital letter three lines high`, async ({ page }) => {
    for (const width of [320, 412, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { sign, letter, parts, starts, edge } = await opening(page);
      // The tail of a "¿" goes down to a fourth line.
      const beside = sign ? 4 : 3;
      // Both are drawn as one: a sign apart would have the height of the text.
      expect(parts.filter((part) => part.height !== parts[0]?.height)).toEqual([]);
      expect(parts.filter((part) => part.top !== parts[0]?.top)).toEqual([]);
      expect(Math.abs(letter.left - edge), `letter at ${width}`).toBeLessThanOrEqual(BLANK);
      expect(starts.length).toBeGreaterThan(beside);
      for (const [index, start] of starts.entries()) {
        const name = `line ${index + 1} at ${width}`;
        if (index < beside) expect(start, name).toBeGreaterThanOrEqual(letter.right);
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
          const style = getComputedStyle(paragraph, "::first-letter");
          return { color: style.color, lines: style.getPropertyValue("initial-letter") };
        }),
      );
      const [first, ...others] = letters.map(({ lines }) => lines);
      expect(first).toBe("3");
      expect(others.length).toBeGreaterThan(0);
      expect(others.filter((lines) => lines !== "normal")).toEqual([]);
      const accent = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("p"));
        probe.style.color = "var(--color-accent)";
        return getComputedStyle(probe).color;
      });
      expect(letters[0]?.color).toBe(accent);
      const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const colour = parseColour(letters[0]?.color ?? "");
      expect(contrast(colour, parseColour(background))).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`${path} keeps its first word whole for a screen reader`, async ({ page }) => {
    await page.goto(path);
    const paragraph = page.locator(".prose > p").first();
    // Several words, because the first one can also start another sentence.
    const start = ((await paragraph.textContent()) ?? "").trim().slice(0, 20);
    expect(start).toHaveLength(20);
    // The tree of the browser itself, where a letter with an element of its own is a text apart.
    const client = await page.context().newCDPSession(page);
    const { nodes } = await client.send("Accessibility.getFullAXTree");
    const texts = nodes
      .filter(({ role }) => role?.value === "StaticText")
      .map(({ name }) => String(name?.value));
    expect(texts.filter((text) => text.trim().startsWith(start))).toHaveLength(1);
  });
}
