import { describe, expect, it } from "vitest";
import { LOCALES, PAGES, pageUrl, type PageId } from "../../src/domain/routes.ts";
import { document, fileFor, htmlFiles, indexableFiles, isNoindex, urlOf } from "./dist.ts";
import legacyHome from "./legacy-home.json" with { type: "json" };

const fileOf = (path: string) => fileFor(path).slice(1);

it("publishes every indexable page in every language", () => {
  const expected = Object.values(PAGES).flatMap((paths) =>
    LOCALES.map((locale) => fileOf(paths[locale])),
  );
  // A difference names the page that lacks a version, or that `routes.ts` does not know.
  expect(indexableFiles).toEqual(expected.toSorted());
});

it("excludes only the error page from indexing", () => {
  expect(htmlFiles.filter((file) => isNoindex(document(file)))).toEqual(["404.html"]);
});

const isPageId = (key: string): key is PageId => key in PAGES;
const versions = Object.keys(PAGES)
  .filter(isPageId)
  .flatMap((page) => LOCALES.map((locale) => ({ page, locale })));

describe.each(versions)("$page page in $locale", ({ page, locale }) => {
  const root = document(fileOf(PAGES[page][locale]));
  const content = (selector: string) => root.querySelector(selector)?.attributes["content"];
  const other = locale === "en" ? "es" : "en";

  it("declares its language", () => {
    expect(root.querySelector("html")?.attributes["lang"]).toBe(locale);
  });

  it("has exactly one title and one description, neither empty", () => {
    for (const selector of ["title", 'meta[name="description"]']) {
      expect(root.querySelectorAll(selector)).toHaveLength(1);
    }
    expect(root.querySelector("title")?.text.trim()).toBeTruthy();
    expect(content('meta[name="description"]')?.trim()).toBeTruthy();
  });

  it("is its own canonical URL", () => {
    expect(
      root.querySelectorAll('link[rel="canonical"]').map((link) => link.attributes["href"]),
    ).toEqual([pageUrl(page, locale)]);
  });

  it("describes itself to link previews", () => {
    expect(content('meta[property="og:type"]')).toBe("website");
    expect(content('meta[property="og:title"]')).toBe(root.querySelector("title")?.text);
    expect(content('meta[property="og:description"]')).toBe(content('meta[name="description"]'));
    expect(content('meta[property="og:url"]')).toBe(pageUrl(page, locale));
    expect(content('meta[property="og:site_name"]')).toBeTruthy();
  });

  it("shows a link to its version in the other language, named in that language", () => {
    const links = root.querySelectorAll(`a[href="${PAGES[page][other]}"]`);
    expect(links.map((a) => [a.text.trim(), a.attributes["lang"]])).toEqual([
      [other === "es" ? "Español" : "English", other],
    ]);
    expect(links.filter((a) => a.closest("[hidden]"))).toEqual([]);
  });
});

it.each(LOCALES)("keeps the texts of the previous home page in %s", (locale) => {
  const root = document(fileOf(PAGES.home[locale]));
  const recorded = legacyHome[locale];
  expect(root.querySelector("title")?.text).toBe(recorded.title);
  expect(root.querySelector('meta[name="description"]')?.attributes["content"]).toBe(
    recorded.description,
  );
  expect(root.querySelector("h1")?.text).toBe(recorded.heading);
});

function alternatesOf(file: string): Record<string, string> {
  return Object.fromEntries(
    document(file)
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .map((link) => [link.attributes["hreflang"] ?? "", link.attributes["href"] ?? ""]),
  );
}

describe("language alternates", () => {
  it.each(LOCALES)("lists both home pages and the default on %s", (locale) => {
    expect(alternatesOf(fileOf(PAGES.home[locale]))).toEqual({
      en: "https://alvarogonzalezalvarez.com/",
      es: "https://alvarogonzalezalvarez.com/es/",
      "x-default": "https://alvarogonzalezalvarez.com/",
    });
  });

  it.each(indexableFiles)("are reciprocal on %s", (file) => {
    const own = urlOf(file).href;
    for (const href of Object.values(alternatesOf(file))) {
      const target = fileOf(new URL(href).pathname);
      expect(indexableFiles).toContain(target);
      expect(Object.values(alternatesOf(target))).toContain(own);
    }
  });
});

describe("error page", () => {
  const root = document("404.html");

  it("asks not to be indexed and declares no URL of its own", () => {
    expect(isNoindex(root)).toBe(true);
    expect(root.querySelectorAll('link[rel="canonical"], link[rel="alternate"]')).toEqual([]);
    expect(root.querySelectorAll('meta[property="og:url"]')).toEqual([]);
  });

  it("explains the problem in both languages", () => {
    expect(root.querySelector("html")?.getAttribute("lang")).toBe("en");
    expect(root.querySelector("main > p")?.text).toBe("There is no page at this address.");
    expect(root.querySelector('[lang="es"] p')?.text).toBe(
      "No hay ninguna página en esta dirección.",
    );
  });

  it("links to both home pages", () => {
    const links = root.querySelectorAll("a").map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/", "/es/"]);
  });
});
