import { expect, it } from "vitest";
import { isServed, read } from "./dist.ts";
import { parseRedirects, redirectFor } from "./redirects.ts";

// `parseRedirects` throws on any condition, so no rule can depend on language, country or cookie.
const rules = parseRedirects(read("_redirects"));

it.each([
  ["/en", "/"],
  ["/es", "/es/"],
  ["/en/", "/"],
  ["/en/blog/", "/blog/"],
  ["/en/es/", "/es/"],
  ["/en//example.com", "/example.com"],
  ["/index.html", "/"],
  ["/es/index.html", "/es/"],
])("redirects %s to %s with a 301", (from, to) => {
  expect(redirectFor(rules, from)).toEqual({ to, status: 301 });
});

it.each(["/", "/es/", "/english/"])("leaves %s alone", (path) => {
  expect(redirectFor(rules, path)).toBeUndefined();
});

it("redirects the index file duplicates to served pages", () => {
  expect(["/", "/es/"].filter((path) => !isServed(path))).toEqual([]);
});

it("rejects a rule with a condition", () => {
  expect(() => parseRedirects("/ /es/ 302 Language=es")).toThrow(/Unsupported/);
});
