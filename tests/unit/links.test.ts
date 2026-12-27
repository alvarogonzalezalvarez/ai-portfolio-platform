import { describe, expect, it } from "vitest";
import { linkAttributes } from "../../src/domain/links.ts";

describe("linkAttributes", () => {
  it.each([
    "https://github.com/a",
    "http://example.com/",
    "https://demo.alvarogonzalezalvarez.com/",
    "//example.com/a",
  ])("opens %s, on another host, in a new tab with its notice", (href) => {
    expect(linkAttributes(href)).toEqual({
      target: "_blank",
      "aria-describedby": "new-tab-notice",
    });
  });

  it.each([
    "https://alvarogonzalezalvarez.com/blog/",
    "http://alvarogonzalezalvarez.com/",
    "//alvarogonzalezalvarez.com/a",
    "/es/blog/",
    "#about",
    "mailto:someone@example.com",
  ])("leaves %s in the same tab", (href) => {
    expect(linkAttributes(href)).toEqual({});
  });
});
