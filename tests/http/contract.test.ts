import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { DIST, isServed, read } from "../contract/dist.ts";
import { NOT_REDIRECTED, REDIRECTS } from "../contract/redirect-cases.ts";
import { baseUrl, get } from "./host.ts";

const base = baseUrl();
// Copies on workers.dev must not be indexed; any other host must not say so.
const robotsTag = base.hostname.endsWith(".workers.dev") ? "noindex" : null;

// Files a host reads as configuration and never serves.
const PRIVATE = ["_headers", "_redirects"];
// The error page is checked through unknown URLs. Its own address is not part of the
// contract: the hosts answer it differently.
const ERROR_PAGE = "404.html";

const files = globSync("**/*", { cwd: DIST })
  .filter((file) => statSync(join(DIST, file)).isFile())
  .filter((file) => file !== ERROR_PAGE && !PRIVATE.includes(file))
  .toSorted()
  .map((file) => ({ file, path: `/${file.replace(/(^|\/)index\.html$/, "$1")}` }));

/** The canonical URL that an answer names in a header, which only Markdown versions do. */
const canonicalOf = (link: string | null) => (link?.includes("canonical") ? link : null);

const markdownFiles = files.filter(({ path }) => path.endsWith(".md"));
const textFiles = [
  ...markdownFiles.map(({ path }) => ({ path, type: "text/markdown; charset=utf-8" })),
  { path: "/llms.txt", type: "text/plain; charset=utf-8" },
];

async function expectErrorPage(path: string) {
  const { url, status, location, body, link } = await get(path);
  expect({ url, status, location }).toEqual({ url, status: 404, location: null });
  expect(canonicalOf(link), url).toBeNull();
  expect(body, url).toBe(read(ERROR_PAGE));
}

it("has both home pages in the build", () => {
  expect(files.map(({ path }) => path)).toEqual(expect.arrayContaining(["/", "/es/"]));
});

it.each(files)("serves $path with the content of $file", async ({ file, path }) => {
  const answer = await get(path);
  const { url, status } = answer;
  expect({ url, status, robotsTag: answer.robotsTag }).toEqual({ url, status: 200, robotsTag });
  // Bytes: comparing images as text could hide a difference.
  expect(answer.bytes.equals(readFileSync(join(DIST, file))), url).toBe(true);
});

it.each(textFiles)("serves $path as $type", async ({ path, type }) => {
  const { url, contentType } = await get(path);
  expect({ url, contentType }).toEqual({ url, contentType: type });
});

it.each(markdownFiles)("names the page of $path as its canonical URL", async ({ path }) => {
  const { url, link } = await get(path);
  const page = `${SITE_ORIGIN}${path.replace(/index\.md$/, "")}`;
  expect({ url, link }).toEqual({ url, link: `<${page}>; rel="canonical"` });
});

it("names no canonical URL on any other file", async () => {
  const others = files.filter(({ path }) => !path.endsWith(".md"));
  const answers = await Promise.all(others.map(({ path }) => get(path)));
  expect(answers.filter(({ link }) => canonicalOf(link)).map(({ url }) => url)).toEqual([]);
});

const isFingerprinted = (path: string) => path.startsWith("/_astro/");

it("lets browsers keep the files whose name changes with their content, and no other", async () => {
  const answers = await Promise.all(files.map(({ path }) => get(path)));
  const kept = answers.filter(({ cacheControl }) => cacheControl?.includes("immutable"));
  const expected = files.filter(({ path }) => isFingerprinted(path));
  expect(expected).not.toEqual([]);
  expect(kept.map(({ url }) => new URL(url).pathname)).toEqual(expected.map(({ path }) => path));
  for (const { url, cacheControl } of kept) {
    expect(cacheControl, url).toBe("public, max-age=31536000, immutable");
  }
});

// A browser would remember the error for a year, also after the file is published.
it("does not let browsers keep an error below /_astro/", async () => {
  const { url, status, cacheControl } = await get("/_astro/does-not-exist.css");
  expect({ url, status }).toEqual({ url, status: 404 });
  expect(cacheControl ?? "", url).not.toMatch(/immutable|max-age=[1-9]/);
});

it("lets crawlers reach every page, so that they can see the headers", async () => {
  const { body } = await get("/robots.txt");
  expect(body).not.toMatch(/^\s*disallow:\s*\S/im);
});

it.each(REDIRECTS)("redirects %s to %s with a 301", async (from, to) => {
  const { url, status, location, link } = await get(from);
  expect({ url, status, location }).toEqual({ url, status: 301, location: new URL(to, base).href });
  expect(canonicalOf(link), url).toBeNull();
});

it.each(NOT_REDIRECTED)("does not redirect %s", async (path) => {
  const { url, status, location } = await get(path);
  const expected = isServed(path) ? 200 : 404;
  expect({ url, status, location }).toEqual({ url, status: expected, location: null });
});

describe("unknown URLs", () => {
  it.each([
    "/does-not-exist",
    "/does-not-exist/",
    "/does-not-exist/index.md",
    "/es/no-existe",
    "/es/no-existe/",
    "/blog/does-not-exist/",
    "/blog/java/does-not-exist/",
    "/es/blog/does-not-exist/",
  ])("answers %s with the error page and status 404", expectErrorPage);

  it.each(PRIVATE)("keeps %s private", (file) => expectErrorPage(`/${file}`));
});
