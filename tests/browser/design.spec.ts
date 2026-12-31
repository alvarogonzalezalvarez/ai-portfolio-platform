import { devices, expect, type Page } from "@playwright/test";
import { LOCALES, PAGES } from "../../src/domain/routes.ts";
import { contrast, DEEP, luminance, parseColour } from "./colours.ts";
import { ALL_PAGES } from "./pages.ts";
import { test } from "./giscus.ts";

const SCHEMES = ["light", "dark"] as const;
/** The first paragraph of an article, whose first letter has the font of the headings. */
const OPENING = ".prose > p:first-child";
/** The text of a page: a paragraph outside its header, and without a part in another font. */
const PARAGRAPH = `main p:not(.masthead *):not(:has(code)):not(${OPENING})`;
/** What the Tab key stops at: links, the chosen option of a filter, and areas that scroll. */
const FOCUSABLE = 'a[href], input:checked, [tabindex="0"]';
const HOMES = LOCALES.map((locale) => PAGES.home[locale]);

/** The background that shows behind an element: its own, or the nearest one that has any. */
function backgroundOf(page: Page, selector: string): Promise<string> {
  return page
    .locator(selector)
    .first()
    .evaluate((start) => {
      for (let element: Element | null = start; element; element = element.parentElement) {
        const { backgroundColor } = getComputedStyle(element);
        if (backgroundColor !== "rgba(0, 0, 0, 0)") return backgroundColor;
      }
      return "none";
    });
}

/** The fonts that draw the text of an element, and whether the site serves them. */
async function fontsOf(page: Page, selector: string) {
  const client = await page.context().newCDPSession(page);
  await client.send("DOM.enable");
  await client.send("CSS.enable");
  const { root } = await client.send("DOM.getDocument");
  const { nodeId } = await client.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { fonts } = await client.send("CSS.getPlatformFontsForNode", { nodeId });
  return fonts.map(({ familyName, isCustomFont }) => ({ familyName, isCustomFont }));
}

for (const { path } of ALL_PAGES) {
  test(`${path} follows the colour scheme of the system`, async ({ page }) => {
    const lighter: boolean[] = [];
    for (const colorScheme of SCHEMES) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const text = await page
        .locator(PARAGRAPH)
        .first()
        .evaluate((element) => getComputedStyle(element).color);
      const background = parseColour(await backgroundOf(page, PARAGRAPH));
      lighter.push(luminance(background) > luminance(parseColour(text)));
    }
    expect(lighter).toEqual([true, false]);
  });

  test(`${path} has its main heading on the deep turquoise`, async ({ page }) => {
    for (const colorScheme of SCHEMES) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      expect(await backgroundOf(page, "h1")).toBe(DEEP);
      for (const selector of [".site-header", "#footer"]) {
        if ((await page.locator(selector).count()) > 0) {
          expect(await backgroundOf(page, selector)).toBe(DEEP);
        }
      }
    }
  });

  test(`${path} only makes requests to its own host`, async ({ page, baseURL }) => {
    const hosts = new Set<string>();
    page.on("request", (request) => hosts.add(new URL(request.url()).host));
    await page.goto(path, { waitUntil: "networkidle" });
    expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
  });

  test(`${path} uses the fonts of the site`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    // The file names its font with the size it is drawn for.
    const heading = await fontsOf(page, "h1");
    expect(heading).toEqual([{ familyName: "Newsreader 16pt", isCustomFont: true }]);
    const paragraphs = await fontsOf(page, PARAGRAPH);
    expect(paragraphs).toEqual([{ familyName: "Inter", isCustomFont: true }]);
    if ((await page.locator(OPENING).count()) > 0) {
      const opening = await fontsOf(page, OPENING);
      for (const font of [...heading, ...paragraphs]) expect(opening).toContainEqual(font);
    }
  });

  test(`${path} shows its texts without the font files`, async ({ page }) => {
    await page.route(/\.woff2/, (route) => route.abort());
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of ["h1", PARAGRAPH]) {
      const fonts = await fontsOf(page, selector);
      expect(fonts.length).toBeGreaterThan(0);
      expect(fonts.filter(({ isCustomFont }) => isCustomFont)).toEqual([]);
    }
    const waiting = await page.evaluate(() =>
      [...document.fonts].filter(({ status }) => status === "loading").map(({ family }) => family),
    );
    expect(waiting).toEqual([]);
  });

  test(`${path} shows its texts while the fonts load`, async ({ page }) => {
    // `swap` is what makes the browser use a system font until the file arrives.
    await page.goto(path);
    const display = await page.evaluate(() =>
      [...document.fonts]
        .filter(({ family }) => !family.includes("fallback"))
        .map((face) => face.display),
    );
    expect(display).toEqual(["swap", "swap"]);
  });

  for (const colorScheme of SCHEMES) {
    test(`${path} shows the keyboard focus with the ${colorScheme} scheme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const total = await page.locator(FOCUSABLE).count();
      const order: number[] = [];
      for (let step = 0; step < total; step++) {
        await page.keyboard.press("Tab");
        const focused = await page.evaluate((selector) => {
          const link = document.activeElement;
          if (!link) return undefined;
          const { outlineColor, outlineStyle, outlineWidth } = getComputedStyle(link);
          // The outline is drawn outside the link, over the background of what holds it.
          let around = "none";
          for (let element = link.parentElement; element; element = element.parentElement) {
            around = getComputedStyle(element).backgroundColor;
            if (around !== "rgba(0, 0, 0, 0)") break;
          }
          const index = [...document.querySelectorAll(selector)].indexOf(link);
          const { width, height } = link.getBoundingClientRect();
          return { index, outlineColor, outlineStyle, outlineWidth, around, area: width * height };
        }, FOCUSABLE);
        if (!focused) throw new Error("Nothing has the focus");
        order.push(focused.index);
        expect(focused.outlineStyle).toBe("solid");
        expect(parseFloat(focused.outlineWidth)).toBeGreaterThanOrEqual(2);
        expect(focused.area).toBeGreaterThan(0);
        const visible = contrast(parseColour(focused.outlineColor), parseColour(focused.around));
        expect(visible).toBeGreaterThanOrEqual(3);
      }
      expect(order).toEqual(Array.from({ length: total }, (_, index) => index));
    });
  }
}

for (const path of HOMES) {
  test(`${path} has the background of each section`, async ({ page }) => {
    for (const colorScheme of SCHEMES) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const plain = await backgroundOf(page, "body");
      expect(await backgroundOf(page, "#about")).toBe(plain);
      expect(await backgroundOf(page, "#personal-projects")).toBe(plain);
      expect(await backgroundOf(page, "#latest-article")).toBe(plain);
      expect(await backgroundOf(page, "#resume")).toBe(plain);
      expect([plain, DEEP]).not.toContain(await backgroundOf(page, "#portfolio"));
      expect(await backgroundOf(page, "#contact")).toBe(DEEP);
      expect(await backgroundOf(page, "#footer")).toBe(DEEP);
    }
  });
}

test.describe("on a phone", () => {
  const { defaultBrowserType: _, ...phone } = devices["Pixel 7"];
  test.use(phone);

  for (const { path } of ALL_PAGES) {
    test(`${path} does not move while it loads`, async ({ page }) => {
      // The fonts arrive late, after the first paint, so that their change counts.
      await page.route(/\.woff2/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.continue();
      });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const shift = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let total = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if ("value" in entry && typeof entry.value === "number") total += entry.value;
              }
            }).observe({ type: "layout-shift", buffered: true });
            setTimeout(() => resolve(total), 300);
          }),
      );
      expect(shift).toBeLessThan(0.1);
    });
  }
});
