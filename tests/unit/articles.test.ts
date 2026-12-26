import { expect, it } from "vitest";
import { newestFirst } from "../../src/domain/articles.ts";

const article = (id: string, date: string) => ({ id, date: new Date(date) });
const order = (...articles: ReturnType<typeof article>[]) =>
  newestFirst(articles, ({ date }) => date).map(({ id }) => id);

it("puts the newest article first", () => {
  expect(
    order(
      article("middle", "2026-02-01T10:00:00Z"),
      article("oldest", "2016-01-21T18:13:05Z"),
      article("newest", "2026-02-01T10:00:01Z"),
    ),
  ).toEqual(["newest", "middle", "oldest"]);
});

it("keeps the order of the articles with the same date", () => {
  const date = "2026-02-01T10:00:00Z";
  expect(order(article("b", date), article("a", date), article("newer", "2026-03-01"))).toEqual([
    "newer",
    "b",
    "a",
  ]);
});

it("does not change the list that it receives", () => {
  const list = [article("old", "2016-01-01"), article("new", "2026-01-01")];
  newestFirst(list, ({ date }) => date);
  expect(list.map(({ id }) => id)).toEqual(["old", "new"]);
});
