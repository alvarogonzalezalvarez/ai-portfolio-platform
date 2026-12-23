import article from "./previous/article.json" with { type: "json" };
import blog from "./previous/blog.json" with { type: "json" };
import feed from "./previous/feed.json" with { type: "json" };
import homeEn from "./previous/home-en.json" with { type: "json" };
import homeEs from "./previous/home-es.json" with { type: "json" };

// What the previous site said, read from the live site on 2026-12-23. It must not be
// recorded again after the domain switch.

/** The recorded pages, with the path each had and keeps. */
export const PREVIOUS_PAGES = [
  { name: "home-en", path: "/", recorded: homeEn },
  { name: "home-es", path: "/es/", recorded: homeEs },
  { name: "blog", path: "/blog/", recorded: blog },
  {
    name: "article",
    path: "/blog/github-pages-cloudflare-and-google-domains-epic-win/",
    recorded: article,
  },
] as const;

export { article, blog, feed, homeEn, homeEs };
