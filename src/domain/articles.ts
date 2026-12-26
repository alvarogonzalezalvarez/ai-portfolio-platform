/**
 * Articles, newest first. Those with the same date keep the order that they had, so that
 * every build gives the same list.
 */
export function newestFirst<T>(articles: readonly T[], published: (article: T) => Date): T[] {
  return articles.toSorted((a, b) => published(b).getTime() - published(a).getTime());
}
