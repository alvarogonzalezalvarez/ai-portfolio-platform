import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { parse } from "node-html-parser";
import { isRecord } from "../../scripts/is-record.ts";
import { MARKDOWN } from "../../scripts/markdown-options.ts";
import { completeArticle } from "../../src/domain/article-html.ts";
import { loadingOf } from "../../src/domain/images.ts";
import type { Locale } from "../../src/domain/routes.ts";
import { TAG_IDS, tagName, type TagId } from "../../src/domain/tags.ts";
import { ui } from "../../src/i18n/ui.ts";

// What no published article has yet, made like the real pages. Nothing here is published.

interface Processor {
  createSatteriMarkdownProcessor: (
    options: typeof MARKDOWN,
  ) => Promise<{ render: (content: string) => Promise<{ code: string }> }>;
}

const isProcessor = (module: unknown): module is Processor =>
  isRecord(module) && typeof module["createSatteriMarkdownProcessor"] === "function";

/** The processor that Astro uses, which is a dependency of Astro and not of this project. */
async function processor() {
  const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
  const file = pathToFileURL(fromAstro.resolve("@astrojs/markdown-satteri")).href;
  const module: unknown = await import(file);
  if (!isProcessor(module)) throw new Error("Astro has another Markdown processor");
  return module.createSatteriMarkdownProcessor(MARKDOWN);
}

export const SAMPLE_SOURCE = readFileSync(new URL("article.md", import.meta.url), "utf8");
export const DIAGRAM_PATH = "/blog/img/sample-diagram.svg";
export const DIAGRAM = readFileSync(new URL("diagram.svg", import.meta.url), "utf8");

/** The text of the sample article, as its page would have it. */
export async function sampleText(locale: Locale): Promise<string> {
  const { code } = await (await processor()).render(SAMPLE_SOURCE);
  return completeArticle(code, ui[locale].areas);
}

/** The page of a real article with another text. */
export function withText(page: string, text: string): string {
  const root = parse(page, { comment: true });
  const area = root.querySelector(".prose");
  if (!area) throw new Error("The page is not an article");
  area.innerHTML = text;
  return root.toString();
}

export interface Entry {
  title: string;
  tags: TagId[];
}

/**
 * The tags of each entry: its own one and, in every other entry, also the next two. So each tag
 * of the site is in some entries and not in others.
 */
const tagsOf = (index: number): TagId[] =>
  (index % 2 === 0 ? [0, 1, 2] : [0]).flatMap(
    (offset) => TAG_IDS[(index + offset) % TAG_IDS.length] ?? [],
  );
const TITLES = [
  "How a specification becomes a pull request",
  "Caching at the edge",
  "A static site with no JavaScript, measured on a slow phone and on a fast one",
  "Redirects that nobody notices",
];

/** Twelve invented articles, with different tags. */
export const ENTRIES: Entry[] = Array.from({ length: 12 }, (_, index) => ({
  title: `${TITLES[index % TITLES.length]} (${index + 1})`,
  tags: tagsOf(index),
}));

/** A blog page whose list has the invented articles, each made from the entry of the real one. */
export function withEntries(page: string, locale: Locale): string {
  const root = parse(page, { comment: true });
  const [real, ...others] = root.querySelectorAll("article.teaser");
  if (!real) throw new Error("The page has no list of articles");
  const entries = ENTRIES.map(({ title, tags }, index) => {
    const entry = parse(real.outerHTML);
    entry.querySelector("article")?.setAttribute("data-tags", tags.join(" "));
    entry.querySelector("h3 a")?.set_content(title);
    const names = tags.map((tag) => `<li>${tagName(tag, locale)}</li>`).join("");
    entry.querySelector(".tags")?.set_content(names);
    const image = entry.querySelector("img");
    image?.setAttribute("alt", title);
    // Its own address, so that each request can be told apart.
    image?.setAttribute(
      "srcset",
      (image.getAttribute("srcset") ?? "").replaceAll(".webp", `.webp?entry=${index}`),
    );
    const loading = loadingOf(index);
    if (loading) image?.setAttribute("loading", loading);
    return entry.toString();
  });
  for (const other of others) other.remove();
  real.replaceWith(entries.join("\n"));
  return root.toString();
}
