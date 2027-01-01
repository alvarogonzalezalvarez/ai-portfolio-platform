# Tasks

The decisions are in `proposal.md`. The texts and the pictures of the article are already in the working tree: commit them with the implementation, and do not change them, except for the date in 3.3.

## 1. Article

- [x] 1.1 Add the page as "Adding an article" of `README.md` says: `PAGES`, `ARTICLE_IDS`, `llms.txt.ts`, the two tags, the redirects, the headers, `Caddyfile`, the redirect cases and the WebP copies. Check: after `pnpm build`, `pnpm test` passes, and no URL of `main` is missing from `dist/`.
- [x] 1.2 Add the contract tests of "Article on governed cache invalidation", sharing the checks of the other article without losing any. Check: they pass, and each one fails when its subject is broken by hand in `dist/`: the order of the list, a title of 66 characters, a description of 161, and a link to `main` instead of a commit.
- [x] 1.3 Adapt `tests/browser/capital.spec.ts` to "Opening question mark": exactly four lines if the text starts with "¿", and exactly three in any other case. Check: it passes for every article, and fails for the Spanish one if it expects three.

## 2. Home pages

- [x] 2.1 Add `"article": "cache-lab"` to the project in `content/personal-projects.json`, and change its test in `tests/contract/home.test.ts` to the exact links, in this order: demo, article in the language of the page, repository. Check: the test fails before the change of the content and passes after it, in both languages.

## 3. Integration

- [ ] 3.1 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass. If a test fails that this file does not name, find out why before changing it.
- [x] 3.2 Look at both versions, the blog page and the home pages at 412 and 1280 pixels, in light and dark. Check: the screenshots exist, nothing is cut, and the author has their paths.
- [ ] 3.3 Ask the author for the publication date, set it in both versions and run `pnpm verify` again. Check: it passes, and the page, the feed and the JSON-LD show that date.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. It has no entry in `docs/roadmap.md` to remove.
- **Author:** read both versions on the preview before the merge, and correct the date if the merge is on another day.
