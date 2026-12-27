import { readFileSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { formatDate } from "../../src/domain/dates.ts";
import type { Locale } from "../../src/domain/routes.ts";
import { document, htmlFiles, isNoindex, read } from "./dist.ts";
import { normalize, privateData, textBlocks } from "./texts.ts";

const VERSIONS = [
  {
    locale: "en",
    file: "privacy/index.html",
    heading: "Privacy",
    sections: [
      "Who is responsible",
      "Visiting the website",
      "Visit statistics",
      "Comments",
      "Why this data is used",
      "Data outside the European Union",
      "Your rights",
    ],
  },
  {
    locale: "es",
    file: "es/privacidad/index.html",
    heading: "Privacidad",
    sections: [
      "Quién es el responsable",
      "Al visitar la web",
      "Estadísticas de visitas",
      "Comentarios",
      "Por qué se usan estos datos",
      "Datos fuera de la Unión Europea",
      "Tus derechos",
    ],
  },
] as const;

const POLICIES = [
  "https://www.cloudflare.com/privacypolicy/",
  "https://github.com/giscus/giscus/blob/main/PRIVACY-POLICY.md",
  "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
];

interface FrontMatter {
  title: string;
  description: string;
  heading: string;
  introduction: string;
  updatedLabel: string;
  updated: Date;
}

function isFrontMatter(value: unknown): value is FrontMatter {
  if (typeof value !== "object" || value === null || !("updated" in value)) return false;
  const texts = ["title", "description", "heading", "introduction", "updatedLabel"];
  const fields = new Map<string, unknown>(Object.entries(value));
  return value.updated instanceof Date && texts.every((key) => typeof fields.get(key) === "string");
}

/** The content file of a version: its YAML block and each block of its Markdown, as plain text. */
function contentOf(locale: Locale) {
  const file = readFileSync(`content/pages/privacy/${locale}.md`, "utf8");
  const [, yaml = "", body = ""] = file.split(/^---$/m);
  const data: unknown = parseYaml(yaml, { customTags: ["timestamp"] });
  if (!isFrontMatter(data)) throw new Error(`content/pages/privacy/${locale}.md lacks a field`);
  const texts = body
    .split(/\n{2,}|\n(?=- )/)
    .map((block) => block.replace(/^(#+|-) /, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"))
    .map(normalize)
    .filter((block) => block !== "");
  return { data, texts };
}

function mainOf(root: HTMLElement): HTMLElement {
  const main = root.querySelector("main");
  if (!main) throw new Error("The page has no main element");
  return main;
}

const hrefs = (root: HTMLElement) =>
  root.querySelectorAll("a[href]").map((a) => a.getAttribute("href") ?? "");

/** The elements of the first section, up to the second heading. */
function firstSection(main: HTMLElement): HTMLElement[] {
  const [heading] = main.querySelectorAll("h2");
  const siblings: HTMLElement[] = [];
  let next = heading?.nextElementSibling;
  while (next && next.rawTagName !== "h2") {
    siblings.push(next);
    next = next.nextElementSibling;
  }
  return siblings;
}

describe.each(VERSIONS)("privacy page in $locale", ({ locale, file, heading, sections }) => {
  const root = () => document(file);
  const content = () => contentOf(locale);

  it("is indexable, in its language, with its main heading", () => {
    expect(isNoindex(root())).toBe(false);
    expect(root().querySelector("html")?.getAttribute("lang")).toBe(locale);
    expect(
      root()
        .querySelectorAll("h1")
        .map((h1) => h1.text),
    ).toEqual([heading]);
  });

  it("has every text of its content file, in the same order", () => {
    const { data, texts } = content();
    const expected = [
      data.heading,
      data.introduction,
      `${data.updatedLabel} ${formatDate(data.updated, locale)}`,
      ...texts,
    ];
    const shown = textBlocks(mainOf(root()));
    expect(shown).toEqual(expected.map(normalize));
    expect(root().querySelector("title")?.text).toBe(data.title);
    expect(root().querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      data.description,
    );
  });

  it("has a title and a description that a search result shows whole", () => {
    expect(root().querySelector("title")?.text.length).toBeLessThanOrEqual(65);
    const description = root().querySelector('meta[name="description"]')?.getAttribute("content");
    expect(description?.length).toBeLessThanOrEqual(160);
  });

  it("starts with the person responsible and how to write to them", () => {
    const section = firstSection(mainOf(root()));
    expect(section.map((element) => element.text).join(" ")).toContain("Álvaro González Álvarez");
    expect(section.flatMap(hrefs)).toEqual(["mailto:contact@alvarogonzalezalvarez.com"]);
    expect(privateData(read(file))).toEqual([]);
  });

  it("has a heading for each subject, in order", () => {
    expect(
      mainOf(root())
        .querySelectorAll("h2")
        .map((h2) => h2.text),
    ).toEqual(sections);
  });

  it("links to the privacy policies of the services", () => {
    expect(hrefs(mainOf(root()))).toEqual(expect.arrayContaining(POLICIES));
  });

  it("shows the date of its last update, also for programs", () => {
    const { updated } = content().data;
    const time = mainOf(root()).querySelectorAll("time");
    expect(time.map((one) => [one.getAttribute("datetime"), one.text.trim()])).toEqual([
      [updated.toISOString(), formatDate(updated, locale)],
    ]);
  });
});

/** What two versions that say the same have in common. */
function structure(root: HTMLElement) {
  const main = mainOf(root);
  return {
    elements: main.querySelectorAll("h1, h2, h3, p, ul, ol, li").map((one) => one.rawTagName),
    links: hrefs(main).filter((href) => href.startsWith("https://")),
    date: main.querySelector("time")?.getAttribute("datetime"),
  };
}

describe("both versions of the privacy page", () => {
  const [english, spanish] = VERSIONS.map(({ file }) => file);
  const both = () => [document(english ?? ""), document(spanish ?? "")] as const;

  it("have the same structure, links and date", () => {
    const [en, es] = both();
    expect(structure(es)).toEqual(structure(en));
  });

  it("have texts of their own", () => {
    const texts = both().map((root) => [
      root.querySelector("title")?.text,
      root.querySelector('meta[name="description"]')?.getAttribute("content"),
      ...root.querySelectorAll("main :is(h1, h2, p)").map((one) => one.text.trim()),
    ]);
    const [en = [], es = []] = texts;
    expect(en.length).toBeGreaterThan(2);
    expect(es.filter((text) => en.includes(text))).toEqual([]);
  });
});

const NAMES: Record<string, string> = { en: "Privacy", es: "Privacidad" };
const PATHS: Record<string, string> = { en: "/privacy/", es: "/es/privacidad/" };

/** The links to a privacy page inside an element, with their names. */
function privacyLinks(element: HTMLElement) {
  return element
    .querySelectorAll("a[href]")
    .filter((a) => Object.values(PATHS).includes(a.getAttribute("href") ?? ""))
    .map((a) => ({
      name: a.text.trim(),
      href: a.getAttribute("href"),
      hidden: a.closest("[hidden]") !== null,
    }));
}

const expectedLink = (locale: string) => [
  { name: NAMES[locale], href: PATHS[locale], hidden: false },
];

const withFooter = htmlFiles.filter((file) => document(file).querySelector("footer"));

it("has a footer on every page but the error page", () => {
  expect(withFooter).toEqual(htmlFiles.filter((file) => file !== "404.html"));
});

it.each(withFooter)("links to the privacy page from the footer of %s", (file) => {
  const root = document(file);
  const footer = root.querySelector("footer");
  if (!footer) throw new Error(`${file} has no footer`);
  const locale = root.querySelector("html")?.getAttribute("lang") ?? "";
  expect(privacyLinks(footer)).toEqual(expectedLink(locale));
});

it("links to the privacy page of each language from the error page", () => {
  const main = mainOf(document("404.html"));
  const spanish = main.querySelector('section[lang="es"]');
  if (!spanish) throw new Error("The error page has no text in Spanish");
  expect(privacyLinks(spanish)).toEqual(expectedLink("es"));
  spanish.remove();
  expect(privacyLinks(main)).toEqual(expectedLink("en"));
});
