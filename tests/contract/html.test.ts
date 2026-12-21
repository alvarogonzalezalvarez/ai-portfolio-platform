import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";

// These tests read the built site. `pnpm verify` builds it first.
const DIST = "dist";
const pages = globSync("**/*.html", { cwd: DIST }).toSorted();

/** Maps a site path to the file that serves it, the way the static host does. */
function fileFor(pathname: string): string {
  const path = decodeURIComponent(pathname);
  return join(DIST, path.endsWith("/") ? `${path}index.html` : path);
}

it("builds at least one page", () => {
  expect(pages).not.toHaveLength(0);
});

describe.each(pages)("%s", (page) => {
  const root = parse(readFileSync(join(DIST, page), "utf8"));
  const pageUrl = new URL(page.replace(/index\.html$/, ""), `${SITE_ORIGIN}/`);

  it("declares a language, a title and exactly one h1", () => {
    expect(root.querySelector("html")?.getAttribute("lang")).toMatch(/^(en|es)$/);
    expect(root.querySelector("title")?.text.trim()).toBeTruthy();
    expect(root.querySelectorAll("h1")).toHaveLength(1);
  });

  it("ships no client-side JavaScript", () => {
    const scripts = root
      .querySelectorAll("script")
      .filter((script) => script.getAttribute("type") !== "application/ld+json");
    expect(scripts.map((script) => script.outerHTML)).toEqual([]);
  });

  it("has no broken internal links or assets", () => {
    const broken = root
      .querySelectorAll("[href], [src]")
      .map((element) => element.getAttribute("href") ?? element.getAttribute("src") ?? "")
      .map((reference) => new URL(reference, pageUrl))
      .filter((url) => url.origin === SITE_ORIGIN && !existsSync(fileFor(url.pathname)))
      .map((url) => url.pathname);
    expect(broken).toEqual([]);
  });
});
