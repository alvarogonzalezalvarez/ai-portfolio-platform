import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import { writeAssetHeaders } from "./scripts/asset-headers.ts";
import { BUILD_ID_FILE, buildId } from "./scripts/build-id.ts";
import { writeMarkdownVersions } from "./scripts/markdown-versions.ts";
import { SITE_ORIGIN } from "./src/domain/site.ts";

export default defineConfig({
  site: SITE_ORIGIN,
  output: "static",
  trailingSlash: "always",
  // One small file for every page: inside it, no page waits for a second request to be shown.
  build: { inlineStylesheets: "always" },
  markdown: {
    // Its inline colours would not follow the light and dark schemes.
    syntaxHighlight: false,
    // The article has addresses that are examples: they must not become links.
    gfm: false,
  },
  integrations: [
    {
      name: "after-build",
      hooks: {
        "astro:build:done": ({ dir }) => {
          const directory = fileURLToPath(dir);
          // Before the build id, so that the fingerprint covers these files.
          writeMarkdownVersions(directory);
          writeAssetHeaders(directory);
          writeFileSync(new URL(BUILD_ID_FILE, dir), buildId(directory));
        },
      },
    },
  ],
});
