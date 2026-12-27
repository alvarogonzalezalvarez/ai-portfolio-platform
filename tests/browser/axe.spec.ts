import { AxeBuilder } from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { ALL_PAGES } from "./pages.ts";
import { test } from "./giscus.ts";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const { path, status } of ALL_PAGES) {
  test(`${path} has no accessibility violation`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);

    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    const found = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target }) => `${path}: ${id} at ${target.join(" ")}`),
    );
    expect(found).toEqual([]);
  });
}
