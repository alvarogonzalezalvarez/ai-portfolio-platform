import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BUILD_ID_FILE, buildId } from "../../scripts/build-id.ts";
import { LOCALES, markdownPath, PAGE_IDS, PAGES, pageUrl } from "../../src/domain/routes.ts";
import { DIST, read } from "./dist.ts";

/** `wrangler.jsonc` without its full-line comments and trailing commas. */
const wrangler: unknown = JSON.parse(
  readFileSync("wrangler.jsonc", "utf8")
    .replaceAll(/^\s*\/\/.*$/gm, "")
    .replaceAll(/,(?=\s*[}\]])/g, ""),
);

/** Every key of a JSON value, at any depth. */
function keysOf(value: unknown): string[] {
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, inner]) => [key, ...keysOf(inner)]);
}

/** The rules of a `_headers` file: a URL pattern and the header lines indented below it. */
function headerRules(text: string) {
  const rules: { pattern: string; headers: string[] }[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    if (/^\s/.test(line)) rules.at(-1)?.headers.push(line.trim());
    else rules.push({ pattern: line.trim(), headers: [] });
  }
  return rules;
}

describe("Worker configuration", () => {
  it("serves the built files, with the error page for unknown URLs", () => {
    expect(wrangler).toMatchObject({
      assets: { directory: "./dist", not_found_handling: "404-page" },
    });
  });

  it("has a preview and a production Worker", () => {
    expect(wrangler).toMatchObject({
      env: {
        preview: { name: "ai-portfolio-platform-preview" },
        production: { name: "ai-portfolio-platform" },
      },
    });
  });

  it("declares no route, custom domain or Worker code", () => {
    const forbidden = ["route", "routes", "custom_domain", "zone_id", "zone_name", "main"];
    expect(keysOf(wrangler).filter((key) => forbidden.includes(key))).toEqual([]);
  });
});

it("carries the fingerprint of its own files", () => {
  expect(read(BUILD_ID_FILE)).toBe(buildId(DIST));
});

describe("header rules", () => {
  const robots = headerRules(read("_headers")).filter(({ headers }) =>
    headers.some((header) => /^x-robots-tag:/i.test(header)),
  );

  it("asks not to index the workers.dev copies", () => {
    expect(robots).toEqual([
      { pattern: "https://:worker.:subdomain.workers.dev/*", headers: ["X-Robots-Tag: noindex"] },
    ]);
  });

  it("names a workers.dev host in every rule about indexing", () => {
    const elsewhere = robots.filter(
      ({ pattern }) => !/^https:\/\/[^/]+\.workers\.dev\//.test(pattern),
    );
    expect(elsewhere).toEqual([]);
  });
});

const byPattern = (a: { pattern: string }, b: { pattern: string }) =>
  a.pattern.localeCompare(b.pattern);

it("names the page of every Markdown version as its canonical URL, and nothing else", () => {
  const rules = headerRules(read("_headers")).filter(({ headers }) =>
    headers.some((header) => /^link:.*canonical/i.test(header)),
  );
  const expected = PAGE_IDS.flatMap((page) =>
    LOCALES.map((locale) => ({
      pattern: markdownPath(PAGES[page][locale]),
      headers: [
        "Content-Type: text/markdown; charset=utf-8",
        `Link: <${pageUrl(page, locale)}>; rel="canonical"`,
      ],
    })),
  );
  // A difference names the page without its rule, or the rule without its page.
  expect(rules.toSorted(byPattern)).toEqual(expected.toSorted(byPattern));
});

// Cloudflare sends text files without a charset. `wrangler dev` adds it, so no local run of
// the HTTP contract would notice a missing rule.
it("declares llms.txt as UTF-8 text", () => {
  const rules = headerRules(read("_headers")).filter(({ pattern }) => pattern === "/llms.txt");
  expect(rules).toEqual([
    { pattern: "/llms.txt", headers: ["Content-Type: text/plain; charset=utf-8"] },
  ]);
});
