import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pageMarkdown } from "../src/domain/markdown.ts";
import { LOCALES, markdownPath, PAGES } from "../src/domain/routes.ts";

/** Writes the Markdown version of every page of a build, next to its HTML. */
export function writeMarkdownVersions(directory: string): void {
  for (const paths of Object.values(PAGES)) {
    for (const locale of LOCALES) {
      const path = paths[locale];
      const html = readFileSync(join(directory, path, "index.html"), "utf8");
      writeFileSync(join(directory, markdownPath(path)), pageMarkdown(html));
    }
  }
}
