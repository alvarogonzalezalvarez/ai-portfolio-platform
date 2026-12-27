import { expect } from "@playwright/test";
import { ALL_PAGES } from "./pages.ts";
import { test } from "./giscus.ts";

for (const { path, status } of ALL_PAGES) {
  test(`${path} fits a window 320 pixels wide`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);

    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(320);
  });
}
