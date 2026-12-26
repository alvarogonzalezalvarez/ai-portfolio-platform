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

// Turndown escapes Markdown, but not what a Markdown reader takes as HTML.
const escapeMarkdown = turndown.escape.bind(turndown);
turndown.escape = (text) => escapeMarkdown(text).replace(/<|&(?=#?\w+;)/g, "\\$&");

// A link around a heading, as on a project card, would put the heading inside the brackets,
// which is not a link in Markdown. The link goes inside the heading instead.
turndown.addRule("linkAroundHeading", {
  filter: (node) => node.nodeName === "A" && node.querySelector("h1,h2,h3,h4,h5,h6") !== null,
  replacement: (content, node) => {
    const address = "getAttribute" in node ? (node.getAttribute("href") ?? "") : "";
    // The same escaping that Turndown gives the address of any other link.
    const escaped = address.replace(/[<>()]/g, "\\$&");
    const href = escaped.includes(" ") ? `<${escaped}>` : escaped;
    // A function, so that a "$" in the address is not read as part of a pattern.
    const linked = content
      .trim()
      .replace(/^(#{1,6}) (.+)$/m, (_, marks, text) => `${marks} [${text}](${href})`);
    return `\n\n${linked}\n\n`;
  },
});

// Markdown joins two lists that follow each other into one. A change of bullet keeps them apart.
turndown.addRule("listAfterList", {
  filter: (node) => {
    if (node.nodeName !== "UL") return false;
    let before = 0;
    let previous = node.previousElementSibling;
    while (previous?.nodeName === "UL") {
      before += 1;
      previous = previous.previousElementSibling;
    }
    return before % 2 === 1;
  },
  // Only the items of this list: those of a list inside it are indented.
  replacement: (content) => `\n\n${content.trim().replace(/^-(?= )/gm, "*")}\n\n`,
});

// Tables. A cell is one line, and its "|" would start another one, even inside code.
turndown.addRule("tableCell", {
  filter: ["th", "td"],
  replacement: (content, node) => {
    const code =
      "getElementsByTagName" in node ? Array.from(node.getElementsByTagName("code")) : [];
    // The escaped "|" would follow that backslash, and end the cell.
    if (code.some(({ textContent }) => textContent?.includes("\\|"))) {
      throw new Error(`Markdown cannot have this code in a table: ${node.textContent}`);
    }
    const line = content.trim().replace(/\\?\n+/g, " ");
    return ` ${line.replaceAll("|", "\\|")} |`;
  },
});

turndown.addRule("tableRow", {
  filter: "tr",
  replacement: (content, node) => {
    const line = `|${content}`;
    if (node.parentNode?.nodeName !== "THEAD") return `\n${line}\n`;
    return `\n${line}\n|${" --- |".repeat(node.childNodes.length)}\n`;
  },
});

turndown.addRule("tableSection", {
  filter: ["thead", "tbody", "tfoot"],
  replacement: (content) => `\n${content.trim()}\n`,
});

// Markdown has no captions: it becomes the paragraph before the table.
turndown.addRule("tableCaption", {
  filter: "caption",
  replacement: (content) => `\n\n${content.trim()}\n\n`,
});

turndown.addRule("table", {
  filter: "table",
  replacement: (content, node) => {
    if (!("querySelector" in node) || !node.querySelector("thead tr")) {
      throw new Error("A table has no header, which Markdown needs");
    }
    return `\n\n${content.trim()}\n\n`;
  },
});

// A "!" right before a link would turn it into an image. Turndown escapes one text at a
// time and cannot see the link, so the "!" is marked in the HTML and escaped at the end.
const BANG_BEFORE_LINK = "\u{E000}";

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
    turndown
      .turndown(absolutizeUrls(main).replace(/!(?=<a\s)/g, BANG_BEFORE_LINK))
      .replaceAll(BANG_BEFORE_LINK, "\\!"),
    "",
  ].join("\n");
}
