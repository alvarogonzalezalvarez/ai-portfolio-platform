import { getArticles, getBlogTexts } from "./content.ts";
import { rssFeed } from "./domain/feed.ts";
import { absoluteUrl, FEEDS, pageUrl, type Locale } from "./domain/routes.ts";

export async function feedResponse(locale: Locale): Promise<Response> {
  const { title, description } = await getBlogTexts(locale);
  const articles = await getArticles(locale);
  const items = articles.map(({ id, entry }) => {
    const content = entry.rendered?.html;
    if (!content) throw new Error(`content/articles/${id}/${locale}.md was not rendered`);
    const { title: headline, published, tag } = entry.data;
    return { title: headline, url: pageUrl(id, locale), published, category: tag, content };
  });
  const feed = rssFeed({
    title,
    description,
    link: pageUrl("blog", locale),
    self: absoluteUrl(FEEDS[locale]),
    language: locale,
    items,
  });
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
