import { expect, it } from "vitest";
import { LOCALES, PAGES } from "../../src/domain/routes.ts";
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

const variants = Object.values(PAGES).flatMap((paths) =>
  LOCALES.flatMap((locale) => {
    const path: string = paths[locale];
    // The root has no form without its slash.
    const forms = path === "/" ? [`${path}index.html`] : [path.slice(0, -1), `${path}index.html`];
    return forms.map((from) => ({ from, to: path }));
  }),
);

// Read from the list of pages, so that a new page cannot lack its rules.
it.each(variants)("redirects the variant $from to $to", ({ from, to }) => {
  expect(redirectFor(rules, from)).toEqual({ to, status: 301 });
});

const retired = [
  "java",
  "javascript",
  "web-technologies",
  "websphere-commerce",
  "image-animation-to-shopping-cart-using-dojo",
  "deploying-a-jca-connector-in-websphere-commerce",
].flatMap((name) => [`/blog/${name}/`, `/blog/${name}`, `/blog/${name}/index.html`]);

it.each(retired)("redirects the retired %s to the blog", (from) => {
  expect(redirectFor(rules, from)).toEqual({ to: "/blog/", status: 301 });
});

it.each(["/blog/does-not-exist/", "/blog/java/does-not-exist/", "/es/blog/does-not-exist/"])(
  "leaves %s to the error page",
  (path) => {
    expect(redirectFor(rules, path)).toBeUndefined();
  },
);

it("rejects a rule with a condition", () => {
  expect(() => parseRedirects("/ /es/ 302 Language=es")).toThrow(/Unsupported/);
});
