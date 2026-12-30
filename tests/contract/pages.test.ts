import { readFileSync, statSync } from "node:fs";
import { parse } from "node-html-parser";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ARTICLE_IDS, LOCALES, PAGES, pageUrl, type PageId } from "../../src/domain/routes.ts";
import {
  DIST,
  document,
  fileFor,
  htmlFiles,
  indexableFiles,
  isNoindex,
  isServed,
  read,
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

/** The content of an Open Graph or Twitter tag of a page. */
function previewTag(path: string, name: string): string | undefined {
  const attribute = name.startsWith("og:") ? "property" : "name";
  return document(fileOf(path)).querySelector(`meta[${attribute}="${name}"]`)?.attributes[
    "content"
  ];
}

it.each(PREVIOUS_PAGES)("keeps the X account of the previous site on $path", (previous) => {
  for (const name of ["twitter:site", "twitter:creator"] as const) {
    expect(previewTag(previous.path, name)).toBe(previous.recorded.meta[name]);
  }
});

it("keeps the preview picture and card of the previous article", () => {
  const { meta } = previousArticle;
  const path = PAGES["epic-win"].en;
  expect(previewTag(path, "og:image")).toBe(meta["og:image"]);
  // The previous article used the older name of the Twitter image.
  expect(previewTag(path, "twitter:image")).toBe(meta["twitter:image:src"]);
  expect(previewTag(path, "twitter:card")).toBe(meta["twitter:card"]);
});

describe("preview picture of the author", () => {
  const authorPages = LOCALES.flatMap((locale) =>
    [PAGES.home[locale], PAGES.blog[locale]].map((path) => ({ locale, path })),
  );

  it.each(authorPages)("is a large card on $path", ({ path }) => {
    expect(previewTag(path, "twitter:card")).toBe("summary_large_image");
    expect(previewTag(path, "og:image")).toBeTruthy();
    expect(previewTag(path, "twitter:image")).toBe(previewTag(path, "og:image"));
  });

  it("is the same for a language and different between languages", () => {
    const [en, es] = LOCALES.map((locale) => {
      const home = previewTag(PAGES.home[locale], "og:image");
      expect(previewTag(PAGES.blog[locale], "og:image")).toBe(home);
      return { url: home, file: readFileSync(DIST + new URL(home ?? "").pathname, "base64") };
    });
    expect(en?.url).not.toBe(es?.url);
    expect(en?.file === es?.file, "both languages have the same file").toBe(false);
  });

  it.each(authorPages)("has the size that $path declares", async ({ path }) => {
    const file = DIST + new URL(previewTag(path, "og:image") ?? "").pathname;
    const { format, width, height, exif, xmp, iptc } = await sharp(file).metadata();
    expect({ format, width, height, exif, xmp, iptc }).toEqual({
      format: "jpeg",
      width: 1200,
      height: 630,
    });
    expect(statSync(file).size).toBeLessThanOrEqual(300_000);
    expect(previewTag(path, "og:image:width")).toBe("1200");
    expect(previewTag(path, "og:image:height")).toBe("630");
  });

  it.each(authorPages)("is described on $path with the title of the home", ({ locale, path }) => {
    const description = previewTag(path, "og:image:alt");
    expect(previewTag(path, "twitter:image:alt")).toBe(description);
    const title = document(fileOf(PAGES.home[locale])).querySelector("title")?.text ?? "";
    const parts = title.split("|").map((part) => part.trim());
    expect(parts).toHaveLength(2);
    for (const part of parts) {
      expect(
        description,
        "The title changed: update src/domain/preview.ts and run scripts/header-art.ts again",
      ).toContain(part);
    }
  });
});

it("declares the publication date of an article, and its previous tag first", () => {
  const root = document(fileOf(PAGES["epic-win"].en));
  const content = (name: string) =>
    root.querySelector(`meta[property="${name}"]`)?.attributes["content"] ?? "";
  expect(new Date(content("article:published_time"))).toEqual(
    new Date(previousArticle.meta["article:published_time"]),
  );
  expect(content("article:tag")).toBe(previousArticle.meta["article:tag"]);
});

const linksOf = (file: string, rel: string) =>
  document(file)
    .querySelectorAll(`link[rel~="${rel}"]`)
    .map(({ attributes: { href, type, sizes } }) => ({ href, type, sizes }));

/** The deep colour of the site, as `tokens.css` declares it. */
const deepColour = () =>
  /--color-deep: (#[0-9a-f]{6});/.exec(readFileSync("src/styles/tokens.css", "utf8"))?.[1];

describe("icons", () => {
  it.each(htmlFiles)("are a PNG and an SVG for the tab of %s", (file) => {
    // A browser that does not read SVG icons keeps the PNG.
    expect(linksOf(file, "icon")).toEqual([
      { href: "/favicon.png", type: "image/png", sizes: "96x96" },
      { href: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
    ]);
    expect(isServed("/favicon.png")).toBe(true);
    expect(isServed("/favicon.svg")).toBe(true);
  });

  it.each(htmlFiles)("are a single one for the home screen on %s", (file) => {
    const links = linksOf(file, "apple-touch-icon");
    expect(links.map(({ href }) => href)).toEqual(["/apple-touch-icon.png"]);
    expect(isServed("/apple-touch-icon.png")).toBe(true);
  });

  it("have 96 pixels in the PNG of the tab", async () => {
    const { format, width, height } = await sharp(`${DIST}/favicon.png`).metadata();
    expect({ format, width, height }).toEqual({ format: "png", width: 96, height: 96 });
  });

  it("show the same drawing in both files of the tab", async () => {
    const [png, svg] = await Promise.all(
      ["favicon.png", "favicon.svg"].map((file) =>
        sharp(`${DIST}/${file}`).resize(96, 96).ensureAlpha().raw().toBuffer(),
      ),
    );
    const differences = [...(png ?? [])].map((value, i) => Math.abs(value - (svg?.[i] ?? 0)));
    // Two programs draw the edges of the shapes a little differently.
    const average = differences.reduce((sum, value) => sum + value, 0) / differences.length;
    expect(average, "Make favicon.png again from favicon.svg").toBeLessThan(1);
  });

  it("have the deep colour of the site behind the letters of the home screen", async () => {
    const icon = sharp(`${DIST}/apple-touch-icon.png`);
    const corner = await icon.extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect(`#${corner.toString("hex")}`).toBe(deepColour());
  });

  it("fill the square of the home screen, without transparency", async () => {
    const icon = sharp(`${DIST}/apple-touch-icon.png`);
    const { format, width, height } = await icon.metadata();
    expect({ format, width, height }).toEqual({ format: "png", width: 180, height: 180 });
    expect((await icon.stats()).isOpaque).toBe(true);
  });

  describe("SVG of the tab", () => {
    const svg = read("favicon.svg");
    const elements = parse(svg).querySelectorAll("*");

    it("is square and has only shapes, so it needs no font and no other file", () => {
      const [, , width, height] = (elements[0]?.getAttribute("viewBox") ?? "").split(" ");
      expect(Number(width)).toBeGreaterThan(0);
      expect(height).toBe(width);
      // A size of its own could give it another shape.
      expect(elements[0]?.attributes).not.toHaveProperty("width");
      expect(elements[0]?.attributes).not.toHaveProperty("height");
      expect(elements.map((element) => element.rawTagName)).toEqual(["svg", "rect", "path"]);
      expect(svg).not.toMatch(/href|url\(|@import|<\?xml-stylesheet/i);
    });

    it("has only white and the deep colour of the site", () => {
      const deep = deepColour();
      expect(deep).toBeDefined();
      // Every shape names its colour: without one, it would be black.
      const [, ...shapes] = elements;
      expect(shapes.map((shape) => shape.getAttribute("fill"))).toEqual([deep, "#fff"]);
      expect(svg).not.toMatch(/\b(stroke|style|opacity|color)\b/i);
    });
  });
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

  it("links to both home pages and both privacy pages", () => {
    const links = root.querySelectorAll("a").map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/", "/privacy/", "/es/", "/es/privacidad/"]);
  });
});
