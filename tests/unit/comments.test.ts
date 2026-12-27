import { describe, expect, it } from "vitest";
import { commentSettings, commentThread } from "../../src/domain/comments.ts";
import { ARTICLE_IDS } from "../../src/domain/routes.ts";

describe("thread of an article", () => {
  it.each(ARTICLE_IDS)("is the same in both languages of %s", (id) => {
    const [en, es] = [commentSettings(id, "en"), commentSettings(id, "es")];
    expect(es).toEqual({ ...en, "data-lang": "es" });
    expect(en["data-term"]).toBe(commentThread(id));
  });

  it("is not shared by two articles", () => {
    const threads = ARTICLE_IDS.map((id) => commentThread(id));
    expect(new Set(threads).size).toBe(ARTICLE_IDS.length);
  });
});
