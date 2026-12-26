import { expect, it } from "vitest";
import { filterStyles } from "../../src/domain/filter.ts";

it("hides the articles without the chosen tag, with one rule for each tag", () => {
  expect(filterStyles(["cdn", "github-pages"]).split("\n")).toEqual([
    'main:has(input[name="tag"][value="cdn"]:checked) [data-tags]:not([data-tags~="cdn"]){display:none}',
    'main:has(input[name="tag"][value="github-pages"]:checked) [data-tags]:not([data-tags~="github-pages"]){display:none}',
  ]);
});

it.each(['a"b', "a b", "</style>", ""])("rejects %j as the identifier of a tag", (tag) => {
  expect(() => filterStyles([tag])).toThrow("cannot be the identifier");
});
