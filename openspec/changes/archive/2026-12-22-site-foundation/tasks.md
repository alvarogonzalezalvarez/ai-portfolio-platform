# Tasks

## 1. Routes and languages

- [x] 1.1 Add `src/domain/routes.ts` with locales, pages, absolute URLs and alternates. Check: unit tests cover both languages and `x-default`.
- [x] 1.2 Add typed interface texts in `src/i18n/`. Check: removing one translation makes `pnpm check:types` fail.

## 2. Content

- [x] 2.1 Add the `pages` and `person` collections with their schemas, and the approved home texts and facts. Check: removing a required field makes `pnpm build` fail.

## 3. Pages

- [x] 3.1 Add the home view, its two route files and the language switch, replacing the placeholder. Check: contract tests for `url-contract` home pages and for `i18n` declared language and language switch.
- [x] 3.2 Add the bilingual 404 page. Check: contract test for its texts, links and `noindex`.

## 4. Metadata

- [x] 4.1 Add title, description, canonical, alternates and Open Graph tags to the layout. Check: contract tests, including reciprocal alternates and texts equal to those of the previous site.
- [x] 4.2 Add the JSON-LD builder in `src/domain/`. Check: unit tests, and contract tests for identity and resolved references.
- [x] 4.3 Add `/sitemap.xml` and `/robots.txt`. Check: contract tests compare the sitemap with the indexable pages and read each robots rule.

## 5. Redirects and legacy URLs

- [x] 5.1 Add `public/_redirects`. Check: contract tests resolve `/en`, `/en/`, `/en/blog/`, `/index.html` and `/es/index.html`, and confirm that no rule has conditions.
- [x] 5.2 Add the legacy URL inventory and its test. Check: the test fails for an unaccounted URL and for an outdated pending mark.

## 6. Integration

- [x] 6.1 Break each new contract test once in a temporary copy and confirm that it fails. Check: list the results in the pull request.
- [x] 6.2 Run `pnpm verify`. Check: it passes from a clean clone.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change once the review findings are resolved.
