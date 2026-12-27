import { chromium, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { LOCALES, PAGES } from "../../src/domain/routes.ts";
import { contrast, DEEP, parseColour, type Colour } from "./colours.ts";
import { GISCUS, test } from "./giscus.ts";

// axe cannot measure a text over a picture, so these tests read the pixels behind the texts.
const HEADER = ".site-header, .masthead";
const WIDTHS = [320, 412, 768, 1024, 1280, 1920, 2560];
const PATHS = Object.values(PAGES).flatMap((page) => LOCALES.map((locale) => page[locale]));
const HOMES = LOCALES.map((locale) => PAGES.home[locale]);

async function open(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 1200 });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

/** The box of each line of text of the header, with its colour. */
function textLines(page: Page) {
  return page.evaluate((selector) => {
    const lines = [];
    for (const area of document.querySelectorAll(selector)) {
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.parentElement || node.textContent?.trim() === "") continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const { color } = getComputedStyle(node.parentElement);
        // A tag has a plain background of its own.
        const tag = node.parentElement.closest(".tags li");
        const background = tag ? getComputedStyle(tag).backgroundColor : undefined;
        for (const { left, top, right, bottom } of range.getClientRects()) {
          if (right > left)
            lines.push({ text: node.textContent, color, background, left, top, right, bottom });
        }
      }
    }
    return lines;
  }, HEADER);
}

async function pixels(page: Page) {
  const { data, info } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number): Colour => {
    const start = (y * info.width + x) * info.channels;
    return [data[start] ?? 0, data[start + 1] ?? 0, data[start + 2] ?? 0];
  };
  return { at, width: info.width };
}

/** The texts of the header, each with the different colours behind it. */
async function behindTexts(page: Page) {
  const lines = await textLines(page);
  expect(lines.length).toBeGreaterThan(3);
  await page.addStyleTag({
    content: `:is(${HEADER}), :is(${HEADER}) * { color: transparent !important; text-decoration: none !important; }`,
  });
  const picture = await pixels(page);
  return lines.map(({ text, color, background, left, top, right, bottom }) => {
    const colours = new Map<string, Colour>();
    for (let y = Math.floor(top); y < Math.ceil(bottom); y++) {
      for (let x = Math.floor(left); x < Math.min(Math.ceil(right), picture.width); x++) {
        const colour = picture.at(x, y);
        colours.set(`rgb(${colour.join(", ")})`, colour);
      }
    }
    return { text, color: parseColour(color), background: background ?? DEEP, colours };
  });
}

