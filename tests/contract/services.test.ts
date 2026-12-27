import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { DIST, document, htmlFiles, read } from "./dist.ts";

/** The service of each host that a script of the site contacts. */
const SERVICES: Record<string, string> = { "giscus.app": "giscus" };

const PAGES = ["privacy/index.html", "es/privacidad/index.html"];

/** The text of every script: inline, in a file of the build, or the address of another one. */
function scripts(): string[] {
  const inPages = htmlFiles.flatMap((file) =>
    document(file)
      .querySelectorAll("script")
      // Structured data is not run: its addresses are not contacted.
      .filter((script) => !script.getAttribute("type")?.includes("json"))
      .map((script) => `${script.getAttribute("src") ?? ""}\n${script.rawText}`),
  );
  return [...inPages, ...globSync("**/*.{js,mjs}", { cwd: DIST }).map(read)];
}

function hostsIn(code: string[]): string[] {
  const addresses = code.flatMap((one) => one.match(/https:\/\/[^\s"'`\\/?#<>)]+/g) ?? []);
  const hosts = addresses.map((address) => new URL(address).host);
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
    expect(hostsIn(scripts())).toContain("giscus.app");
    expect(unnamed(scripts(), texts())).toEqual([]);
  });

  it("include no unknown host, which is named if there is one", () => {
    const code = [...scripts(), 'fetch("https://tracker.example/collect")'];
    expect(unnamed(code, texts())).toEqual(["Unknown host in a script: tracker.example"]);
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
