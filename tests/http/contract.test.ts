import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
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

async function expectErrorPage(path: string) {
  const { url, status, location, body } = await get(path);
  expect({ url, status, location }).toEqual({ url, status: 404, location: null });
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

it("lets crawlers reach every page, so that they can see the headers", async () => {
  const { body } = await get("/robots.txt");
  expect(body).not.toMatch(/^\s*disallow:\s*\S/im);
});

it.each(REDIRECTS)("redirects %s to %s with a 301", async (from, to) => {
  const { url, status, location } = await get(from);
  expect({ url, status, location }).toEqual({ url, status: 301, location: new URL(to, base).href });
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
    "/es/no-existe",
    "/es/no-existe/",
    "/blog/does-not-exist/",
    "/blog/java/does-not-exist/",
    "/es/blog/does-not-exist/",
  ])("answers %s with the error page and status 404", expectErrorPage);

  it.each(PRIVATE)("keeps %s private", (file) => expectErrorPage(`/${file}`));
});
