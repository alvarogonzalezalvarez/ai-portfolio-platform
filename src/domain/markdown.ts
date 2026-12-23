import { parse } from "node-html-parser";
import TurndownService from "turndown";
import { absolutizeUrls } from "./feed.ts";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "*",
  br: "\\",
});

turndown.remove(["script", "style", "noscript", "template"]);

// Turndown escapes Markdown, but not what a Markdown reader takes as HTML, nor a "!" that
// would turn the link after it into an image.
const escapeMarkdown = turndown.escape.bind(turndown);
turndown.escape = (text) => escapeMarkdown(text).replace(/<|&(?=#?\w+;)|!$/g, "\\$&");

// A link around a heading, as on a project card, would put the heading inside the brackets,
// which is not a link in Markdown. The link goes inside the heading instead.
turndown.addRule("linkAroundHeading", {
  filter: (node) => node.nodeName === "A" && node.querySelector("h1,h2,h3,h4,h5,h6") !== null,
  replacement: (content, node) => {
    const href = ("getAttribute" in node ? (node.getAttribute("href") ?? "") : "").replace(
      /[<>()]/g,
      "\\$&",
    );
    const linked = content.trim().replace(/^(#{1,6}) (.+)$/m, `$1 [$2](${href})`);
    return `\n\n${linked}\n\n`;
  },
});

/** A JSON string is also a YAML string, with every character that needs it escaped. */
const yamlLine = ([key, value]: [string, string]) => `${key}: ${JSON.stringify(value)}`;

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`The page has no ${name}`);
  return value;
}

/**
 * The Markdown version of a built page: its `<main>`, after a YAML block with the metadata
 * that the page declares. A page that lacks any of it is an error.
 */
export function pageMarkdown(html: string): string {
  const root = parse(html);
  const attribute = (selector: string, name: string) =>
    required(selector, root.querySelector(selector)?.getAttribute(name));
  const metadata = {
    title: required("title", root.querySelector("title")?.text),
    description: attribute('meta[name="description"]', "content"),
    url: attribute('link[rel="canonical"]', "href"),
    language: attribute("html", "lang"),
  };
  const main = required("main element", root.querySelector("main")?.innerHTML);
  return [
    "---",
    ...Object.entries(metadata).map(yamlLine),
    "---",
    "",
    turndown.turndown(absolutizeUrls(main)),
    "",
  ].join("\n");
}
