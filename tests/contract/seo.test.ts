import { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { formatDate } from "../../src/domain/dates.ts";
import { ARTICLE_IDS, LOCALES, PAGES } from "../../src/domain/routes.ts";
import { document, indexableFiles, isServed, read } from "./dist.ts";

interface Node {
  "@type"?: string;
  "@id"?: string;
  [key: string]: unknown;
}

const origin = "https://alvarogonzalezalvarez.com";

function isGraph(data: unknown): data is { "@graph": Node[] } {
  return typeof data === "object" && data !== null && "@graph" in data;
}

function graphOf(file: string): Node[] {
  const scripts = document(file).querySelectorAll('script[type="application/ld+json"]');
  expect(scripts).toHaveLength(1);
  const data: unknown = JSON.parse(scripts[0]?.rawText ?? "");
  if (!isGraph(data)) throw new Error(`${file} has no @graph`);
  return data["@graph"];
}

/** Every `{ "@id": ... }` that only points to another node. */
function references(value: unknown): string[] {
  if (typeof value !== "object" || value === null) return [];
  const entries = Object.entries(value);
  if (entries.length === 1 && entries[0]?.[0] === "@id") return [String(entries[0][1])];
  return entries.flatMap(([, child]) => references(child));
}

describe.each([
  ["index.html", "en"],
  ["es/index.html", "es"],
])("structured data of %s", (file, locale) => {
  const graph = graphOf(file);
  const node = (type: string) => graph.find((candidate) => candidate["@type"] === type);

  it("describes the author, the website and the profile page", () => {
    expect(node("Person")?.["@id"]).toBe(`${origin}/#person`);
    expect(node("WebSite")?.["@id"]).toBe(`${origin}/#website`);
    expect(node("ProfilePage")).toMatchObject({
      mainEntity: { "@id": `${origin}/#person` },
      inLanguage: locale,
    });
  });

  it("resolves every reference", () => {
    const ids = graph.map((candidate) => candidate["@id"]);
    expect(references(graph).filter((id) => !ids.includes(id))).toEqual([]);
  });
});

describe.each(["index.html", "es/index.html"])("home page %s", (file) => {
  const root = document(file);

  it("is titled and described for a search result, with the name of the author first", () => {
    const title = root.querySelector("title")?.text ?? "";
    const description = root.querySelector('meta[name="description"]')?.getAttribute("content");
    expect(title.startsWith("Álvaro González")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description).toBeTruthy();
    expect(description?.length).toBeLessThanOrEqual(160);
    expect(root.querySelector("h1")?.text).toBe("Álvaro González");
  });

  it("gives the author the job title of the current job", () => {
    const person = graphOf(file).find((node) => node["@type"] === "Person");
    expect(person?.["jobTitle"]).toBe("Software Architect");
    expect(root.querySelector("#resume article h4")?.text).toMatch(/^Software Architect /);
  });
});

/** What a home or blog page says about itself. */
const facts = (name: string) => {
  const root = document(name);
  return {
    title: root.querySelector("title")?.text ?? "",
    description: root.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
    heading: root.querySelector("h1")?.text,
    introduction: root.querySelector(".masthead .lead")?.text ?? "",
  };
};

describe.each([
  ["blog/index.html", "index.html"],
  ["es/blog/index.html", "es/index.html"],
])("blog page %s", (file, homeFile) => {
  const { title, description, heading, introduction } = facts(file);

  it("is titled and described for a search result, as the blog of the author", () => {
    expect(title.startsWith("Álvaro González")).toBe(true);
    expect(title).toContain("Blog");
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description).not.toBe("");
    expect(description.length).toBeLessThanOrEqual(160);
    expect(heading).toBe("Álvaro González");
  });

  it("differs from the home page", () => {
    const home = facts(homeFile);
    expect(introduction).not.toBe("");
    expect([title, description, introduction]).not.toContain(home.title);
    expect(description).not.toBe(home.description);
    expect(introduction).not.toBe(home.introduction);
  });

  it("does not name the subjects of the previous blog", () => {
    expect(`${title} ${description}`).not.toMatch(/java|websphere/i);
  });
});

