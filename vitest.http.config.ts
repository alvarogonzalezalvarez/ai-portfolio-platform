import { defineConfig } from "vitest/config";

// The HTTP contract of a running host, chosen with BASE_URL. Not part of `pnpm verify`.
export default defineConfig({
  test: {
    name: "http",
    include: ["tests/http/**/*.test.ts"],
    globalSetup: "tests/http/setup.ts",
    testTimeout: 30_000,
  },
});
