# Tasks

## 1. Settings

- [ ] 1.1 Confirm that the steps of the author in `proposal.md` are done, and read the identifiers of the repository and the category with the GitHub API. Check: the answer has Discussions on and a category `Comments`; if not, stop and tell the author.
- [ ] 1.2 Add `src/domain/comments.ts` with the settings and the thread of each article. Check: unit tests prove that both languages of an article give the same thread and that no two articles share one.

## 2. Section

- [ ] 2.1 Add the contract tests of "Comments section", "One thread for each article" and the static part of "Without JavaScript". Check: they fail before 2.2.
- [ ] 2.2 Add `Comments.astro` with its texts in `src/i18n/ui.ts`, its styles and the `giscus:backlink` element, and use it in `Article.astro`. Check: those tests pass, and the Markdown versions and feeds are the same as in a build of `main`.

## 3. Loading

- [ ] 3.1 Add the stand-in for giscus and the browser tests of "Comments load near the reader", "Article without comments" and "Comments fit the page". Use the stand-in in the existing tests that reach the end of an article. Check: the new tests of loading fail before 3.2.
- [ ] 3.2 Add `src/client/comments.ts`, and split "ships no client-side JavaScript" as `design.md` says. Check: the new tests pass; the split test fails with a script added to the home page and with a second one added to an article.
- [ ] 3.3 Run the accessibility check on an article with the section in view, in both schemes. Check: axe reports no violation in the page.

## 4. Integration

- [ ] 4.1 Load the real comments of one article locally in each language, without writing any. Check: screenshots at 412 and 1280 pixels, light and dark, show them with a background that matches the page, and the author has their paths.
- [ ] 4.2 Set ADR 0003 to `accepted`, with the date of the approval. Check: its front matter says so.
- [ ] 4.3 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass with the current minimums.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it and remove its roadmap entry.
- **Author:** on the preview, sign in and write a comment in one language, see it in the other one, and check that the address has no `giscus` parameter after signing in. Delete the comment and its thread on GitHub.
