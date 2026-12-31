import { getCollection, getEntry } from "astro:content";
import { newestFirst } from "./domain/articles.ts";
import { ARTICLE_IDS, type ArticleId, type Locale } from "./domain/routes.ts";

export async function getHomeTexts(locale: Locale) {
  const entry = await getEntry("home", locale);
  if (!entry) throw new Error(`Missing content/pages/home/${locale}.md`);
  return entry.data;
}

export async function getBlogTexts(locale: Locale) {
  const entry = await getEntry("blog", locale);
  if (!entry) throw new Error(`Missing content/pages/blog/${locale}.md`);
  return entry.data;
}

/** The privacy page: its YAML block, and its sections as HTML. */
export async function getPrivacy(locale: Locale) {
  const entry = await getEntry("privacy", locale);
  const html = entry?.rendered?.html;
  if (!entry || !html) throw new Error(`Missing content/pages/privacy/${locale}.md`);
  return { ...entry.data, html };
}

export async function getResume(locale: Locale) {
  const entry = await getEntry("resume", locale);
  if (!entry) throw new Error(`Missing content/resume/${locale}.json`);
  return entry.data;
}

export async function getWorks() {
  const entries = await getCollection("works");
  return entries.map(({ data }) => data).toSorted((a, b) => a.order - b.order);
}

/** The personal projects, in the order of their file. */
export async function getPersonalProjects() {
  const entries = await getCollection("personalProjects");
  return entries.map(({ data }) => data).toSorted((a, b) => a.order - b.order);
}

export async function getArticle(id: ArticleId, locale: Locale) {
  const entry = await getEntry("articles", `${id}/${locale}`);
  if (!entry) throw new Error(`Missing content/articles/${id}/${locale}.md`);
  return entry;
}

/** The text of an article as HTML, as its feed gives it. */
export async function getArticleHtml(id: ArticleId, locale: Locale): Promise<string> {
  const html = (await getArticle(id, locale)).rendered?.html;
  if (!html) throw new Error(`content/articles/${id}/${locale}.md was not rendered`);
  return html;
}

/** Every article in a language, newest first. */
export async function getArticles(locale: Locale) {
  const articles = await Promise.all(
    ARTICLE_IDS.map(async (id) => ({ id, entry: await getArticle(id, locale) })),
  );
  return newestFirst(articles, ({ entry }) => entry.data.published);
}

export async function getAuthor() {
  const entry = await getEntry("person", "author");
  if (!entry) throw new Error('Missing "author" in content/person.json');
  return entry.data;
}
