import { describe, expect, it } from "vitest";
import { ARTICLE_IDS, LOCALES, PAGES, pageUrl, type PageId } from "../../src/domain/routes.ts";
import {
  document,
  fileFor,
  htmlFiles,
  indexableFiles,
  isNoindex,
  isServed,
  urlOf,
} from "./dist.ts";
import { article as previousArticle, PREVIOUS_PAGES } from "./previous.ts";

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
    const isArticle = (ARTICLE_IDS as readonly PageId[]).includes(page);
    expect(content('meta[property="og:type"]')).toBe(isArticle ? "article" : "website");
    expect(content('meta[property="og:title"]')).toBe(root.querySelector("title")?.text);
    expect(content('meta[property="og:description"]')).toBe(content('meta[name="description"]'));
    expect(content('meta[property="og:url"]')).toBe(pageUrl(page, locale));
    expect(content('meta[property="og:site_name"]')).toBeTruthy();
    expect(content('meta[name="twitter:title"]')).toBe(content('meta[property="og:title"]'));
    expect(content('meta[name="twitter:description"]')).toBe(
      content('meta[property="og:description"]'),
    );
    expect(content('meta[name="twitter:card"]')).toMatch(/^summary(_large_image)?$/);
    expect(content('meta[name="twitter:site"]')).toBe("@alvaro_gzz");
    expect(content('meta[name="twitter:creator"]')).toBe("@alvaro_gzz");
  });

  it("has preview images on the domain that the site serves", () => {
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      const image = new URL(content(selector) ?? "");
      expect(image.origin).toBe("https://alvarogonzalezalvarez.com");
      expect(isServed(image.pathname)).toBe(true);
    }
  });

  it("shows a link to its version in the other language, named in that language", () => {
    const links = root.querySelectorAll(`a[href="${PAGES[page][other]}"]`);
    expect(links.map((a) => [a.text.trim(), a.attributes["lang"]])).toEqual([
      [other === "es" ? "Español" : "English", other],
    ]);
    expect(links.filter((a) => a.closest("[hidden]"))).toEqual([]);
  });

  it("shows both languages and marks its own, which is not a link", () => {
    const options = root.querySelectorAll(".site-header .languages li");
    expect(options.map((option) => option.text.trim())).toEqual(["English", "Español"]);
    const [current, ...others] = root.querySelectorAll('.languages [aria-current="true"]');
    expect(others).toEqual([]);
    expect(current?.text).toBe(locale === "es" ? "Español" : "English");
    expect(current?.closest("a")).toBeNull();
    expect(current?.closest("[lang]")?.getAttribute("lang")).toBe(locale);
  });
});

describe.each(PREVIOUS_PAGES)("previews of $path", ({ path, recorded }) => {
  const root = document(fileOf(path));
  const content = (selector: string) => root.querySelector(selector)?.attributes["content"];
  const meta: Record<string, string> = recorded.meta;

  it("match the previous site", () => {
    expect(content('meta[property="og:image"]')).toBe(meta["og:image"]);
    // The previous article used the older name of the Twitter image.
    expect(content('meta[name="twitter:image"]')).toBe(
      meta["twitter:image"] ?? meta["twitter:image:src"],
    );
    for (const name of ["twitter:card", "twitter:site", "twitter:creator"]) {
      expect(content(`meta[name="${name}"]`)).toBe(meta[name]);
    }
  });
});

it("declares the publication date and tag of an article", () => {
  const root = document(fileOf(PAGES["epic-win"].en));
  const content = (name: string) =>
    root.querySelector(`meta[property="${name}"]`)?.attributes["content"] ?? "";
  expect(new Date(content("article:published_time"))).toEqual(
    new Date(previousArticle.meta["article:published_time"]),
  );
  expect(content("article:tag")).toBe(previousArticle.meta["article:tag"]);
});

it.each(htmlFiles)("declares /favicon.png as the only icon of %s", (file) => {
  const icons = document(file).querySelectorAll('link[rel~="icon"]');
  expect(icons.map((icon) => icon.getAttribute("href"))).toEqual(["/favicon.png"]);
  expect(isServed("/favicon.png")).toBe(true);
});

it("has every page below /es/ in Spanish, and every other one in English", () => {
  for (const file of indexableFiles) {
    const expected = urlOf(file).pathname.startsWith("/es/") ? "es" : "en";
    expect(document(file).querySelector("html")?.getAttribute("lang"), file).toBe(expected);
  }
});

function alternatesOf(file: string): Record<string, string> {
  return Object.fromEntries(
    document(file)
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .map((link) => [link.attributes["hreflang"] ?? "", link.attributes["href"] ?? ""]),
  );
}

describe("language alternates", () => {
  it.each(versions)("lists both versions and the default on $page in $locale", (version) => {
    const { en, es } = PAGES[version.page];
    expect(alternatesOf(fileOf(PAGES[version.page][version.locale]))).toEqual({
      en: `https://alvarogonzalezalvarez.com${en}`,
      es: `https://alvarogonzalezalvarez.com${es}`,
      "x-default": `https://alvarogonzalezalvarez.com${en}`,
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
