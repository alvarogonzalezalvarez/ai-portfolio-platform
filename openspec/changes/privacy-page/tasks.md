# Tasks

## 1. Texts

- [ ] 1.1 Confirm that the author has approved `texts.md` and has answered the question on emails in `proposal.md`, or left it out. Check: the approval and its date are in `proposal.md`; if not, stop and ask.
- [ ] 1.2 Read again the sources of `texts.md`. Check: every sentence on Cloudflare, giscus and GitHub still agrees with them; if one does not, stop and tell the author.

## 2. Page

- [ ] 2.1 Add the contract tests of "Privacy page", "Content of the privacy page" and "Same privacy page in both languages". Check: they fail before 2.2.
- [ ] 2.2 Add the collection with the approved texts, the page in `PAGES`, its view and its two routes, and its entry in `llms.txt`. Check: the tests of 2.1 pass, and so do the existing ones on the sitemap, the alternates, the external links and the Markdown versions.
- [ ] 2.3 Add the redirects and the headers of both addresses to `public/_redirects`, `public/_headers`, `Caddyfile` and `tests/contract/redirect-cases.ts`. Check: `tests/contract/redirects.test.ts` and `tests/contract/hosting.test.ts` pass, and `pnpm test:container` and `pnpm test:worker` answer each variant with one 301.
- [ ] 2.4 Look at both versions at 320, 412 and 1280 pixels, light and dark. Check: screenshots show the texts aligned with the header and no large capital letter, and the author has their paths.

## 3. Links

- [ ] 3.1 Add the tests of "Privacy page within reach", and change the one of the footer of the home pages and the one of the links of the error page to expect exactly the new links. Check: they fail before 3.2.
- [ ] 3.2 Add the link to `SiteFooter.astro` and `404.astro`, with its name in `src/i18n/ui.ts`. Check: the tests of 3.1 pass, and so does the browser test that centres the footer.

## 4. Services

- [ ] 4.1 Add the test of "Every service is named". Check: it passes, and fails both with an address of an unknown host added to a script and with the name of giscus removed from one of the pages.

## 5. Integration

- [ ] 5.1 Compare the build with one of `main`. Check: the other pages differ only in the new link, and the feeds and the other Markdown versions are the same.
- [ ] 5.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass with the current minimums.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it and remove its roadmap entry.
- **Author:** after publishing, open both addresses on the domain from the footer, and follow the links to the policies.
