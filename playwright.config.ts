import { defineConfig, devices } from "@playwright/test";

// Run it with `pnpm test:browser`, which starts the container and gives its address.
const desktop = devices["Desktop Chrome"];
const phone = devices["Pixel 7"];

export default defineConfig({
  testDir: "tests/browser",
  forbidOnly: !!process.env["CI"],
  reporter: "list",
  use: { baseURL: process.env["BASE_URL"] ?? "http://127.0.0.1:8080" },
  projects: [
    ...(["light", "dark"] as const).flatMap((colorScheme) => [
      { name: `phone-${colorScheme}`, testMatch: "axe.spec.ts", use: { ...phone, colorScheme } },
      {
        name: `desktop-${colorScheme}`,
        testMatch: "axe.spec.ts",
        use: { ...desktop, colorScheme },
      },
    ]),
    {
      name: "narrow",
      testMatch: "width.spec.ts",
      use: { ...desktop, viewport: { width: 320, height: 640 } },
    },
  ],
});
