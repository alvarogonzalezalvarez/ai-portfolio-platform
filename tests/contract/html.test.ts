import { describe, expect, it } from "vitest";
import { BEACON } from "../../src/domain/analytics.ts";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { codeOf, document, htmlFiles, isServed, read, scriptsOf, urlOf } from "./dist.ts";
import { parseRedirects, redirectFor } from "./redirects.ts";

const rules = parseRedirects(read("_redirects"));
const ARTICLE_FILES = new Set(
  ARTICLE_IDS.flatMap((id) => LOCALES.map((locale) => `${PAGES[id][locale].slice(1)}index.html`)),
);

it("builds at least one page", () => {
  expect(htmlFiles).not.toHaveLength(0);
});

describe.each(htmlFiles)("%s", (file) => {
  const root = document(file);
  const internal = (selector: string) =>
    root
      .querySelectorAll(selector)
      .map((element) => element.getAttribute("href") ?? element.getAttribute("src") ?? "")
      .map((reference) => new URL(reference, urlOf(file)))
      .filter((url) => url.origin === SITE_ORIGIN);

  it("declares a language, a title and exactly one h1", () => {
    expect(root.querySelector("html")?.getAttribute("lang")).toMatch(/^(en|es)$/);
    expect(root.querySelector("title")?.text.trim()).toBeTruthy();
    expect(root.querySelectorAll("h1")).toHaveLength(1);
  });

  const scripts = scriptsOf(root);

  if (ARTICLE_FILES.has(file)) {
    it("ships only the scripts of the analytics and of the comments", () => {
      expect(scripts).toHaveLength(2);
      expect(codeOf(scripts[0])).toContain(BEACON.src);
      expect(codeOf(scripts[1])).toContain("https://giscus.app/client.js");
    });
  } else {
    it("ships only the script of the analytics", () => {
      expect(scripts).toHaveLength(1);
      expect(codeOf(scripts[0])).toContain(BEACON.src);
    });
  }

  it("has no broken internal links or assets", () => {
    const broken = internal("[href], [src]")
      .filter((url) => !isServed(url.pathname) && !isServed(`${url.pathname}/`))
      .map((url) => url.pathname);
    expect(broken).toEqual([]);
  });

  it("links to each page by the URL that serves it", () => {
    const indirect = internal("a[href], link[href]")
      .map((url) => url.pathname)
      .filter(
        (path) =>
          redirectFor(rules, path) !== undefined ||
          (!path.endsWith("/") && isServed(`${path}/`)) ||
          path.endsWith("/index.html"),
      );
    expect(indirect).toEqual([]);
  });
});
