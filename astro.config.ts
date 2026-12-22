import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import { BUILD_ID_FILE, buildId } from "./scripts/build-id.ts";
import { SITE_ORIGIN } from "./src/domain/site.ts";

export default defineConfig({
  site: SITE_ORIGIN,
  output: "static",
  trailingSlash: "always",
  integrations: [
    {
      name: "build-id",
      hooks: {
        "astro:build:done": ({ dir }) => {
          const directory = fileURLToPath(dir);
          writeFileSync(new URL(BUILD_ID_FILE, dir), buildId(directory));
        },
      },
    },
  ],
});
