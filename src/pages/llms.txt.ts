import type { APIRoute } from "astro";
import { getArticle, getAuthor, getBlogTexts, getHomeTexts, getPrivacy } from "../content.ts";
import { llmsTxt } from "../domain/llms.ts";
import {
  absoluteUrl,
  DEFAULT_LOCALE,
  LOCALES,
  markdownPath,
  PAGE_IDS,
  PAGES,
  type Locale,
  type PageId,
} from "../domain/routes.ts";

const HEADINGS: Record<Locale, string> = { en: "English", es: "Spanish" };

const EXPLANATION =
  "Personal website, resume and technical blog. Every page exists in English and Spanish, " +
  "and the links below lead to its Markdown version. To cite a page, use its address " +
  "without `index.md`.";

/** The pages of a language in the order of `PAGES`, with their titles and descriptions. */
async function linksIn(locale: Locale) {
  // The type asks for every page, so a new one cannot be left out of the index.
  const texts: Record<PageId, { title: string; description: string }> = {
    home: await getHomeTexts(locale),
    blog: await getBlogTexts(locale),
    privacy: await getPrivacy(locale),
    "cache-lab": (await getArticle("cache-lab", locale)).data,
    repository: (await getArticle("repository", locale)).data,
    "epic-win": (await getArticle("epic-win", locale)).data,
  };
  return PAGE_IDS.map((page) => {
    const { title, description } = texts[page];
    return { title, description, url: absoluteUrl(markdownPath(PAGES[page][locale])) };
  });
}

export const GET: APIRoute = async () => {
  const author = await getAuthor();
  const { introduction } = await getHomeTexts(DEFAULT_LOCALE);
  const sections = await Promise.all(
    LOCALES.map(async (locale) => ({ heading: HEADINGS[locale], links: await linksIn(locale) })),
  );
  const text = llmsTxt({
    name: author.name,
    summary: introduction,
    explanation: EXPLANATION,
    sections,
  });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
