# Tasks

## 1. Definition and articles

- [ ] 1.1 Add `src/domain/links.ts` and the text of the notice in `src/i18n/ui.ts`. Check: unit tests of `isExternal` cover another host, a subdomain, the site with its full address, a path, a section, `mailto:` and `//host`.
- [ ] 1.2 Make `completeArticle` add the new tab and the notice to the external links of the text. Check: its unit tests cover an external link, one with code inside, an internal one, a section and `mailto:`, and the existing ones still pass.

## 2. Pages

- [ ] 2.1 Add the contract tests of "Links to other websites open in a new tab", "Other links open in the same tab" and "Notice only on the pages", for every built page. Check: the first fails before 2.2 and names the page and the link.
- [ ] 2.2 Add `ExternalLink.astro`, use it in `ProfileLinks.astro`, `Home.astro` and `Comments.astro`, and add the styles of the notice. Check: the tests of new tabs in 2.1 pass.
- [ ] 2.3 Remove the notice in `pageMarkdown`. Check: a unit test covers it, and the Markdown versions and feeds are byte for byte the same as in a build of `main`.
- [ ] 2.4 Add the helper of `design.md` and use it only in the tests that fail because of the notice. Check: `pnpm verify` passes, and unit tests prove that the helper keeps a notice in the wrong language, outside a link or in an internal link.

## 3. Browser

- [ ] 3.1 Add the browser tests of the accessible name, of following a link without JavaScript and of the missing reference to the site. The other website is answered by the test, not by the network. Check: they pass on a home page and an article in each language.
- [ ] 3.2 Add the tests of "Nothing on the screen" and "Link in a table that scrolls", with the link added to a sample table. Check: the first fails if the notice is made visible, and the second passes at 320 pixels.
- [ ] 3.3 Adapt the browser tests that read the names of the profiles or the texts of the header. Check: `pnpm test:browser` passes, with no violation reported by axe.

## 4. Integration

- [ ] 4.1 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass with the current minimums.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. It has no entry in the roadmap.
- **Author:** on the preview, listen to a link of an article with a screen reader, if one is at hand. The automated tests check the accessible name, not what a screen reader says.
