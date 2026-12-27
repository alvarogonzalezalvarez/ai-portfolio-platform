import { parse, type HTMLElement } from "node-html-parser";
import { textCopy } from "./images.ts";
import { linkAttributes } from "./links.ts";
import { escapeXml } from "./feed.ts";

/** Names of the areas that scroll, in the language of the article. */
export interface AreaLabels {
  table: string;
  code: string;
  diagram: string;
}

const isDiagram = (image: HTMLElement) => /\.svg$/i.test(image.getAttribute("src") ?? "");

/** An area that a reader can reach with the keyboard, to scroll what does not fit in it. */
function scrollArea(content: string, name: string): string {
  return `<div class="scroll" role="group" tabindex="0" aria-label="${escapeXml(name)}">${content}</div>`;
}

function offerCopy(image: HTMLElement): void {
  const src = image.getAttribute("src") ?? "";
  if (!src.startsWith("/")) return;
  const width = Number(image.getAttribute("width"));
  if (!(width > 0)) throw new Error(`The image ${src} has no width`);
  const copy = textCopy({ src, width });
  if (copy) image.setAttribute("srcset", copy.src);
}

function required(what: string, text: string | undefined): string {
  if (!text?.trim()) throw new Error(what);
  return text.trim();
}

/**
 * Prepares the HTML of an article for its page: its images get their lighter copy, its links to
 * other websites open in a new tab, and its tables, code and diagrams can scroll on their own.
 * The feed keeps the HTML as it was. A table or a diagram without its caption, or a diagram
 * without its alternative text, is an error.
 */
export function completeArticle(html: string, labels: AreaLabels): string {
  const root = parse(html, { comment: true });
  const images = root.querySelectorAll("img");
  for (const image of images) offerCopy(image);
  for (const link of root.querySelectorAll("a[href]")) {
    const added = linkAttributes(link.getAttribute("href") ?? "");
    for (const [name, value] of Object.entries(added)) link.setAttribute(name, value);
  }
  for (const table of root.querySelectorAll("table")) {
    const caption = required("A table has no caption", table.querySelector("caption")?.text);
    table.replaceWith(scrollArea(table.outerHTML, `${labels.table}: ${caption}`));
  }
  // The block of code is already an area of its own.
  for (const block of root.querySelectorAll("pre")) {
    block.setAttributes({
      ...block.attributes,
      role: "group",
      tabindex: "0",
      "aria-label": labels.code,
    });
  }
  for (const image of images.filter(isDiagram)) {
    const src = image.getAttribute("src");
    const caption = required(
      `The diagram ${src} has no caption`,
      image.closest("figure")?.querySelector("figcaption")?.text,
    );
    required(`The diagram ${src} has no alternative text`, image.getAttribute("alt"));
    image.replaceWith(scrollArea(image.outerHTML, `${labels.diagram}: ${caption}`));
  }
  return root.toString();
}