for (const path of PATHS) {
  for (const width of WIDTHS) {
    test(`${path} has readable header texts at ${width} pixels`, async ({ page }) => {
      await open(page, path, width);
      for (const { text, color, colours } of await behindTexts(page)) {
        const lowest = Math.min(...[...colours.values()].map((colour) => contrast(color, colour)));
        expect(lowest, `contrast of "${text}"`).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`${path} has no code behind a text at ${width} pixels`, async ({ page }) => {
      await page.route(/swell-lines/, (route) => route.abort());
      await open(page, path, width);
      for (const { text, background, colours } of await behindTexts(page)) {
        expect([...colours.keys()], `behind "${text}"`).toEqual([background]);
      }
    });
  }
}

for (const path of PATHS) {
  test(`${path} shows the lines and the code on a wide window`, async ({ page }) => {
    const art = new Set<string>();
    page.on("response", (response) => {
      const [name] = /swell-(lines|code)/.exec(response.url()) ?? [];
      if (name && response.ok()) art.add(name);
    });
    await open(page, path, 1280);
    expect([...art].toSorted()).toEqual(["swell-code", "swell-lines"]);

    const box = await page.locator(".masthead").boundingBox();
    if (!box) throw new Error("The page has no header");
    const picture = await pixels(page);
    const drawn = (from: number, to: number) => {
      const colours = new Set<string>();
      for (let y = Math.ceil(box.y); y < box.y + box.height - 1; y++) {
        for (let x = from; x < to; x++) colours.add(picture.at(x, y).join());
      }
      return colours.size > 1;
    };
    // Outside the texts and the portrait: the margin on the left, and the one on the right.
    expect([drawn(0, 90), drawn(1185, 1280)]).toEqual([true, true]);
  });
}

for (const path of PATHS) {
  test(`${path} shows only the code, in its small file, next to the picture on a phone`, async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await open(page, path, 412);
    await page.waitForLoadState("networkidle");
    const art = requests.filter((url) => url.includes("swell"));
    expect(art.map((url) => /swell-[a-z-]+(?=\.)/.exec(url)?.[0])).toEqual(["swell-code-phone"]);
    const box = await page.locator(".masthead img").boundingBox();
    if (!box) throw new Error("The page has no picture");
    const picture = await pixels(page);
    const colours = new Set<string>();
    for (let y = Math.ceil(box.y); y < box.y + box.height - 1; y++) {
      for (let x = Math.ceil(box.x + box.width) + 1; x < 412; x++) {
        colours.add(picture.at(x, y).join());
      }
    }
    expect(colours.size).toBeGreaterThan(1);
  });

  test(`${path} has no code behind a text with a small font`, async ({ page }) => {
    await page.route(/swell-lines/, (route) => route.abort());
    for (const size of ["10px", "12px"]) {
      await open(page, path, 1280);
      await page.addStyleTag({ content: `html { font-size: ${size} }` });
      for (const { text, background, colours } of await behindTexts(page)) {
        expect([...colours.keys()], `behind "${text}" at ${size}`).toEqual([background]);
      }
    }
  });
}

for (const path of HOMES) {
  test(`${path} draws the art at the same scale on a very wide window`, async ({ page }) => {
    const centre = async (width: number) => {
      await open(page, path, width);
      const box = await page.locator(".masthead").boundingBox();
      if (!box) throw new Error("The page has no header");
      const clip = { ...box, x: (width - 1280) / 2, width: 1280 };
      return sharp(await page.screenshot({ clip }))
        .removeAlpha()
        .raw()
        .toBuffer();
    };
    const narrow = await centre(1280);
    const wide = await centre(2560);
    expect(wide).toHaveLength(narrow.length);
    // The browser smooths the edges of a line a little differently in each window. A letter
    // of another size, or in another place, differs by much more.
    const differences = narrow.map((value, index) => Math.abs(value - (wide[index] ?? 0)));
    expect(differences.reduce((most, value) => Math.max(most, value), 0)).toBeLessThan(32);
  });
}

for (const path of PATHS) {
  test(`${path} keeps the art out of its markup and accessibility tree`, async ({ page }) => {
    await open(page, path, 1280);
    const pictures = page.locator(".masthead").locator("img, svg, picture, canvas, object");
    await expect(pictures).toHaveCount(1);
    await expect(page.locator('[src*="swell"], [href*="swell"], [style]')).toHaveCount(0);

    // Every name in the tree is a text of the page or the name of the portrait.
    const tree = await page.locator(".masthead").ariaSnapshot();
    const known = await page.locator(".masthead").evaluate((area) => {
      const names = [...area.querySelectorAll("img, [aria-label]")].map(
        (element) => element.getAttribute("alt") ?? element.getAttribute("aria-label"),
      );
      return `${area.textContent} ${names.join(" ")}`.replace(/\s+/g, " ");
    });
    const names = [...tree.matchAll(/^\s*- (?!\/url)[a-z]+(?: "([^"]+)")?.*?(?:: (.+))?$/gm)]
      .flatMap(([, name, text]) => [name, text])
      .filter((name) => name !== undefined);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(known).toContain(name.replace(/^"|"$/g, ""));
  });
}

// The limits of the media queries follow the font of the browser, which no style can imitate.
for (const font of [10, 16, 24, 32]) {
  test(`the code is not cut at one side with a font of ${font} pixels`, async ({ baseURL }) => {
    const browser = await chromium.launch({ args: [`--blink-settings=defaultFontSize=${font}`] });
    try {
      const page = await browser.newPage({ baseURL: baseURL ?? "" });
      // A browser of its own, so the stand-in of `test` is not in it.
      await page.route(`${GISCUS}/**`, (route) => route.abort());
      for (const path of [PAGES.home.en, PAGES.blog.en, PAGES["epic-win"].en]) {
        await page.goto(path);
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(
          `${font}px`,
        );
        for (const width of [320, 412, 440, 441, 550, 660, 880]) {
          await page.setViewportSize({ width, height: 900 });
          const { area, drawn, cropped } = await page.locator(".masthead").evaluate((header) => {
            const style = getComputedStyle(header, "::after");
            const start = parseFloat(style.backgroundPositionX);
            return {
              area: parseFloat(style.width),
              drawn: start + parseFloat(style.backgroundSize),
              cropped: style.backgroundImage.includes("phone"),
            };
          });
          // The whole drawing fades out before its end, and the part for phones does not.
          if (cropped) expect(drawn, `${path} at ${width}`).toBeGreaterThanOrEqual(area);
          if (font === 16) expect(cropped, `${path} at ${width}`).toBe(width <= 440);
        }
      }
    } finally {
      await browser.close();
    }
  });
}
