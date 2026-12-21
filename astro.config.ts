import { defineConfig } from "astro/config";
import { SITE_ORIGIN } from "./src/domain/site.ts";

export default defineConfig({
  site: SITE_ORIGIN,
  output: "static",
  trailingSlash: "always",
});
