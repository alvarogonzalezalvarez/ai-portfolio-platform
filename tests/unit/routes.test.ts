import { expect, it } from "vitest";
import { alternates, pageUrl } from "../../src/domain/routes.ts";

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
