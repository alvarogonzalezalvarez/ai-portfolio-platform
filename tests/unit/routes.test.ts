import { expect, it } from "vitest";
import { alternates, pageUrl, slugOf } from "../../src/domain/routes.ts";

it("builds the absolute URL of a page in each language", () => {
  expect(pageUrl("home", "en")).toBe("https://alvarogonzalezalvarez.com/");
  expect(pageUrl("home", "es")).toBe("https://alvarogonzalezalvarez.com/es/");
});

it("lists every language, then English as x-default", () => {
  expect(alternates("home")).toEqual([
    { hreflang: "en", href: "https://alvarogonzalezalvarez.com/" },
    { hreflang: "es", href: "https://alvarogonzalezalvarez.com/es/" },
    { hreflang: "x-default", href: "https://alvarogonzalezalvarez.com/" },
  ]);
});

it("gives the translated article its own URL in each language", () => {
  expect(alternates("epic-win")).toEqual([
    {
      hreflang: "en",
      href: "https://alvarogonzalezalvarez.com/blog/github-pages-cloudflare-and-google-domains-epic-win/",
    },
    {
      hreflang: "es",
      href: "https://alvarogonzalezalvarez.com/es/blog/github-pages-cloudflare-y-google-domains-epic-win/",
    },
    {
      hreflang: "x-default",
      href: "https://alvarogonzalezalvarez.com/blog/github-pages-cloudflare-and-google-domains-epic-win/",
    },
  ]);
  expect(slugOf("epic-win", "es")).toBe("github-pages-cloudflare-y-google-domains-epic-win");
});

it("lists the alternates of the blog page", () => {
  expect(alternates("blog").map(({ href }) => href)).toEqual([
    "https://alvarogonzalezalvarez.com/blog/",
    "https://alvarogonzalezalvarez.com/es/blog/",
    "https://alvarogonzalezalvarez.com/blog/",
  ]);
});
