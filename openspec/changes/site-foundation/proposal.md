# Proposal

## Why

The new site has to replace `alvarogonzalezalvarez.com` without losing the search position the current site has earned. The rules that protect it (URLs, languages and metadata) must exist, and be checked by scripts, before any content is migrated or anything is deployed.

## What Changes

- Serve the home page in English at `/` and in Spanish at `/es/`, plus a 404 page. They replace the placeholder page.
- Redirect `/en/*` to `/*`, and the `index.html` duplicates to their folder URL, with a 301.
- Keep an inventory of the URLs of the current site. The build fails if one of them is neither served, redirected nor listed as pending.
- Add canonical URLs, reciprocal `hreflang` with `x-default`, Open Graph tags, JSON-LD, `sitemap.xml` and `robots.txt`.
- Remove the `noindex` tag from the home pages. Nothing is deployed in this change, and the preview deployment will send `noindex` as a header.

Out of scope: the rest of the current content (about, work history, portfolio, blog, images), visual design, `llms.txt` and Markdown versions of pages, deployment, and any DNS or Cloudflare setting.

## Capabilities

### New Capabilities

- `url-contract`: which public URLs exist, how old ones redirect, and what an unknown URL returns.
- `seo-metadata`: what each page and the site tell search engines and AI crawlers.
- `i18n`: how languages map to pages and how a reader moves between them.

### Modified Capabilities

None.

## Impact

- Code: `src/domain/`, `src/i18n/`, `src/pages/`, `src/layouts/`, `content/`, `public/_redirects`, `tests/`.
- Dependencies: none added.
- Production: none. The current site stays on GitHub Pages.

## Needs approval

Approving this proposal confirms the points below. Correct any that is wrong.

### Facts about the author

Copied from the current site on 2026-12-21. Nothing was added.

| Fact | Value |
|---|---|
| Name | Álvaro González Álvarez; short form Álvaro González |
| Job title | Software Engineer |
| Location | Jerez de la Frontera, Spain |
| Profiles | `linkedin.com/in/alvarogonzalezalvarez`, `github.com/alvarogonzalezalvarez`, `twitter.com/alvaro_gzz` |

### Assumptions

1. **Texts stay as they are now.** The title, description, `h1` and introduction are copied from the current site, even though they focus on Java EE and WebSphere Commerce. Updating them is a later, separate change, so that its effect on ranking can be measured.
2. **Old CSS, JavaScript and font files may return 404.** They have no search value and only the old pages use them. This is an exception to the rule in `AGENTS.md` that no public URL is removed without a 301.
3. **Blog pages, the feed and images are listed as pending** until the content migration. The domain must not be switched while any URL is pending.
4. **No automatic language redirect.** Readers choose the language with a link.
