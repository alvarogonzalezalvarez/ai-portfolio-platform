# Design

## Context

See `proposal.md` for the motivation. The site is static: Astro writes `dist/`, and a host serves it (Cloudflare Workers in production, Caddy locally). No host exists yet, so this change can only check files, not HTTP responses.

## Goals / Non-Goals

**Goals:**

- One source for URLs, from which navigation, canonical, alternates and sitemap are derived.
- Every scenario checked on `dist/` by `pnpm verify`, except translated interface texts, which the type checker covers.

**Non-Goals:**

- A general routing or i18n library for page types that do not exist yet.
- Final visual design. Pages use the existing tokens and semantic HTML.

## Decisions

### Routes are data in `src/domain/routes.ts`
A typed list of pages with one path per language, and pure functions for absolute URLs and alternates. It imports nothing from Astro, so unit tests run without a build. *Alternative:* Astro's `i18n` option. It builds URLs from a locale prefix, but does not say which pages exist, which the sitemap and the alternates need.

### One view, two route files
`src/pages/index.astro` and `src/pages/es/index.astro` only pass the language to `src/views/Home.astro`. *Alternative:* a `[...locale]` dynamic route. It saves one small file but hides which URLs exist.

### Texts by kind
- `content/pages/home/{en,es}.md`: title, description, `h1` and introduction. A Zod schema validates them.
- `content/person.json`: facts about the author, used by the JSON-LD.
- `src/i18n/`: interface texts, typed as `Record<Locale, …>`, so a missing translation does not compile.

### Sitemap and robots are our own endpoints
`src/pages/sitemap.xml.ts` and `src/pages/robots.txt.ts`, a few lines each, built from the routes. *Alternative:* `@astrojs/sitemap`. It writes `sitemap-index.xml` and `sitemap-0.xml`, not the `/sitemap.xml` that the current site already has. `lastmod` is left out because there is no reliable date yet.

### Redirects live in `public/_redirects`
This is the Cloudflare format, limited here to exact paths and one trailing `*`. The explicit `index.html` rules are needed because Workers would otherwise answer 307. The Caddy container will have to give the same answers.

### Legacy inventory is a test fixture
`tests/contract/legacy-urls.json` holds each URL and, if pending, the reason. It comes from the live site and its three repositories, read on 2026-12-21, because the current sitemap omits the blog.

### One bilingual 404 page
A static host returns a single `404.html`, and both languages fit on it. The page is in English, with the Spanish block marked `lang="es"`.

### Structured data
One JSON-LD `@graph` per page with `Person`, `WebSite` and `ProfilePage`. The page keeps the current identifiers (`/#webpage`, `/es/#webpage`) and changes its type from `WebPage` to `ProfilePage`, the type Google documents for pages about one person.

## Risks / Trade-offs

- [Redirects are checked as text, not over HTTP] → The deployment change runs the same expectations against Caddy and the Worker.
- [The page would be indexable if deployed as is] → Nothing is deployed here. The deployment change adds `X-Robots-Tag: noindex` to the preview before its first deployment.
- [Pending URLs could be forgotten] → They are listed with a reason, and switching the domain requires the list to have none.
- [The home page has less text than the current one] → It must not reach production before the content migration.
- [Cloudflare can prepend its own rules to `robots.txt`] → According to its documentation, it does not when every AI policy is set to allow. The author checks this in the dashboard before the domain switch.
- [`www` stops redirecting when the domain is switched, because GitHub Pages sends that 301 today and `_redirects` cannot match a host] → Before the switch, the author adds a `www` to apex 301 that keeps the path in Cloudflare. The domain change must check it.
