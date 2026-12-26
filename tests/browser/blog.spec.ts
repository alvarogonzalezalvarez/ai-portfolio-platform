import { expect, test } from "@playwright/test";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { fileWidths } from "./images.ts";

const ARTICLES = ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => PAGES[id][locale]));

for (const path of ARTICLES) {
  test(`${path} shows its images from lighter WebP files`, async ({ page, request }) => {
    await page.goto(path);
    const images = await page.locator(".prose img").all();
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      await image.scrollIntoViewIfNeeded();
      const { original, shown } = await image.evaluate(async (element) => {
        if (!(element instanceof HTMLImageElement)) throw new Error("Not an image");
        await element.decode();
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
