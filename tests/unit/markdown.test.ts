import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { pageMarkdown } from "../../src/domain/markdown.ts";

const page = (main: string, title = "Title") => `<!doctype html>
<html lang="en"><head><title>${title}</title>
<meta name="description" content="A description">
<link rel="canonical" href="https://alvarogonzalezalvarez.com/"></head>
<body><header>Header</header><main>${main}</main><footer>Footer</footer></body></html>`;

const body = (main: string) => pageMarkdown(page(main)).split("\n---\n\n")[1]?.trimEnd();

it("converts only the main content", () => {
  expect(body("<p>Text</p>")).toBe("Text");
});

it("moves the link of a project card inside its heading", () => {
  const card = `<a href="https://example.com/"><img src="/images/a.png" alt="Shop"><h3>Shop</h3></a>`;
  expect(body(card)).toBe(
    "![Shop](https://alvarogonzalezalvarez.com/images/a.png)\n\n### [Shop](https://example.com/)",
  );
});

it("keeps a card address with a dollar sign or a space as it is", () => {
  expect(body('<a href="https://example.com/?a=$1&b=$&"><h3>H</h3></a>')).toBe(
    "### [H](https://example.com/?a=$1&b=$&)",
  );
  expect(body('<a href="https://example.com/a b"><h3>H</h3></a>')).toBe(
    "### [H](<https://example.com/a b>)",
  );
});

it("keeps nested emphasis", () => {
  expect(body("<p><strong><em>username</em>.github.io</strong></p>")).toBe(
    "***username*.github.io**",
  );
});

it("converts a list", () => {
  expect(body("<ol><li>One</li><li>Two</li></ol>")).toBe("1.  One\n2.  Two");
});

it("fences a code block and does not escape it", () => {
  expect(body("<pre><code>a_b &lt;c&gt; *d*\n</code></pre>")).toBe("```\na_b <c> *d*\n```");
});

it("makes site paths absolute in links and images", () => {
  expect(body('<p><a href="/blog/">Blog</a></p><img src="/a.png" alt="An image">')).toBe(
    "[Blog](https://alvarogonzalezalvarez.com/blog/)\n\n" +
      "![An image](https://alvarogonzalezalvarez.com/a.png)",
  );
});

describe("text that looks like markup", () => {
  it("escapes Markdown characters", () => {
    expect(body("<p>*a* _b_ [c] `d`</p>")).toBe("\\*a\\* \\_b\\_ \\[c\\] \\`d\\`");
  });

  it("escapes what would be read as HTML or an entity", () => {
    expect(body("<p>&lt;div&gt; &amp;copy; R&amp;D</p>")).toBe("\\<div> \\&copy; R&D");
  });

  it('leaves any other "!" alone', () => {
    expect(body("<p>Enjoy!</p>")).toBe("Enjoy!");
  });

  it('keeps a "!" before a link from making an image', () => {
    expect(body('<p>Look!<a href="/a/">here</a></p>')).toBe(
      "Look\\![here](https://alvarogonzalezalvarez.com/a/)",
    );
  });
});

it("starts with a YAML block that survives quotes and colons", () => {
  const block = pageMarkdown(page("<p>Text</p>", 'A "quoted": title')).split("---\n")[1] ?? "";
  expect(parse(block)).toEqual({
    title: 'A "quoted": title',
    description: "A description",
    url: "https://alvarogonzalezalvarez.com/",
    language: "en",
  });
});

it("rejects a page without its metadata", () => {
  expect(() => pageMarkdown("<main><p>Text</p></main>")).toThrow("The page has no title");
});

it("keeps apart two lists that follow each other", () => {
  const lists = "<ul><li>One</li></ul><ul><li>Two</li></ul><ul><li>Three</li></ul>";
  expect(body(lists)).toBe("-   One\n\n*   Two\n\n-   Three");
});
