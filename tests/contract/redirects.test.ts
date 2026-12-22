import { expect, it } from "vitest";
import { isServed, read } from "./dist.ts";
import { NOT_REDIRECTED, REDIRECTS } from "./redirect-cases.ts";
import { parseRedirects, redirectFor } from "./redirects.ts";

// `parseRedirects` throws on any condition, so no rule can depend on language, country or cookie.
const rules = parseRedirects(read("_redirects"));

it.each(REDIRECTS)("redirects %s to %s with a 301", (from, to) => {
  expect(redirectFor(rules, from)).toEqual({ to, status: 301 });
});

it.each(NOT_REDIRECTED)("leaves %s alone", (path) => {
  expect(redirectFor(rules, path)).toBeUndefined();
});

it("redirects the index file duplicates to served pages", () => {
  expect(["/", "/es/"].filter((path) => !isServed(path))).toEqual([]);
});

it("rejects a rule with a condition", () => {
  expect(() => parseRedirects("/ /es/ 302 Language=es")).toThrow(/Unsupported/);
});
