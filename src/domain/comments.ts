// Comments of the articles, which giscus keeps in GitHub Discussions (ADR 0003).
import { PAGES, type ArticleId, type Locale } from "./routes.ts";

const REPOSITORY = "alvarogonzalezalvarez/ai-portfolio-platform";
/** Its format is "Announcement", so only the author and giscus open threads. */
const CATEGORY = { name: "Comments", slug: "comments", id: "DIC_kwDOWcis5c4DOgz8" };

/** The page that lists the comments on GitHub. It works without giscus. */
export const COMMENTS_URL = `https://github.com/${REPOSITORY}/discussions/categories/${CATEGORY.slug}`;

/** Exact name of the thread of an article: its English path, the same in both languages. */
export function commentThread(id: ArticleId): string {
  return PAGES[id].en.replace(/^\/|\/$/g, "");
}

/**
 * Settings of giscus for one version of an article, named as the `data-` attributes that its script
 * reads.
 */
export function commentSettings(id: ArticleId, locale: Locale): Record<`data-${string}`, string> {
  return {
    "data-repo": REPOSITORY,
    "data-repo-id": "R_kgDOWcis5Q",
    "data-category": CATEGORY.name,
    "data-category-id": CATEGORY.id,
    // The other ways use the URL or the title, which differ by language.
    "data-mapping": "specific",
    "data-term": commentThread(id),
    "data-strict": "1",
    "data-theme": "preferred_color_scheme",
    "data-lang": locale,
    "data-reactions-enabled": "1",
    "data-emit-metadata": "0",
    "data-input-position": "top",
  };
}
