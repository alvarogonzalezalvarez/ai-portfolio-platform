import { globSync, readFileSync, statSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import tags from "../../content/tags.json" with { type: "json" };
import { coverCopies } from "../../src/domain/images.ts";
import { DIST, document, htmlFiles, isServed, read } from "./dist.ts";
import { article, blog, feed } from "./previous.ts";
import exceptions from "./text-exceptions.json" with { type: "json" };
import { compareTexts, normalize, parsePage, textBlocks } from "./texts.ts";
import { parseXml, readFeed } from "./xml.ts";

const origin = "https://alvarogonzalezalvarez.com";
const EN = "/blog/github-pages-cloudflare-and-google-domains-epic-win/";
const ES = "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/";

const LANGUAGES = [
  { locale: "en", home: "/", blog: "/blog/", article: EN, date: "Jan 21, 2016" },
  { locale: "es", home: "/es/", blog: "/es/blog/", article: ES, date: "21 de enero de 2016" },
] as const;

/** The tags in the YAML block of an article. */
function tagsOf(file: string): string[] {
  const data: unknown = parseYaml(readFileSync(file, "utf8").split("---\n")[1] ?? "");
  if (typeof data !== "object" || data === null || !("tags" in data) || !Array.isArray(data.tags)) {
    throw new Error(`${file} has no tags`);
  }
  return data.tags.map(String);
}

const fileOf = (path: string) => `${path.slice(1)}index.html`;
/** `pre` must be parsed, to compare the code block too. */
const page = (path: string) => parsePage(read(fileOf(path)));
const articleOf = (path: string): HTMLElement => {
  const element = page(path).querySelector("main article");
  if (!element) throw new Error(`${path} has no article`);
  return element;
};
const attributes = (root: HTMLElement, selector: string, name: string) =>
  root.querySelectorAll(selector).map((element) => element.getAttribute(name));
const description = (path: string) =>
  attributes(page(path), 'meta[name="description"]', "content")[0];

/** The tags that the author approved for the article, in order, as `content/tags.json` names them. */
const TAGS = ["web-technologies", "cloudflare", "cdn", "github-pages"] as const;
const namesOf = (locale: "en" | "es") => TAGS.map((tag) => tags[tag][locale]);

describe.each(LANGUAGES)("tags of the article in $locale", (language) => {
  it("are declared to link previews, in order", () => {
    expect(attributes(page(language.article), 'meta[property="article:tag"]', "content")).toEqual(
      namesOf(language.locale),
    );
  });
});

it("has at least one article for each tag of the site", () => {
  const used = globSync("content/articles/*/*.md").flatMap((file) => tagsOf(file));
  expect(Object.keys(tags).filter((tag) => !used.includes(tag))).toEqual([]);
});

it("gives every article the same tags in both languages, in the same order", () => {
  const folders = globSync("content/articles/*");
  expect(folders.length).toBeGreaterThan(0);
  for (const folder of folders) {
    expect(tagsOf(`${folder}/es.md`), folder).toEqual(tagsOf(`${folder}/en.md`));
  }
});

describe.each(LANGUAGES)("blog in $locale", (language) => {
  const list = page(language.blog);
  const title = articleOf(language.article).querySelector("h1")?.text;

  it("lists the article with its title, date, summary, image and link", () => {
    const [entry, ...others] = list.querySelectorAll("main article");
    expect(others).toEqual([]);
    expect(entry?.querySelector("h3")?.text.trim()).toBe(title);
    expect(entry?.querySelector("h3 a")?.getAttribute("href")).toBe(language.article);
    expect(entry?.querySelector("time")?.text).toBe(language.date);
    expect(entry?.querySelectorAll("p").map((p) => p.text)).toContain(
      description(language.article),
    );
    expect(entry?.querySelector("img")?.getAttribute("src")).toBe(blog.images[0]?.src);
  });

  it.each([language.blog, language.article])("leads from %s back to the home page", (path) => {
    expect(attributes(page(path), "a", "href")).toContain(language.home);
  });

  it("leads from the article back to the blog page", () => {
    expect(attributes(page(language.article), "a", "href")).toContain(language.blog);
  });

  it.each([language.blog, language.article])("declares its feed, and no other, on %s", (path) => {
    expect(attributes(page(path), 'link[type="application/rss+xml"]', "href")).toEqual([
      `${origin}${language.blog}feed.xml`,
    ]);
  });
});

it("declares no feed on any other page", () => {
  const blogFiles = LANGUAGES.flatMap(({ blog: list, article: own }) => [
    fileOf(list),
    fileOf(own),
  ]);
  const others = htmlFiles.filter((file) => !blogFiles.includes(file));
  for (const file of others) {
    expect(document(file).querySelectorAll('link[type="application/rss+xml"]')).toEqual([]);
  }
});

describe("texts of the previous blog", () => {
  it("are kept on the blog page", () => {
    const own = exceptions.filter(({ page: name }) => name === "blog");
    expect(compareTexts(blog.texts, page("/blog/"), own)).toEqual([]);
  });

  it("are all in the article, in the same order", () => {
    expect(compareTexts(article.texts, articleOf(EN), [], { ordered: true })).toEqual([]);
  });

  it.each([
    ["/blog/", blog],
    [EN, article],
  ])("give %s its title, description and h1", (path, recorded) => {
    const root = page(path);
    expect(root.querySelector("title")?.text).toBe(recorded.title);
    expect(description(path)).toBe(recorded.meta.description);
    expect(normalize(root.querySelector("h1")?.text ?? "")).toBe(recorded.heading);
  });
});

describe("migrated article", () => {
  const headings = articleOf(EN).querySelectorAll("h1, h2, h3, h4, h5, h6");

  it("has each section title as a heading, without marks and without skipping a level", () => {
    const levels = headings.map((heading) => Number(heading.rawTagName.slice(1)));
    expect(levels).toEqual([1, 2, 2, 2, 3, 3, 3, 3, 2, 2]);
    expect(headings.slice(1).map((heading) => heading.text)).toEqual([
      "1 - Cloudflare: First Steps",
      "2 - Google Domains: DNS Setup",
      "3 - Cloudflare: Improving your Website",
      "3.1 - Configuring a Naked Domain",
      "3.2 - Configuring Email Forwarding",
      "3.3 - Forcing SSL",
      "3.4 - Other Improvements: Caching, Minification, IPv6 Compatibility…",
      "4 - Github Pages: Creating the CNAME File",
      "CONCLUSION",
    ]);
  });

  it("has each image of the previous one, with its text and size", () => {
    const images = articleOf(EN).querySelectorAll("img");
    expect(
      images.map((image) => ({ src: image.getAttribute("src"), alt: image.getAttribute("alt") })),
    ).toEqual(article.images);
    for (const image of images) {
      expect(Number(image.getAttribute("width"))).toBeGreaterThan(0);
      expect(Number(image.getAttribute("height"))).toBeGreaterThan(0);
    }
  });

  it("has the links of the previous one", () => {
    expect(attributes(articleOf(EN), "a", "href")).toEqual(article.links);
  });

  it("has the publication date of the previous one", () => {
    expect(attributes(articleOf(EN), "time", "datetime")).toEqual(["2016-01-21T18:13:05.000Z"]);
  });
});

/** The headings, paragraphs, lists, images and code blocks of an article, in order. */
function structure(element: HTMLElement): string[] {
  return element
    .querySelectorAll("*")
    .map((child) => child.rawTagName)
    .filter((tag) => /^(h[1-6]|p|ol|ul|li|img|pre)$/.test(tag));
}

describe("translated article", () => {
  const english = articleOf(EN);
  const spanish = articleOf(ES);

  it("has the same structure, links, images and date", () => {
    expect(structure(spanish)).toEqual(structure(english));
    expect(structure(english).length).toBeGreaterThan(40);
    for (const [selector, name] of [
      ["a", "href"],
      ["img", "src"],
      ["time", "datetime"],
    ] as const) {
      expect(attributes(spanish, selector, name)).toEqual(attributes(english, selector, name));
    }
  });

  it("has its own title, description, h1 and image texts", () => {
    expect(page(ES).querySelector("title")?.text).not.toBe(page(EN).querySelector("title")?.text);
    expect(description(ES)).not.toBe(description(EN));
    expect(spanish.querySelector("h1")?.text).not.toBe(english.querySelector("h1")?.text);
    const englishAlts = attributes(english, "img", "alt");
    attributes(spanish, "img", "alt").forEach((alt, index) => {
      expect(alt).not.toBe(englishAlts[index]);
    });
  });
});

describe.each(LANGUAGES)("feed in $locale", (language) => {
  const source = read(`${language.blog.slice(1)}feed.xml`);
  const { channel, items } = readFeed(source);
  const [item] = items;

  it("declares its language, itself and the blog page", () => {
    expect(channel).toMatchObject({
      language: language.locale,
      link: `${origin}${language.blog}`,
      self: `${origin}${language.blog}feed.xml`,
    });
  });

  it("holds the whole article", () => {
    expect(items).toHaveLength(1);
    expect(item?.link).toBe(`${origin}${language.article}`);
    // Without the title and the date, which the feed gives apart.
    expect(textBlocks(parsePage(item?.content ?? ""))).toEqual(
      textBlocks(articleOf(language.article)).slice(2),
    );
  });

  it("has the tags of the article as its categories", () => {
    expect(item?.categories).toEqual(namesOf(language.locale));
  });

  it("has only absolute links and images, which the site serves", () => {
    const content = parsePage(item?.content ?? "");
    const references = [
      ...attributes(content, "a", "href"),
      ...attributes(content, "img", "src"),
    ].map((reference) => reference ?? "");
    expect(references.length).toBeGreaterThan(4);
    for (const reference of references) {
      expect(reference).toMatch(/^https?:\/\//);
      const url = new URL(reference);
      if (url.origin === origin) expect(isServed(url.pathname)).toBe(true);
    }
  });
});

describe.each(LANGUAGES)("images of the article in $locale", (language) => {
  const text = articleOf(language.article).querySelectorAll(".prose img");
  const originals = text.map((image) => image.getAttribute("src") ?? "");
  const cover = new URL(
    attributes(page(language.article), 'meta[property="og:image"]', "content")[0] ?? "",
  ).pathname;

  it("have copies that the site serves, lighter and as wide as the original", async () => {
    const width = (await sharp(DIST + cover).metadata()).width;
    const images = [
      { original: cover, copies: coverCopies({ src: cover, width }).map(({ src }) => src) },
      ...text.map((image) => ({
        original: image.getAttribute("src") ?? "",
        copies: [image.getAttribute("srcset") ?? ""],
      })),
    ].filter(({ original }) => /\.(png|jpe?g)$/.test(original));
    expect(images.length).toBeGreaterThan(1);
    for (const { original, copies } of images) {
      const sizes = await Promise.all(
        copies.map(async (copy) => {
          expect(isServed(copy), `${original} has no copy: run scripts/article-images.ts`).toBe(
            true,
          );
          expect(statSync(DIST + copy).size, copy).toBeLessThan(statSync(DIST + original).size);
          const { format, width: own } = await sharp(DIST + copy).metadata();
          expect(format).toBe("webp");
          return own;
        }),
      );
      expect(Math.max(...sizes), original).toBe((await sharp(DIST + original).metadata()).width);
    }
  });

  it("are the original files in the feed and in the structured data", () => {
    const [item] = readFeed(read(`${language.blog.slice(1)}feed.xml`)).items;
    const feedImages = parsePage(item?.content ?? "");
    expect(attributes(feedImages, "img", "src")).toEqual(originals.map((src) => origin + src));
    expect(feedImages.querySelectorAll("[srcset]")).toEqual([]);
    const data = page(language.article).querySelector('script[type="application/ld+json"]');
    expect(data?.rawText).toContain(`"image":"${origin}${cover}"`);
  });
});

it("gives subscribers of the previous feed no duplicates", () => {
  const { channel, items } = readFeed(read("blog/feed.xml"));
  expect({ title: channel.title, link: channel.link }).toEqual(feed.channel);
  const kept = items.map(({ content: _content, categories, ...item }) => ({
    ...item,
    category: categories[0],
  }));
  expect(kept).toEqual(feed.items);
});

it.each(["<a><b></a></b>", "<a>&nbsp;</a>", "<a>Tom & Jerry</a>", "<a><br></a>"])(
  "rejects %s as not well formed",
  (source) => {
    expect(() => parseXml(source)).toThrow(/./);
  },
);
