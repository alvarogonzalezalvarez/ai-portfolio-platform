import { NodeType, parse, type HTMLElement, type Node } from "node-html-parser";

// Compares the texts of the previous site, recorded in `previous/`, with a built page.

/** A text of the previous site that a page no longer has. */
export interface TextException {
  /** Recorded file, without `.json`. */
  page: string;
  text: string;
  reason: string;
  /** What the new page says instead. */
  replacement?: string;
}

/** `pre` is parsed like any element, so that its text is compared too. */
export function parsePage(html: string): HTMLElement {
  return parse(html, { blockTextElements: { script: true, noscript: true, style: true } });
}

const HIDDEN = new Set(["script", "style", "noscript", "template"]);
const BLOCKS = new Set(
  (
    "address article aside blockquote body br button dd div dl dt fieldset figcaption figure " +
    "footer form h1 h2 h3 h4 h5 h6 header hr html label li main nav ol p pre section table " +
    "td textarea th tr ul"
  ).split(" "),
);

/**
 * White space, typographic quotes and two marks typed by hand on the previous site do not
 * change a text: the `#` around its broken headings and the `-` used as a list bullet.
 */
export function normalize(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .trim()
    .replace(/^#+|#+$/g, "")
    .replace(/^- /, "")
    .trim();
}

function isElement(node: Node): node is HTMLElement {
  return node.nodeType === NodeType.ELEMENT_NODE;
}

/** The texts of an element, in order, split where a block starts or ends. */
export function textBlocks(root: HTMLElement): string[] {
  const blocks: string[] = [];
  let current = "";
  const flush = () => {
    const text = normalize(current);
    if (text !== "") blocks.push(text);
    current = "";
  };
  const visit = (node: Node) => {
    if (node.nodeType === NodeType.TEXT_NODE) current += node.text;
    if (!isElement(node)) return;
    const tag = (node.rawTagName ?? "").toLowerCase();
    if (HIDDEN.has(tag)) return;
    if (BLOCKS.has(tag)) flush();
    node.childNodes.forEach(visit);
    if (BLOCKS.has(tag)) flush();
  };
  visit(root);
  flush();
  return blocks;
}

/**
 * Returns one message for each recorded text that the page lost without a reason, and for
 * each exception that is not properly explained. Texts are compared as whole blocks and
 * counted: a text recorded twice must be there twice, and a longer block does not hold it.
 * One exception excuses one occurrence. With `ordered`, the blocks must also appear in the
 * recorded order.
 */
export function compareTexts(
  recorded: string[],
  root: HTMLElement,
  exceptions: TextException[],
  { ordered = false } = {},
): string[] {
  const page = textBlocks(root);
  const problems: string[] = [];
  const unexplained = [...recorded];

  for (const { text, reason, replacement } of exceptions) {
    if (reason.trim() === "") problems.push(`Exception without a reason: ${text}`);
    const at = unexplained.indexOf(normalize(text));
    if (at === -1) problems.push(`Exception for no text: ${text}`);
    else unexplained.splice(at, 1);
    if (replacement !== undefined && !page.includes(normalize(replacement))) {
      problems.push(`Missing replacement: ${replacement}`);
    }
  }

  // Each block of the page stands for one recorded text only.
  const used = new Set<number>();
  let from = 0;
  for (const text of unexplained) {
    const at = page.findIndex((block, i) => i >= from && !used.has(i) && block === text);
    if (at === -1) problems.push(`Missing${ordered ? " or out of order" : ""}: ${text}`);
    else {
      used.add(at);
      if (ordered) from = at + 1;
    }
  }
  return problems;
}

/** Email addresses other than the contact one, and telephone links. */
export function privateData(html: string): string[] {
  const root = parsePage(html);
  // Both as written and decoded, so that an address written with entities is found too.
  const decoded = textBlocks(root).join("\n");
  const emails = `${html}\n${decoded}`.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
  const telephones = root.querySelectorAll("a[href]").map((a) => a.getAttribute("href") ?? "");
  return [
    ...emails.filter((email) => email !== "contact@alvarogonzalezalvarez.com"),
    ...telephones.filter((href) => /^\s*tel:/i.test(href)),
  ];
}
