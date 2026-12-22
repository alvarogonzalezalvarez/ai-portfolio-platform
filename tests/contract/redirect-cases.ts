/** The redirects every host of the site must answer with a 301, as `[from, to]`. */
export const REDIRECTS = [
  ["/en", "/"],
  ["/es", "/es/"],
  ["/en/", "/"],
  ["/en/blog/", "/blog/"],
  ["/en/es/", "/es/"],
  ["/en//example.com", "/example.com"],
  ["/index.html", "/"],
  ["/es/index.html", "/es/"],
] as const;

/** Paths that look like the ones above and must not be redirected. */
export const NOT_REDIRECTED = ["/", "/es/", "/english/"] as const;
