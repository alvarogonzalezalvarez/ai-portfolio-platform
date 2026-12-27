import { globSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { ARTICLE_IDS, LOCALES, PAGES, pageUrl } from "../../src/domain/routes.ts";
import { DIST, document, htmlFiles, read } from "./dist.ts";

const LIST =
  "https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/discussions/categories/comments";
const TEXTS = {
  en: {
    title: "Comments",
    note: "Comments are stored in GitHub Discussions, so you need a GitHub account to write one.",
    link: "See them on GitHub",
  },
  es: {
    title: "Comentarios",
    note: "Los comentarios se guardan en GitHub Discussions, así que para escribir uno necesitas una cuenta de GitHub.",
    link: "Verlos en GitHub",
  },
} as const;

const fileOf = (path: string) => `${path.slice(1)}index.html`;
const VERSIONS = ARTICLE_IDS.flatMap((id) =>
  LOCALES.map((locale) => ({ id, locale, path: PAGES[id][locale] })),
);

function sectionOf(path: string): HTMLElement {
  const [section, ...others] = document(fileOf(path)).querySelectorAll("section.comments");
  if (!section || others.length > 0) throw new Error(`${path} must have one comments section`);
  return section;
}

/** What tells giscus what to show. */
function settingsOf(path: string): Record<string, string> {
  const attributes = sectionOf(path).querySelector(".giscus")?.attributes ?? {};
  return Object.fromEntries(
    Object.entries(attributes).filter(([name]) => name.startsWith("data-")),
  );
}

describe.each(VERSIONS)("$path", ({ locale, path }) => {
  const root = document(fileOf(path));

  it("has its comments between the main content and the footer", () => {
    const parts = root.querySelectorAll("body > main, body > section.comments, body > footer");
    expect(parts.map((part) => part.rawTagName)).toEqual(["main", "section", "footer"]);
  });

  it("names the section and links to the comments on GitHub in its language", () => {
    const section = sectionOf(path);
    const heading = section.querySelector("h2");
    expect(heading?.text.trim()).toBe(TEXTS[locale].title);
    expect(section.getAttribute("aria-labelledby")).toBe(heading?.getAttribute("id"));
    expect(section.querySelector("p")?.text.trim()).toBe(TEXTS[locale].note);
    const link = section.querySelector("a");
    expect(link?.text.trim()).toBe(TEXTS[locale].link);
    expect(link?.getAttribute("href")).toBe(LIST);
  });

  it("asks for the interface of its language and the scheme of the system", () => {
    expect(settingsOf(path)).toMatchObject({
      "data-lang": locale,
      "data-theme": "preferred_color_scheme",
      "data-mapping": "specific",
      "data-strict": "1",
    });
  });
});

describe.each(ARTICLE_IDS)("the article %s", (id) => {
  it("has the same thread in both languages", () => {
    const { "data-lang": _en, ...en } = settingsOf(PAGES[id].en);
    const { "data-lang": _es, ...es } = settingsOf(PAGES[id].es);
    expect(es).toEqual(en);
    for (const name of ["data-repo", "data-repo-id", "data-category-id", "data-term"]) {
      expect(en[name], name).toBeTruthy();
    }
  });

  it.each(LOCALES)("links a new thread to its English version from %s", (locale) => {
    const links = document(fileOf(PAGES[id][locale])).querySelectorAll(
      'meta[name="giscus:backlink"]',
    );
    expect(links.map((meta) => meta.getAttribute("content"))).toEqual([pageUrl(id, "en")]);
  });
});

it("gives each article its own thread", () => {
  const threads = ARTICLE_IDS.map((id) => settingsOf(PAGES[id].en)["data-term"]);
  expect(new Set(threads).size).toBe(ARTICLE_IDS.length);
});

it("has no comments section on other pages", () => {
  const articles = new Set(VERSIONS.map(({ path }) => fileOf(path)));
  const others = htmlFiles.filter((file) => !articles.has(file));
  expect(others.length).toBeGreaterThan(0);
  const found = others.filter((file) => document(file).querySelector(".comments, .giscus"));
  expect(found).toEqual([]);
});

it("leaves the comments out of the Markdown versions and the feeds", () => {
  const files = globSync("**/{*.md,feed.xml}", { cwd: DIST });
  expect(files.length).toBeGreaterThan(VERSIONS.length);
  for (const file of files) {
    for (const { note, link } of Object.values(TEXTS)) {
      expect(read(file), file).not.toContain(note);
      expect(read(file), file).not.toContain(link);
    }
  }
});
