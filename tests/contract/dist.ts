import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse, type HTMLElement } from "node-html-parser";
import { SITE_ORIGIN } from "../../src/domain/site.ts";

// Reads the built site. `pnpm verify` builds it first.
export const DIST = "dist";

export const htmlFiles = globSync("**/*.html", { cwd: DIST }).toSorted();

export function read(file: string): string {
  return readFileSync(join(DIST, file), "utf8");
}

export function document(file: string): HTMLElement {
  return parse(read(file));
}

/** Public URL of a built HTML file. */
export function urlOf(file: string): URL {
  return new URL(file.replace(/(^|\/)index\.html$/, "$1"), `${SITE_ORIGIN}/`);
}

/** Maps a site path to the file that serves it, the way the static host does. */
export function fileFor(pathname: string): string {
  const path = decodeURIComponent(pathname);
  return path.endsWith("/") ? `${path}index.html` : path;
}

export function isServed(pathname: string): boolean {
  const stats = statSync(join(DIST, fileFor(pathname)), { throwIfNoEntry: false });
  return stats?.isFile() ?? false;
}

export function isNoindex(root: HTMLElement): boolean {
  return root
    .querySelectorAll("meta[name]")
    .filter((meta) => /^(robots|googlebot|bingbot)$/i.test(meta.attributes["name"] ?? ""))
    .some((meta) => /\b(noindex|none)\b/i.test(meta.attributes["content"] ?? ""));
}

export const indexableFiles = htmlFiles.filter((file) => !isNoindex(document(file)));
