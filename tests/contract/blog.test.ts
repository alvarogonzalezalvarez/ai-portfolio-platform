import { globSync, readFileSync, statSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import tags from "../../content/tags.json" with { type: "json" };
import { filterStyles } from "../../src/domain/filter.ts";
import { coverCopies, srcsetOf } from "../../src/domain/images.ts";
import { ARTICLE_IDS, LOCALES, PAGES, type Locale } from "../../src/domain/routes.ts";
import { isRecord } from "../../scripts/is-record.ts";
import { DIST, document, htmlFiles, isServed, read } from "./dist.ts";
import { article, blog, feed } from "./previous.ts";
import exceptions from "./text-exceptions.json" with { type: "json" };
import { compareTexts, normalize, parsePage, textBlocks } from "./texts.ts";
import { parseXml, readFeed } from "./xml.ts";

const origin = "https://alvarogonzalezalvarez.com";
/** The article of 2016, which is compared with the previous site. */
const EN = "/blog/github-pages-cloudflare-and-google-domains-epic-win/";
const ES = "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/";

const LANGUAGES = [
  { locale: "en", home: "/", blog: "/blog/", migrated: EN, date: "Jan 21, 2016", all: "All" },
  {
    locale: "es",
    home: "/es/",
    blog: "/es/blog/",
    migrated: ES,
    date: "21 de enero de 2016",
    all: "Todos",
  },
] as const;

/** The YAML block of an article. */
function yamlOf(file: string): Record<string, unknown> {
  const data: unknown = parseYaml(readFileSync(file, "utf8").split("---\n")[1] ?? "");
  if (!isRecord(data)) throw new Error(`${file} has no YAML block`);
  return data;
}

function tagsOf(file: string): string[] {
  const { tags: own } = yamlOf(file);
  if (!Array.isArray(own)) throw new Error(`${file} has no tags`);
  return own.map(String);
}

const isTag = (tag: string): tag is keyof typeof tags => tag in tags;

/** The articles in a language, newest first, with what their YAML blocks say. */
function articlesIn(locale: Locale) {
  return ARTICLE_IDS.map((id) => {
    const file = `content/articles/${id}/${locale}.md`;
    return {
      id,
      path: PAGES[id][locale],
      published: new Date(String(yamlOf(file)["published"])),
      tagNames: tagsOf(file).map((tag) => (isTag(tag) ? tags[tag][locale] : `unknown: ${tag}`)),
    };
  }).toSorted((a, b) => b.published.getTime() - a.published.getTime());
}

const fileOf = (path: string) => `${path.slice(1)}index.html`;
/** `pre` must be parsed, to compare the code block too. */
const page = (path: string) => parsePage(read(fileOf(path)));
const articleOf = (path: string): HTMLElement => {
  const element = page(path).querySelector("main article");
  if (!element) throw new Error(`${path} has no article`);
  return element;
};
/** An article without the cover, introduction and tags of its header, which the previous one lacked. */
const textOf = (path: string): HTMLElement => {
  const element = articleOf(path);
  for (const added of element.querySelectorAll(".masthead :is(.cover, .lead, .tags)"))
    added.remove();
  return element;
};
const attributes = (root: HTMLElement, selector: string, name: string) =>
  root.querySelectorAll(selector).map((element) => element.getAttribute(name));
const description = (path: string) =>
  attributes(page(path), 'meta[name="description"]', "content")[0];

/** The tags that the author approved for the 2016 article, in order. */
const TAGS = ["web-technologies", "cloudflare", "cdn", "github-pages"] as const;
const namesOf = (locale: "en" | "es") => TAGS.map((tag) => tags[tag][locale]);

describe.each(LANGUAGES)("tags of the articles in $locale", ({ locale, migrated }) => {
  it.each(articlesIn(locale))("are declared to link previews by $path, in order", (own) => {
    expect(attributes(page(own.path), 'meta[property="article:tag"]', "content")).toEqual(
      own.tagNames,
    );
  });

  it("are the approved ones in the 2016 article", () => {
    expect(articlesIn(locale).find(({ path }) => path === migrated)?.tagNames).toEqual(
      namesOf(locale),
    );
  });
});

it("knows every folder of articles", () => {
  const folders = globSync("*", { cwd: "content/articles" });
  expect(folders.toSorted()).toEqual([...ARTICLE_IDS].toSorted());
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
  const entries = list.querySelectorAll("main article");
  const articles = articlesIn(language.locale).map((own, index) => ({ ...own, index }));

  it("has one entry for each article", () => {
    expect(entries.map((entry) => entry.querySelector("h3 a")?.getAttribute("href"))).toEqual(
      articles.map(({ path }) => path),
    );
  });

  it("shows the date of the 2016 article in its language", () => {
    const entry = entries.find((one) => one.querySelector(`a[href="${language.migrated}"]`));
    expect(entry?.querySelector("time")?.text).toBe(language.date);
    expect(entry?.querySelector("img")?.getAttribute("src")).toBe(blog.images[0]?.src);
  });

  describe.each(articles)("entry of $path", ({ path, index, published, tagNames }) => {
    const entry = entries[index];
    const own = page(path);

    it("has the title, date, summary, image and tags of the article", () => {
      expect(entry?.querySelector("h3")?.text.trim()).toBe(own.querySelector("h1")?.text);
      const [date, ...otherDates] = own.querySelectorAll("main article time");
      expect(otherDates).toEqual([]);
      expect(entry?.querySelector("time")?.text).toBe(date?.text);
      for (const time of [entry?.querySelector("time"), date]) {
        expect(time?.getAttribute("datetime")).toBe(published.toISOString());
      }
      expect(entry?.querySelectorAll("p").map((p) => p.text)).toContain(description(path));
      const image = entry?.querySelector("img")?.getAttribute("src") ?? "";
      expect(attributes(own, 'meta[property="og:image"]', "content")).toEqual([origin + image]);
      expect(entry?.querySelectorAll(".tags li").map((tag) => tag.text)).toEqual(tagNames);
    });

    it("offers small copies of the cover", async () => {
      const image = entry?.querySelector("img");
      const src = image?.getAttribute("src") ?? "";
      const { width } = await sharp(DIST + src).metadata();
      expect(image?.getAttribute("srcset")).toBe(srcsetOf(coverCopies({ src, width })));
    });

    it("has the cover that the article shows in its header, instead of the portrait", () => {
      const [cover, ...others] = own.querySelectorAll(".masthead img");
      expect(others).toEqual([]);
      for (const name of ["src", "srcset", "width", "height"]) {
        expect(cover?.getAttribute(name), name).toBe(
          entry?.querySelector("img")?.getAttribute(name),
        );
      }
    });

    it("has the summary that the article shows as its introduction", () => {
      const shown = own.querySelectorAll("main article .lead");
      expect(shown.map((introduction) => introduction.text)).toEqual([description(path)]);
      expect(entry?.querySelector(".summary")?.text).toBe(description(path));
      const header = own.querySelector("main article .masthead")?.querySelectorAll("h1, p") ?? [];
      expect(header.map((element) => element.rawTagName)).toEqual(["h1", "p", "p"]);
      expect(header[1]?.text).toBe(description(path));
    });

    it("has the tags that the article shows in its header", () => {
      const shown = own.querySelectorAll(".masthead .tags li");
      expect(shown.map((tag) => tag.text)).toEqual(tagNames);
    });
  });

  it("lists the articles from the newest to the oldest", () => {
    const dates = attributes(list, "main article time", "datetime");
    expect(dates).toEqual(dates.toSorted((a = "", b = "") => b.localeCompare(a)));
  });

  it("has a filter with every tag of the site, and all the articles chosen", () => {
    const options = list.querySelectorAll("main fieldset label");
    expect(options.map((option) => option.text.trim())).toEqual([
      language.all,
      ...Object.values(tags).map((names) => names[language.locale]),
    ]);
    expect(options.map((option) => option.querySelector("input")?.getAttribute("value"))).toEqual([
      "",
      ...Object.keys(tags),
    ]);
    expect(attributes(list, "main input[checked]", "value")).toEqual([""]);
  });

  it("hides the articles without a tag with a rule for each one", () => {
    expect(list.querySelectorAll("style").map((style) => style.text)).toContain(
      filterStyles(Object.keys(tags)),
    );
  });

  it.each([language.blog, ...articles.map(({ path }) => path)])(
    "leads from %s back to the home page, and offers its feed and no other",
    (path) => {
      expect(attributes(page(path), "a", "href")).toContain(language.home);
      expect(attributes(page(path), 'link[type="application/rss+xml"]', "href")).toEqual([
        `${origin}${language.blog}feed.xml`,
      ]);
    },
  );

  it.each(articles)("leads from $path back to the blog page", ({ path }) => {
    expect(attributes(page(path), "a", "href")).toContain(language.blog);
  });
});

it("declares no feed on any other page", () => {
  const blogFiles = LANGUAGES.flatMap(({ locale, blog: list }) => [
    fileOf(list),
    ...articlesIn(locale).map(({ path }) => fileOf(path)),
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
    expect(compareTexts(article.texts, textOf(EN), [], { ordered: true })).toEqual([]);
  });

  it("give the article its title, description and h1", () => {
    const root = page(EN);
    expect(root.querySelector("title")?.text).toBe(article.title);
    expect(description(EN)).toBe(article.meta.description);
    expect(normalize(root.querySelector("h1")?.text ?? "")).toBe(article.heading);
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
    const images = textOf(EN).querySelectorAll("img");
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

/**
 * The headings, paragraphs, lists, tables, images and code blocks of an article, in order. Each
 * row of a table counts its cells, so that both versions have the same rows and columns.
 */
function structure(element: HTMLElement): string[] {
  return element
    .querySelectorAll("*")
    .filter(({ rawTagName }) => /^(h[1-6]|p|ol|ul|li|table|tr|img|pre)$/.test(rawTagName))
    .map((child) =>
      child.rawTagName === "tr"
        ? `tr with ${child.querySelectorAll("th, td").length} cells`
        : child.rawTagName,
    );
}

/** The page of the site that an address leads to, in any language. */
function internalPage(href: string) {
  const { origin: host, pathname } = new URL(href, origin);
  if (host !== origin) return undefined;
  for (const [id, paths] of Object.entries(PAGES)) {
    const locale = LOCALES.find((one) => paths[one] === pathname);
    if (locale) return { id, locale };
  }
  return undefined;
}

/** The links of an article, where a page of the site is the same one in both languages. */
const targetsOf = (element: HTMLElement) =>
  attributes(element, "a", "href").map((href = "") => {
    if (href.startsWith("#")) return "a section of the article";
    const target = internalPage(href);
    return target ? `the page ${target.id}` : href;
  });

const isDiagram = (src: string) => src.endsWith(".svg");

/** The texts of a drawing of the site. */
const drawnTexts = (src: string) =>
  parsePage(read(src.slice(1)))
    .querySelectorAll("text")
    .map(({ text }) => text.trim());

/** The texts of an article that a translation must not leave as they were. */
const ownTexts = (element: HTMLElement) => [
  ...element.querySelectorAll("h1, caption, figcaption").map(({ text }) => text.trim()),
  ...attributes(element, "img", "alt"),
];

describe.each(ARTICLE_IDS)("both versions of the article %s", (id) => {
  const paths = PAGES[id];
  const english = textOf(paths.en);
  const spanish = textOf(paths.es);

  it("have the same structure, links, date and cover", () => {
    expect(structure(english)).not.toEqual([]);
    expect(structure(spanish)).toEqual(structure(english));
    expect(targetsOf(spanish)).toEqual(targetsOf(english));
    expect(attributes(spanish, "time", "datetime")).toEqual(
      attributes(english, "time", "datetime"),
    );
    // The header of each version shows this same file, as the tests of the list check.
    const [cover, otherCover] = [paths.en, paths.es].map((path) =>
      attributes(page(path), 'meta[property="og:image"]', "content"),
    );
    expect(cover).toHaveLength(1);
    expect(otherCover).toEqual(cover);
  });

  it("have the same images, and diagrams with texts in their language", () => {
    const [en, es] = [english, spanish].map((element) =>
      attributes(element, "img", "src").map((src = "") => src),
    );
    expect(es?.filter((src) => !isDiagram(src))).toEqual(en?.filter((src) => !isDiagram(src)));
    en?.forEach((src, index) => {
      if (!isDiagram(src)) return;
      const other = es?.[index] ?? "";
      const [own, translated] = [drawnTexts(src), drawnTexts(other)];
      expect(translated, other).toHaveLength(own.length);
      if (own.length > 0) expect(translated, `${other} is not translated`).not.toEqual(own);
    });
  });

  it.each(LOCALES)("lead to the pages of the site in their language: %s", (locale) => {
    const linked = attributes(textOf(paths[locale]), "a", "href").map((href = "") =>
      internalPage(href),
    );
    expect(linked.filter((target) => target && target.locale !== locale)).toEqual([]);
  });

  it("have their own title, description, h1, captions and image texts", () => {
    expect(page(paths.es).querySelector("title")?.text).not.toBe(
      page(paths.en).querySelector("title")?.text,
    );
    expect(description(paths.es)).not.toBe(description(paths.en));
    const [englishTexts, spanishTexts] = [ownTexts(english), ownTexts(spanish)];
    expect(spanishTexts).toHaveLength(englishTexts.length);
    spanishTexts.forEach((text, index) => {
      expect(text).not.toBe(englishTexts[index]);
    });
  });
});

const GITHUB = "https://github.com/alvarogonzalezalvarez";

describe.each([
  ["/blog/", "/blog/governing-ai-agents-with-spec-driven-development/"],
  ["/es/blog/", "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/"],
])("article on how the site was built, listed in %s", (list, path) => {
  const text = articleOf(path);

  it("is listed before the 2016 article", () => {
    const listed = attributes(page(list), "main article h3 a", "href");
    const migrated = listed.findIndex((href) => href === EN || href === ES);
    expect(listed).toContain(path);
    expect(listed.indexOf(path)).toBeLessThan(migrated);
  });

  it("has tables, diagrams and code with its language", () => {
    const diagrams = attributes(text, "figure img", "src").filter((src = "") => isDiagram(src));
    const languages = attributes(text, "pre", "data-language");
    expect(text.querySelectorAll("table").length).toBeGreaterThanOrEqual(3);
    expect(diagrams.length).toBeGreaterThanOrEqual(2);
    expect(languages.length).toBeGreaterThanOrEqual(4);
    expect(languages.filter((language) => !language || language === "plaintext")).toEqual([]);
  });
});

it.each([
  [PAGES.blog.en, PAGES["cache-lab"].en, PAGES.repository.en],
  [PAGES.blog.es, PAGES["cache-lab"].es, PAGES.repository.es],
])("lists in %s the article %s before %s", (list, path, older) => {
  const listed = attributes(page(list), "main article h3 a", "href");
  expect(listed).toContain(path);
  expect(listed).toContain(older);
  expect(listed.indexOf(path)).toBeLessThan(listed.indexOf(older));
});

describe.each(
  LOCALES.flatMap((locale) => [
    { path: PAGES["cache-lab"][locale], repository: `${GITHUB}/governed-cache-invalidation` },
    { path: PAGES.repository[locale], repository: `${GITHUB}/ai-portfolio-platform` },
  ]),
)("article $path", ({ path, repository }) => {
  const text = articleOf(path);

  it("has a title and a description that fit in a search result", () => {
    const title = page(path).querySelector("title")?.text ?? "";
    expect(title).not.toBe("");
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description(path)).toBeTruthy();
    expect(description(path)?.length).toBeLessThanOrEqual(160);
  });

  it("links to the files of the repository at a commit, and not at a branch", () => {
    const links = attributes(text, "a", "href").map((href = "") => href);
    // Everything below the repository, except its own page, those of its commits and a history
    // that ends at a full commit.
    const files = links.filter(
      (href) =>
        href.startsWith(`${repository}/`) &&
        !href.startsWith(`${repository}/commit/`) &&
        !/^\/commits\/[0-9a-f]{40}$/.test(href.slice(repository.length)),
    );
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(file.slice(repository.length)).toMatch(/^\/(blob|tree)\/[0-9a-f]{40}\/./);
    }
  });
});

it("keeps the length of the 2016 article in both languages", () => {
  for (const path of [EN, ES]) expect(structure(textOf(path)).length).toBeGreaterThan(40);
});

const referencesOf = (element: HTMLElement) => [
  ...attributes(element, "a", "href"),
  ...attributes(element, "img", "src"),
];

describe.each(LANGUAGES)("feed in $locale", (language) => {
  const source = read(`${language.blog.slice(1)}feed.xml`);
  const list = page(language.blog);
  const { channel, items } = readFeed(source);
  const articles = articlesIn(language.locale).map((own, index) => ({ ...own, index }));

  it("declares its language, itself and the blog page", () => {
    expect(channel).toMatchObject({
      language: language.locale,
      link: `${origin}${language.blog}`,
      title: list.querySelector("title")?.text,
      description: description(language.blog),
      self: `${origin}${language.blog}feed.xml`,
    });
  });

  it("has one item for each article, in the order of the list", () => {
    expect(items.map(({ link }) => link)).toEqual(articles.map(({ path }) => origin + path));
    expect(items.map(({ link }) => link)).toEqual(
      attributes(list, "main article h3 a", "href").map((href) => origin + href),
    );
  });

  describe.each(articles)("item of $path", ({ path, index, tagNames }) => {
    const item = items[index];
    const content = parsePage(item?.content ?? "");

    it("holds the whole article", () => {
      // Without the title and the date, which the feed gives apart.
      expect(textBlocks(content)).toEqual(textBlocks(textOf(path)).slice(2));
    });

    it("has the tags of the article as its categories", () => {
      expect(item?.categories).toEqual(tagNames);
    });

    it("has the links and images of the article, absolute and served by the site", () => {
      const references = referencesOf(content).map((reference) => reference ?? "");
      expect(references.length).toBeGreaterThan(4);
      expect(references).toHaveLength(referencesOf(textOf(path)).length);
      for (const reference of references) {
        expect(reference).toMatch(/^https?:\/\//);
        const url = new URL(reference);
        if (url.origin === origin) expect(isServed(url.pathname), reference).toBe(true);
      }
    });
  });
});

const versions = LANGUAGES.flatMap((language) =>
  articlesIn(language.locale).map(({ path }) => ({ path, blog: language.blog })),
);

describe.each(versions)("images of $path", ({ path, blog: list }) => {
  const text = articleOf(path).querySelectorAll(".prose img");
  const originals = text.map((image) => image.getAttribute("src") ?? "");
  const cover = new URL(attributes(page(path), 'meta[property="og:image"]', "content")[0] ?? "")
    .pathname;

  it("have copies that the site serves, lighter and as wide as the original", async () => {
    const width = (await sharp(DIST + cover).metadata()).width;
    const images = [
      { original: cover, copies: coverCopies({ src: cover, width }).map(({ src }) => src) },
      ...text.map((image) => ({
        original: image.getAttribute("src") ?? "",
        copies: [image.getAttribute("srcset") ?? ""],
      })),
    ].filter(({ original }) => /\.(png|jpe?g)$/.test(original));
    // The cover always, and every image of the text that is not a drawing.
    expect(images).toHaveLength(1 + originals.filter((src) => !isDiagram(src)).length);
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
    const { items } = readFeed(read(`${list.slice(1)}feed.xml`));
    const item = items.find(({ link }) => link === origin + path);
    const feedImages = parsePage(item?.content ?? "");
    expect(attributes(feedImages, "img", "src")).toEqual(originals.map((src) => origin + src));
    expect(feedImages.querySelectorAll("[srcset]")).toEqual([]);
    const data = page(path).querySelector('script[type="application/ld+json"]');
    expect(data?.rawText).toContain(`"image":"${origin}${cover}"`);
  });
});

it("gives subscribers of the previous feed no duplicates", () => {
  const { channel, items } = readFeed(read("blog/feed.xml"));
  expect(channel.link).toBe(feed.channel.link);
  const kept = items
    .filter(({ link }) => link === origin + EN)
    .map(({ content: _content, categories, ...item }) => ({ ...item, category: categories[0] }));
  expect(kept).toEqual(feed.items);
});

it.each(["<a><b></a></b>", "<a>&nbsp;</a>", "<a>Tom & Jerry</a>", "<a><br></a>"])(
  "rejects %s as not well formed",
  (source) => {
    expect(() => parseXml(source)).toThrow(/./);
  },
);
