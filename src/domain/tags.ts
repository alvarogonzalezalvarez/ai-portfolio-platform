import tags from "../../content/tags.json" with { type: "json" };
import type { Locale } from "./routes.ts";

/** A tag of the site: a key of `content/tags.json`, which has its name in each language. */
export type TagId = keyof typeof tags;

const names: Record<TagId, Record<Locale, string>> = tags;
export const isTagId = (key: string): key is TagId => Object.hasOwn(tags, key);

/** Every tag, in the order of the file, which is also the order of the filter of the blog. */
export const TAG_IDS: readonly TagId[] = Object.keys(tags).filter(isTagId);

export function tagName(tag: TagId, locale: Locale): string {
  return names[tag][locale];
}
