# Tasks

The approved texts and facts are in `proposal.md`, and the content of the article in `outline.md`. Suggested model: Opus, because of the text (see `design.md`).

## 1. Tests for several articles

- [x] 1.1 Extend the contract tests listed in "Tests for any number of articles" of `design.md`. Check: they pass with the 2016 article alone, and each one fails when its subject is broken by hand in `dist/`.

## 2. Author of the articles

- [x] 2.1 Add `<meta name="author">` to the articles, with its contract test. Check: the test of "Author of an article" passes, and the only difference between the build and the one of `main` is that element in the two pages of the 2016 article.

## 3. Pictures

- [x] 3.1 Draw the cover and write its PNG file. Check: it is 1200 × 630 pixels, and it can be told what it shows at 137 pixels wide, the size of the list on a phone.
- [x] 3.2 Draw the two diagrams in both languages. Check: a screenshot of each one in light and dark has no text cut or over another shape, and no text is smaller than 14 units.

## 4. Article

- [x] 4.1 Count the figures of `outline.md` again, and confirm each case of its section 5 in its commit or document. Check: every value matches, or `outline.md` is corrected and the summary says it.
- [x] 4.2 Write the English version with the approved title, description and tags. Check: it has every section of `outline.md`, and every fact in it is in `outline.md` or `proposal.md`.
- [x] 4.3 Write the Spanish version. Check: both have the same structure, and it reads as written in Spanish.
- [x] 4.4 Add the page: routes, tags, `llms.txt`, redirects, headers and `Caddyfile`, with the redirect cases and the WebP copies, as "Adding an article" of `README.md` says. Correct that section if a step is missing. Check: `pnpm build` and `pnpm test` pass, `dist/_headers` has 15 rules, and no URL of `main` is missing.
- [x] 4.5 Add the contract tests of "Article on how the site was built" and "Same article in both languages". Check: they pass, and fail with a link to `main` instead of a commit, and with a paragraph removed from one language.
- [x] 4.6 Compare every block of code with its file at `9b835c9`, and open every external link. Check: each block matches except for its marked cuts, and each link answers 200, or the summary names the ones that could not be opened.

## 5. Integration

- [x] 5.1 Look at both versions and at the blog page at 412 and 1280 pixels, in light and dark. Check: the screenshots exist, nothing is cut, and the author has their paths.
- [x] 5.2 Set the publication date to the current day in both versions. Check: the page, the feed and the JSON-LD show it.
- [x] 5.3 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context. The reviewer also checks every figure, case and quote of the article against the repository.
- Archive the change and remove its entry from `docs/roadmap.md`.
- **Author:** before the merge, read both versions on the preview, confirm that the repository is public, and correct the date if the merge is on another day.
- **Author:** after the publication, open both addresses in the LinkedIn Post Inspector and check the author and the picture.
