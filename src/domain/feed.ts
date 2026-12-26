import { SITE_ORIGIN } from "./site.ts";
import type { Locale } from "./routes.ts";

export interface FeedItem {
  title: string;
  /** Absolute URL of the article, also its identifier. */
  url: string;
  published: Date;
  categories: string[];
  /** The article as HTML. */
  content: string;
}

export interface Feed {
  title: string;
  description: string;
  /** Absolute URL of the blog page. */
  link: string;
  /** Absolute URL of the feed itself. */
  self: string;
  language: Locale;
  /** Newest first. */
  items: FeedItem[];
}

export function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** A reader shows the content away from the site, so its paths need the origin. */
export function absolutizeUrls(html: string): string {
  return html.replace(/<[^>]+>/g, (tag) =>
    tag.replace(/(\s(?:src|href)=")\/(?!\/)/g, `$1${SITE_ORIGIN}/`),
  );
}

const rfc822 = (date: Date) => date.toUTCString().replace("GMT", "+0000");

export function rssFeed({ title, description, link, self, language, items }: Feed): string {
  // The date of the newest article: a build date would change the output on every run.
  const newest = items[0] ? rfc822(items[0].published) : undefined;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(title)}</title>`,
    `    <description>${escapeXml(description)}</description>`,
    `    <link>${link}</link>`,
    `    <atom:link href="${self}" rel="self" type="application/rss+xml"/>`,
    `    <language>${language}</language>`,
    ...(newest
      ? [`    <pubDate>${newest}</pubDate>`, `    <lastBuildDate>${newest}</lastBuildDate>`]
      : []),
    ...items.flatMap((item) => [
      "    <item>",
      `      <title>${escapeXml(item.title)}</title>`,
      `      <description>${escapeXml(absolutizeUrls(item.content))}</description>`,
      `      <pubDate>${rfc822(item.published)}</pubDate>`,
      `      <link>${item.url}</link>`,
      `      <guid isPermaLink="true">${item.url}</guid>`,
      ...item.categories.map((name) => `      <category>${escapeXml(name)}</category>`),
      "    </item>",
    ]),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
