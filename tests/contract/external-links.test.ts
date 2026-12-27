import { globSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { DIST, document, htmlFiles, read } from "./dist.ts";

const HOST = "alvarogonzalezalvarez.com";
const ID = "new-tab-notice";
const NOTICES: Record<string, string> = {
  en: "Opens in a new tab",
  es: "Se abre en una pestaña nueva",
};

function isExternal(link: HTMLElement): boolean {
  const { protocol, host } = new URL(link.getAttribute("href") ?? "", `https://${HOST}/`);
  return (protocol === "http:" || protocol === "https:") && host !== HOST;
}

const pages = htmlFiles.map((file) => {
  const root = document(file);
  const links = root.querySelectorAll("a[href], area[href]");
  return {
    file,
    root,
    notice: NOTICES[root.querySelector("html")?.getAttribute("lang") ?? ""],
    external: links.filter(isExternal),
    others: links.filter((link) => !isExternal(link)),
  };
});

/** The text that describes a link, as its reference leads to it. */
function descriptionOf(root: HTMLElement, link: HTMLElement): string | undefined {
  const id = link.getAttribute("aria-describedby");
  return id === undefined ? undefined : root.querySelector(`[id="${id}"]`)?.text.trim();
}

it("finds links to other websites", () => {
  expect(pages.flatMap(({ external }) => external).length).toBeGreaterThan(0);
});

describe.each(pages)("$file", ({ file, root, notice, external, others }) => {
  it("opens its links to other websites in a new tab, and says so", () => {
    const found = external.map((link) => ({
      file,
      href: link.getAttribute("href"),
      target: link.getAttribute("target"),
      rel: link.getAttribute("rel"),
      description: descriptionOf(root, link),
    }));
    expect(found).toEqual(
      found.map(({ href }) => ({
        file,
        href,
        target: "_blank",
        rel: undefined,
        description: notice,
      })),
    );
  });

  it("opens its other links in the same tab, without the notice", () => {
    const marked = others.filter(
      (link) => link.hasAttribute("target") || descriptionOf(root, link) === notice,
    );
    expect(marked.map((link) => link.getAttribute("href"))).toEqual([]);
  });

  it.runIf(external.length > 0)("has the notice once, outside its main content", () => {
    expect(read(file).split(notice ?? "")).toHaveLength(2);
    expect(root.querySelector("main")?.toString()).not.toContain(notice);
  });
});

it("has no notice or mark of the new tab in the Markdown versions and feeds", () => {
  const files = globSync("**/{*.md,feed.xml}", { cwd: DIST });
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    for (const mark of [...Object.values(NOTICES), ID, "_blank"]) {
      expect(read(file), file).not.toContain(mark);
    }
  }
});
