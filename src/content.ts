import { getEntry } from "astro:content";
import type { Locale } from "./domain/routes.ts";

export async function getPageTexts(page: string, locale: Locale) {
  const entry = await getEntry("pages", `${page}/${locale}`);
  if (!entry) throw new Error(`Missing content/pages/${page}/${locale}.md`);
  return entry.data;
}

export async function getAuthor() {
  const entry = await getEntry("person", "author");
  if (!entry) throw new Error('Missing "author" in content/person.json');
  return entry.data;
}
