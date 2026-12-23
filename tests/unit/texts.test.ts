import { describe, expect, it } from "vitest";
import { compareTexts, normalize, parsePage, textBlocks } from "../contract/texts.ts";

const page = parsePage(
  `<body><h1>Title</h1><p>A <em>first</em> text.</p><pre><code>code.com</code></pre>
  <p>JavaScript</p></body>`,
);

it("splits a page into its blocks, not at inline elements", () => {
  expect(textBlocks(page)).toEqual(["Title", "A first text.", "code.com", "JavaScript"]);
});

it("ignores white space, typographic quotes, heading marks and list bullets", () => {
  expect(normalize("  #It’s\n “here”#  ")).toBe(`It's "here"`);
  expect(normalize("- https://example.com")).toBe("https://example.com");
});

describe("comparison with the recorded texts", () => {
  it("names a missing text", () => {
    expect(compareTexts(["Title", "Gone"], page, [])).toEqual(["Missing: Gone"]);
  });

  it("does not find a text inside a longer block", () => {
    expect(compareTexts(["first", "Java"], page, [])).toEqual(["Missing: first", "Missing: Java"]);
  });

  it("counts a repeated text, and lets one exception excuse one occurrence", () => {
    const recorded = ["Title", "Title", "Title"];
    const exceptions = [{ page: "p", text: "Title", reason: "Shown once." }];
    expect(compareTexts(recorded, page, exceptions)).toEqual(["Missing: Title"]);
  });

  it("accepts a missing text with an exception and a reason", () => {
    const exceptions = [{ page: "p", text: "Gone", reason: "Removed." }];
    expect(compareTexts(["Gone"], page, exceptions)).toEqual([]);
  });

  it("rejects an exception without a reason", () => {
    const exceptions = [{ page: "p", text: "Gone", reason: " " }];
    expect(compareTexts(["Gone"], page, exceptions)).toEqual(["Exception without a reason: Gone"]);
  });

  it("rejects an exception for no recorded text, and a replacement that is not there", () => {
    const exceptions = [{ page: "p", text: "Other", reason: "Old.", replacement: "New" }];
    expect(compareTexts([], page, exceptions)).toEqual([
      "Exception for no text: Other",
      "Missing replacement: New",
    ]);
  });

  it("names a text that is out of order only when the order counts", () => {
    const recorded = ["code.com", "Title"];
    expect(compareTexts(recorded, page, [])).toEqual([]);
    expect(compareTexts(recorded, page, [], { ordered: true })).toEqual([
      "Missing or out of order: Title",
    ]);
  });
});
