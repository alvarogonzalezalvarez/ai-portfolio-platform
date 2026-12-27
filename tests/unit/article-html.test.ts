import { describe, expect, it } from "vitest";
import { completeArticle } from "../../src/domain/article-html.ts";
import { coverCopies, srcsetOf } from "../../src/domain/images.ts";

const labels = { table: "Table", code: "Code", diagram: "Diagram" };
const complete = (html: string) => completeArticle(html, labels);

const area = (name: string, content: string) =>
  `<div class="scroll" role="group" tabindex="0" aria-label="${name}">${content}</div>`;

describe("images", () => {
  it.each(["png", "jpg", "jpeg"])("offers the WebP copy of a %s and keeps the original", (type) => {
    expect(complete(`<img src="/a/b.c.${type}" alt="A" width="573" height="10">`)).toBe(
      `<img src="/a/b.c.${type}" alt="A" width="573" height="10" srcset="/a/b.c-573.webp">`,
    );
  });

  it.each([
    '<img src="/a.webp" alt="A" width="10" height="10">',
    '<img src="https://example.com/a.png" alt="A">',
  ])("leaves %s as it is", (image) => {
    expect(complete(image)).toBe(image);
  });

  it("rejects an image without its width, whose copy cannot be named", () => {
    expect(() => complete('<p><img src="/a.png" alt="A"></p>')).toThrow("/a.png has no width");
  });

  it("offers a cover also in a narrow size, unless it is already narrow", () => {
    expect(srcsetOf(coverCopies({ src: "/a.png", width: 720 }))).toBe(
      "/a-360.webp 360w, /a-720.webp 720w",
    );
    expect(coverCopies({ src: "/a.png", width: 300 })).toEqual([
      { src: "/a-300.webp", width: 300 },
    ]);
  });
});

describe("areas that scroll", () => {
  it("wraps a table and names it with its caption", () => {
    const table =
      "<table><caption>R&amp;D <em>costs</em></caption><tbody><tr><td>1</td></tr></tbody></table>";
    expect(complete(table)).toBe(area("Table: R&amp;D costs", table));
  });

  it("wraps each table once", () => {
    const table = "<table><caption>T</caption><tbody><tr><td>1</td></tr></tbody></table>";
    expect(complete(table + table)).toBe(area("Table: T", table) + area("Table: T", table));
  });

  it("makes a block of code reachable, without changing the code", () => {
    const code = '<code class="language-ts"><span class="token">a</span> &lt; b\n\n  c</code>';
    expect(complete(`<pre class="language-ts">${code}</pre>`)).toBe(
      `<pre class="language-ts" role="group" tabindex="0" aria-label="Code">${code}</pre>`,
    );
  });

  it("wraps the picture of a diagram, but not its caption", () => {
    const image = '<img src="/a.svg" alt="A to B" width="600" height="300">';
    const caption = "<figcaption>From A to B</figcaption>";
    expect(complete(`<figure>${image}${caption}</figure>`)).toBe(
      `<figure>${area("Diagram: From A to B", image)}${caption}</figure>`,
    );
  });

  it.each([
    ["<table><tbody><tr><td>1</td></tr></tbody></table>", "no caption"],
    ['<img src="/a.svg" alt="A" width="6">', "no caption"],
    ['<figure><img src="/a.svg" alt="A" width="6"></figure>', "no caption"],
    [
      '<figure><img src="/a.svg" alt="" width="6"><figcaption>C</figcaption></figure>',
      "no alternative text",
    ],
  ])("rejects %s", (html, message) => {
    expect(() => complete(html)).toThrow(message);
  });
});

describe("links", () => {
  const newTab = 'target="_blank" aria-describedby="new-tab-notice"';

  it("opens a link to another website in a new tab, with its address as it was", () => {
    expect(complete('<p><a href="https://example.com/?a=1&amp;b=2" title="T">x</a></p>')).toBe(
      `<p><a href="https://example.com/?a=1&amp;b=2" title="T" ${newTab}>x</a></p>`,
    );
  });

  it.each(["/blog/", "#a", "mailto:someone@example.com"])(
    "leaves a link to %s as it is",
    (href) => {
      const link = `<a href="${href}">x</a>`;
      expect(complete(link)).toBe(link);
    },
  );
});

it("leaves everything else as it was", () => {
  const html =
    '<h2 id="a">A &amp; B</h2>\n<p>It’s <code>a &lt; b</code><br>\n<a href="/x?a=1&amp;b=2">x</a></p>\n<!-- c -->\n<ul>\n<li>1</li>\n</ul>';
  expect(complete(html)).toBe(html);
});
