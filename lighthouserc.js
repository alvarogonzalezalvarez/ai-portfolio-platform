// Run it with `pnpm test:lighthouse`, which starts the container this measures. A copy
// on workers.dev cannot be measured: its `noindex` header lowers the SEO score.
// Lighthouse CI loads this file with `require`, so it exports `ci` by name.
import { readdirSync, rmSync } from "node:fs";
import { chromium } from "@playwright/test";
import { LOCALES, PAGES } from "./src/domain/routes.ts";

// On WSL, the launcher that Lighthouse uses takes the Linux Chrome for a Windows one and
// leaves each profile here, in a folder literally named `C:\Users\…\lighthouse.XXXXXX`.
process.on("exit", () => {
  for (const name of readdirSync(".")) {
    if (/^[A-Z]:\\.*\\lighthouse\./.test(name)) rmSync(name, { recursive: true, force: true });
  }
});

/** @param {number} minScore */
const minimum = (minScore) => ["error", { minScore, aggregationMethod: "median" }];

export const ci = {
  collect: {
    // Every indexable page, with the default mobile profile.
    url: Object.values(PAGES).flatMap((page) =>
      LOCALES.map((locale) => new URL(page[locale], "http://127.0.0.1:8080").href),
    ),
    numberOfRuns: 3,
    // The same Chromium as the other browser checks.
    chromePath: chromium.executablePath(),
    // Only local pages are opened; CI runners do not allow Chrome's own sandbox.
    settings: { chromeFlags: "--headless=new --no-sandbox" },
  },
  assert: {
    assertMatrix: [
      {
        matchingUrlPattern: ".*",
        assertions: {
          "categories:performance": minimum(0.95),
          "categories:accessibility": minimum(1),
          "categories:best-practices": minimum(0.95),
          "categories:seo": minimum(1),
        },
      },
      {
        // The blog page in each language, and not its articles.
        matchingUrlPattern: "/blog/$",
        assertions: {
          "largest-contentful-paint": [
            "error",
            { maxNumericValue: 1200, aggregationMethod: "median" },
          ],
        },
      },
    ],
  },
};
