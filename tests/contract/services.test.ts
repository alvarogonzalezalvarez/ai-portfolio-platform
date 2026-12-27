import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { DIST, document, htmlFiles, read } from "./dist.ts";

/** The service of each host that a script of the site contacts. */
const SERVICES: Record<string, string> = {
  "giscus.app": "giscus",
  "static.cloudflareinsights.com": "Cloudflare Web Analytics",
};

const PAGES = ["privacy/index.html", "es/privacidad/index.html"];

/** The text of every script: inline, in a file of the build, or the address of another one. */
function scripts(): string[] {
  const inPages = htmlFiles.flatMap((file) =>
    document(file)
      .querySelectorAll("script")
      // Structured data is not run: its addresses are not contacted.
      .filter((script) => !script.getAttribute("type")?.includes("json"))
      .map((script) => {
        const src = script.getAttribute("src");
        // Resolved as a browser does, so that `//host/file.js` gets its scheme.
        return `${src ? new URL(src, SITE_ORIGIN).href : ""}\n${script.rawText}`;
      }),
  );
  return [...inPages, ...globSync("**/*.{js,mjs}", { cwd: DIST }).map(read)];
}

function hostsIn(code: string[]): string[] {
  // With a scheme, or right after a quote without one, so that a comment does not count.
  const address = /(?:\b(?:https?|wss?):|(?<=["'`]))\/\/[^\s"'`\\/?#<>)]+/g;
  const hosts = code
    .flatMap((one) => one.match(address) ?? [])
    .map((found) => new URL(found, SITE_ORIGIN).host);
  return [...new Set(hosts)].filter((host) => host !== new URL(SITE_ORIGIN).host);
}

/** What the privacy pages, given by their texts, do not say of the hosts in the scripts. */
function unnamed(code: string[], pages: string[]): string[] {
  return hostsIn(code).flatMap((host) => {
    const name = SERVICES[host];
    if (name === undefined) return [`Unknown host in a script: ${host}`];
    return pages.every((text) => text.includes(name)) ? [] : [`${name} (${host}) is not named`];
  });
}

const texts = () => PAGES.map((file) => document(file).querySelector("main")?.text ?? "");

describe("services that the scripts contact", () => {
  it("are all named on both privacy pages", () => {
    expect(hostsIn(scripts())).toEqual(expect.arrayContaining(Object.keys(SERVICES)));
    expect(unnamed(scripts(), texts())).toEqual([]);
  });

  it("include no unknown host, which is named if there is one", () => {
    const code = [...scripts(), 'fetch("https://tracker.example/collect")'];
    expect(unnamed(code, texts())).toEqual(["Unknown host in a script: tracker.example"]);
  });

  it.each([
    's.src="//tracker.example/x.js"',
    'fetch("http://tracker.example/")',
    'new WebSocket("wss://tracker.example")',
  ])("include the host of %s", (line) => {
    expect(hostsIn([line])).toEqual(["tracker.example"]);
  });

  it("must be named in both languages", () => {
    const [english = "", spanish = ""] = texts();
    const without = spanish.replaceAll("giscus", "");
    expect(unnamed(scripts(), [english, without])).toEqual(["giscus (giscus.app) is not named"]);
  });
});

it.each(PAGES)("announces the analytics and the comments on %s", (file) => {
  const text = document(file).querySelector("main")?.text;
  for (const name of ["Cloudflare Web Analytics", "giscus", "GitHub"]) {
    expect(text).toContain(name);
  }
});
