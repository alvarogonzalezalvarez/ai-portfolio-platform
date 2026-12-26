import { globSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import { markdownToHtml, markdownToMdast } from "satteri";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import {
  LOCALES,
  markdownPath,
  PAGE_IDS,
  PAGES,
  pageUrl,
  type Locale,
} from "../../src/domain/routes.ts";
import person from "../../content/person.json" with { type: "json" };
import { pageMarkdown } from "../../src/domain/markdown.ts";
import { sampleText, withText } from "../samples/samples.ts";
import { DIST, document, fileFor, indexableFiles, isServed, read } from "./dist.ts";
import { parseRedirects, redirectFor } from "./redirects.ts";
import { normalize, parsePage, textBlocks } from "./texts.ts";

const ORIGIN = "https://alvarogonzalezalvarez.com";
const LLMS = `${ORIGIN}/llms.txt`;
// The parser of the site, with the same options, and none of the code of the converter.
const plain = { gfm: false, frontmatter: false };
/** Only a page with a table needs the extensions of GitHub, which also make links of addresses. */
const featuresFor = (root: HTMLElement) => ({
  ...plain,
  gfm: root.querySelector("table") !== null,
});

const versions = PAGE_IDS.flatMap((page) =>
  LOCALES.map((locale) => ({
    page,
    locale,
    html: fileFor(PAGES[page][locale]).slice(1),
    markdown: fileFor(markdownPath(PAGES[page][locale])).slice(1),
    url: pageUrl(page, locale),
  })),
);

function split(file: string) {
  const [, yaml, body] = /^---\n(.*?)\n---\n(.*)$/s.exec(read(file)) ?? [];
  if (yaml === undefined || body === undefined) throw new Error(`${file} has no YAML block`);
  return { yaml, body };
}

function element(root: HTMLElement, selector: string): HTMLElement {
  const found = root.querySelector(selector);
  if (!found) throw new Error(`No ${selector}`);
  return found;
}

const headings = (root: HTMLElement) =>
  root
    .querySelectorAll("h1, h2, h3, h4, h5, h6")
    .map((heading) => [heading.rawTagName.toLowerCase(), normalize(heading.text)]);
/** A link whose text is its own address, which the extensions of GitHub make by themselves. */
const isAddress = (a: HTMLElement) =>
  /^(https?:\/\/|www\.)\S+$/.test(a.text) && !!a.getAttribute("href")?.endsWith(a.text);
const links = (root: HTMLElement, base: string) => {
  // Only next to a table are those extensions on, and such a link the same as a plain address.
  const extended = root.querySelector("table") !== null;
  return root
    .querySelectorAll("a")
    .filter((a) => !extended || !isAddress(a))
    .map((a) => new URL(a.getAttribute("href") ?? "", base).href);
};
const images = (root: HTMLElement, base: string) =>
  root
    .querySelectorAll("img")
    .map((img) => [new URL(img.getAttribute("src") ?? "", base).href, img.getAttribute("alt")]);
const code = (root: HTMLElement) => ({
  blocks: root.querySelectorAll("pre").map((pre) => pre.text.replace(/\n$/, "")),
  all: root.querySelectorAll("code").map((own) => own.text.replace(/\n$/, "")),
  languages: root
    .querySelectorAll("pre code")
    .map((own) => /language-(\S+)/.exec(own.getAttribute("class") ?? "")?.[1]),
});
const tables = (root: HTMLElement) =>
  root
    .querySelectorAll("table")
    .map((table) =>
      table
        .querySelectorAll("tr")
        .map((row) => row.querySelectorAll("th, td").map((cell) => normalize(cell.text))),
    );
const mainOf = (html: string) => element(parsePage(html), "main");
const render = (markdown: string, root: HTMLElement) =>
  parsePage(`<main>${markdownToHtml(markdown, { features: featuresFor(root) }).html}</main>`);
/** Everything that a page and its Markdown version must have in common. */
const contents = (root: HTMLElement, base: string) => ({
  texts: textBlocks(root),
  headings: headings(root),
  links: links(root, base),
  images: images(root, base),
  code: code(root),
  tables: tables(root),
});

it("has a Markdown version of every indexable page, and no other", () => {
  const expected = indexableFiles.map((file) => file.replace(/\.html$/, ".md"));
  expect(globSync("**/*.md", { cwd: DIST }).toSorted()).toEqual(expected.toSorted());
});

describe.each(versions)("$markdown", ({ html, markdown, url }) => {
  const main = () => mainOf(read(html));
  const rendered = () => render(split(markdown).body, main());

  it("has the same texts, headings, links, images, code and tables as its page", () => {
    expect(contents(rendered(), url)).toEqual(contents(main(), url));
  });

  it("has no HTML tags outside its code", () => {
    const tags: string[] = [];
    const visit = (node: { type: string; value?: unknown; children?: unknown }) => {
      if (node.type === "html") tags.push(String(node.value));
      if (Array.isArray(node.children)) node.children.forEach(visit);
    };
    visit(markdownToMdast(split(markdown).body, { features: featuresFor(main()) }));
    expect(tags).toEqual([]);
  });

  it("has absolute URLs, served without a redirect if they are on the site", () => {
    const root = rendered();
    const targets = [
      ...root.querySelectorAll("a").map((a) => a.getAttribute("href") ?? ""),
      ...root.querySelectorAll("img").map((img) => img.getAttribute("src") ?? ""),
    ];
    const redirects = parseRedirects(read("_redirects"));
    const broken = targets.filter((target) => {
      if (!/^[a-z][a-z0-9+.-]*:/i.test(target)) return true;
      const { origin, pathname } = new URL(target);
      if (origin !== ORIGIN) return false;
      return !isServed(pathname) || redirectFor(redirects, pathname) !== undefined;
    });
    expect(broken).toEqual([]);
  });

  it("starts with the metadata of its page", () => {
    const root = document(html);
    const attribute = (selector: string, name: string) =>
      element(root, selector).getAttribute(name);
    expect(parseYaml(split(markdown).yaml)).toEqual({
      title: element(root, "title").text,
      description: attribute('meta[name="description"]', "content"),
      url: attribute('link[rel="canonical"]', "href"),
      language: attribute("html", "lang"),
    });
  });
});

describe("an article with a table, code and a diagram", async () => {
  const path = PAGES["epic-win"].en;
  const page = withText(read(fileFor(path).slice(1)), await sampleText("en"));
  const markdown = pageMarkdown(page);

  it("has the same contents in its Markdown version", () => {
    const main = mainOf(page);
    const { tables: found, code: samples } = contents(main, ORIGIN);
    expect(found).toHaveLength(1);
    expect(samples.languages).toEqual(["ts", "json", "yaml", "bash", "css"]);
    const body = markdown.split("\n---\n")[1] ?? "";
    expect(contents(render(body, main), ORIGIN)).toEqual(contents(main, ORIGIN));
  });

  it("has the caption of the table as a paragraph before it", () => {
    expect(markdown).toContain("\n\nChecks of each change\n\n| Check | Command |");
  });
});

/** `llms.txt` as HTML, from the same parser as the pages. */
const llms = () =>
  parsePage(`<main>${markdownToHtml(read("llms.txt"), { features: plain }).html}</main>`);
const blocks = () =>
  element(llms(), "main").childNodes.filter(
    (node): node is HTMLElement => "rawTagName" in node && !!node.rawTagName,
  );

/** Every link, with the second-level section that lists it and the note after it. */
function listed() {
  let section = "";
  return blocks().flatMap((block) => {
    if (block.rawTagName === "h2") section = block.text;
    if (block.rawTagName !== "ul") return [];
    return block.querySelectorAll("li").map((item) => {
      const link = element(item, "a");
      const name = link.text;
      const note = item.text.trim().slice(name.length).replace(/^: /, "");
      return { section, url: link.getAttribute("href") ?? "", name, note };
    });
  });
}

describe("llms.txt", () => {
  it("has a title, a summary, an explanation and then one section per language", () => {
    expect(blocks().map((block) => block.rawTagName)).toEqual([
      "h1",
      "blockquote",
      "p",
      ...LOCALES.flatMap(() => ["h2", "ul"]),
    ]);
  });

  it("is headed by the name of the author", () => {
    expect(blocks()[0]?.text).toBe(person.author.name);
  });

  it("lists every Markdown version once, in the section of its language", () => {
    const sections: Record<Locale, string> = { en: "English", es: "Spanish" };
    const expected = LOCALES.flatMap((locale) =>
      versions
        .filter((version) => version.locale === locale)
        .map(({ page }) => [sections[locale], `${ORIGIN}${markdownPath(PAGES[page][locale])}`]),
    );
    expect(listed().map(({ section, url }) => [section, url])).toEqual(expected);
  });

  it("names and describes each link with its page", () => {
    for (const { url, name, note } of listed()) {
      const version = versions.find(({ markdown }) => `${ORIGIN}/${markdown}` === url);
      const root = document(version?.html ?? "");
      expect({ url, name, note }).toEqual({
        url,
        name: element(root, "title").text,
        note: element(root, 'meta[name="description"]').getAttribute("content"),
      });
    }
  });

  it("is summarized by the introduction of the English home page", () => {
    const introduction = element(document("index.html"), "main p").text;
    expect(blocks()[1]?.text.trim()).toBe(introduction);
  });
});

function declared(file: string) {
  const root = document(file);
  const hrefs = (selector: string) =>
    root.querySelectorAll(selector).map((link) => link.getAttribute("href"));
  return {
    markdown: hrefs('link[rel="alternate"][type="text/markdown"]'),
    describedby: hrefs('link[rel="describedby"]'),
  };
}

describe("discovery", () => {
  it.each(versions)("declares $markdown and llms.txt on its page", ({ page, locale, html }) => {
    expect(declared(html)).toEqual({
      markdown: [`${ORIGIN}${markdownPath(PAGES[page][locale])}`],
      describedby: [LLMS],
    });
  });

  it("declares neither on the error page", () => {
    expect(declared("404.html")).toEqual({ markdown: [], describedby: [] });
  });
});

it("keeps Markdown versions out of the sitemap", () => {
  expect(read("sitemap.xml")).not.toMatch(/\.md</);
});
