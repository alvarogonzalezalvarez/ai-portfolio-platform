import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { document, htmlFiles, isServed, read, urlOf } from "./dist.ts";
import { parseRedirects, redirectFor } from "./redirects.ts";

const rules = parseRedirects(read("_redirects"));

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

  it("ships no client-side JavaScript", () => {
    const scripts = root
      .querySelectorAll("script")
      .filter((script) => script.getAttribute("type") !== "application/ld+json");
    expect(scripts.map((script) => script.outerHTML)).toEqual([]);
  });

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
