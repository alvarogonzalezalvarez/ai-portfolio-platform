# Tasks

## 1. Record the previous site

- [ ] 1.1 Record the text blocks and metadata of `/`, `/es/`, `/blog/` and the article, and the data of the feed, from the live site into `tests/contract/`. Check: a second run on the live site gives the same files.
- [ ] 1.2 Add the comparison of recorded texts with a built page, and the list of exceptions with a reason for each. Check: unit tests fail for a missing text without an exception and for an exception without a reason.

## 2. Images and icon

- [ ] 2.1 Copy the 28 images and icons of the inventory to `public/` at the same paths. Check: each file is byte-identical to the one on the live site.
- [ ] 2.2 Compare bytes instead of text in the HTTP contract. Check: `pnpm test:worker` passes, and fails with one altered image.
- [ ] 2.3 Add the favicon link to the layout. Check: contract test on every page, the error page included.

## 3. Home pages

- [ ] 3.1 Add the content collections for the resume, the projects and the section texts in both languages, and the email address. Check: removing a required field makes `pnpm build` fail.
- [ ] 3.2 Add the sections, the section navigation, the contact link and the footer. Check: contract tests for every scenario of `home-page`, with the recorded texts of both languages.
- [ ] 3.3 Add the layout styles with the existing tokens. Check: `pnpm test:browser` passes on both home pages.

## 4. Blog

- [ ] 4.1 Let a page exist in one language: routes, alternates, sitemap, language switch and the checks that list pages. Check: unit tests, and contract tests for every scenario of `i18n`.
- [ ] 4.2 Add the `articles` collection and the article as Markdown, with real headings and sized images. Check: contract tests for the migrated article, with its recorded texts.
- [ ] 4.3 Add `/blog/`. Check: contract tests for the blog page and for the preserved blog texts.
- [ ] 4.4 Add `/blog/feed.xml` and its discovery link. Check: contract tests parse it and compare it with the recorded data. Two builds give the same file.

## 5. Metadata

- [ ] 5.1 Add preview images, Twitter tags and the article tags to the layout. Check: contract tests compare them with the recorded values.
- [ ] 5.2 Add the article JSON-LD, sharing the author node with the home page. Check: unit tests, and contract tests for the article data and its references.

## 6. Redirects and inventory

- [ ] 6.1 Add the redirects of the retired URLs and of the variants of each page to `public/_redirects`, `Caddyfile` and `redirect-cases.ts`, with the unknown blog URLs. Check: `pnpm test:container` and `pnpm test:worker` pass.
- [ ] 6.2 Remove every pending mark, and stop accepting it in the audit. Check: the inventory test passes, and fails with a pending mark and with an unaccounted URL.

## 7. Integration

- [ ] 7.1 Break each new contract test once in a temporary copy and confirm that it fails. Check: list the results in the pull request.
- [ ] 7.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context.
- If the author has the Search Console export by then, review it with the list in `proposal.md` before archiving.
- Archive the change and remove only step 2 from the roadmap. Unless its export is done, keep step 1, and add to step 5 (domain switch) a link to the Search Console list in the archived proposal, so that the review happens before the domain switch.
