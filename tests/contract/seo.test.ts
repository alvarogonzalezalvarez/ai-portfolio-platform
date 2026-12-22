import { describe, expect, it } from "vitest";
import { document, indexableFiles, read } from "./dist.ts";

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

function sharedNodes(file: string): Node[] {
  return graphOf(file).filter((node) => node["@type"] === "Person" || node["@type"] === "WebSite");
}

it("gives the author and the website the same data in every language", () => {
  expect(sharedNodes("es/index.html")).toEqual(sharedNodes("index.html"));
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