describe.each(["index.html", "es/index.html"])("author facts of %s", (file) => {
  const root = document(file);
  const person = graphOf(file).find((node) => node["@type"] === "Person");
  const resume = root.querySelector("#resume");

  /** The entries of the resume under its heading at `position`. */
  function block(position: number) {
    const children = resume?.querySelector(".area-content")?.childNodes ?? [];
    const elements = children.filter((child) => child instanceof HTMLElement);
    const headings = elements.flatMap((element, i) => (element.tagName === "H3" ? [i] : []));
    return elements.slice((headings[position] ?? 0) + 1, headings[position + 1]);
  }

  it("shows the portrait of its first section, which the site serves", () => {
    const src = root.querySelector("main section img")?.getAttribute("src") ?? "";
    expect(person?.["image"]).toBe(`${origin}${src}`);
    expect(isServed(src)).toBe(true);
  });

  it("lists the topics, then the skills of the resume", () => {
    const skills = block(4).flatMap((list) => list.querySelectorAll("li").map((li) => li.text));
    expect(skills).toHaveLength(16);
    const known = [
      "Software Architecture",
      "Web Scalability",
      "eCommerce",
      "CDN",
      "AI Agents",
      ...skills,
    ];
    expect(person?.["knowsAbout"]).toEqual(known);
    expect(new Set(known).size).toBe(known.length);
  });

  it("names the university of the education block", () => {
    expect(person?.["alumniOf"]).toEqual({
      "@type": "CollegeOrUniversity",
      name: "Universidad de Cádiz",
      url: "https://www.uca.es/",
    });
    // The English page translates the name in its text.
    const shown = file === "es/index.html" ? "Universidad de Cádiz" : "University of Cádiz";
    expect(
      block(3)
        .map((entry) => entry.text)
        .join(" "),
    ).toContain(shown);
  });

  it("names the employer of the current job", () => {
    expect(person?.["worksFor"]).toEqual({
      "@type": "Organization",
      name: "knowmad mood",
      url: "https://www.knowmadmood.com/",
    });
    const company = resume?.querySelector("article .company")?.text ?? "";
    expect(company.startsWith("knowmad mood")).toBe(true);
  });

  it("gives the country as its code", () => {
    expect(person?.["address"]).toMatchObject({ addressCountry: "ES" });
  });
});

/** Every node that is an organization, however deep. */
function organizations(value: unknown): Node[] {
  if (typeof value !== "object" || value === null) return [];
  const nested = Object.values(value).flatMap((child) => organizations(child));
  const type = "@type" in value ? String(value["@type"]) : "";
  return /Organization|University/.test(type) ? [{ ...value }, ...nested] : nested;
}

const pagesWithData = [
  "index.html",
  "es/index.html",
  ...ARTICLE_IDS.flatMap((id) => LOCALES.map((l) => `${PAGES[id][l].slice(1)}index.html`)),
];

describe.each(pagesWithData)("organizations and publisher of %s", (file) => {
  const graph = graphOf(file);

  it("does not name a client as an organization", () => {
    const named = organizations(graph).map((node) => String(node["name"]));
    expect(named).not.toHaveLength(0);
    expect(named.filter((name) => /inditex/i.test(name))).toEqual([]);
  });

  it("names the author as the publisher of the website", () => {
    const website = graph.find((node) => node["@type"] === "WebSite");
    expect(website?.["publisher"]).toEqual({ "@id": `${origin}/#person` });
  });
});

function sharedNodes(file: string): Node[] {
  return graphOf(file).filter((node) => node["@type"] === "Person" || node["@type"] === "WebSite");
}

it("gives the author and the website the same data in every language", () => {
  expect(sharedNodes("es/index.html")).toEqual(sharedNodes("index.html"));
});

function personOf(file: string): Node | undefined {
  return graphOf(file).find((node) => node["@type"] === "Person");
}

const articleVersions = ARTICLE_IDS.flatMap((id) =>
  LOCALES.map((locale) => ({ file: `${PAGES[id][locale].slice(1)}index.html`, locale })),
);

describe.each(articleVersions)("structured data of $file", ({ file, locale }) => {
  const graph = graphOf(file);
  const article = graph.find((node) => node["@type"] === "Article");
  const root = document(file);
  const attribute = (selector: string, name: string) =>
    root.querySelector(selector)?.getAttribute(name);

  it("matches the page", () => {
    const published = attribute("main time", "datetime") ?? "";
    expect(article).toMatchObject({
      headline: root.querySelector("h1")?.text,
      description: attribute('meta[name="description"]', "content"),
      image: attribute('meta[property="og:image"]', "content"),
      datePublished: published,
      dateModified: published,
      url: attribute('link[rel="canonical"]', "href"),
      inLanguage: attribute("html", "lang"),
    });
    expect(root.querySelector("main time")?.text).toBe(formatDate(new Date(published), locale));
  });

  it("names its author once in its metadata, as in its header", () => {
    const names = root
      .querySelectorAll('meta[name="author" i]')
      .map((m) => m.getAttribute("content"));
    expect(names).toEqual([personOf(file)?.["name"]]);
    expect(names[0]).toBeTruthy();
    expect(root.querySelector("main article .masthead p:has(time)")?.text).toContain(names[0]);
  });

  it("names the author of the home page, and resolves every reference", () => {
    expect(article).toMatchObject({ author: { "@id": `${origin}/#person` } });
    expect(personOf(file)).toEqual(personOf("index.html"));
    const ids = graph.map((node) => node["@id"]);
    expect(references(graph).filter((id) => !ids.includes(id))).toEqual([]);
  });
});

it("lists in the sitemap exactly the canonical URLs of the indexable pages", () => {
  const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
  const canonicals = indexableFiles.map(
    (file) => document(file).querySelector('link[rel="canonical"]')?.attributes["href"],
  );
  expect(new Set(listed)).toEqual(new Set(canonicals));
  expect(listed).toHaveLength(canonicals.length);
});

it("lets every crawler read everything, for every use", () => {
  const lines = read("robots.txt")
    .split("\n")
    .filter((line) => line !== "");
  expect(lines).toEqual([
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Allow: /",
    `Sitemap: ${origin}/sitemap.xml`,
  ]);
});
