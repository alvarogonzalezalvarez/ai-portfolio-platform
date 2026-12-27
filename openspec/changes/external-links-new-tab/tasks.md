# Tasks

## 1. Definition and articles

- [ ] 1.1 Add `src/domain/links.ts` and the text of the notice in `src/i18n/ui.ts`. Check: unit tests of the function cover another host, a subdomain, the site with its full address, a path, a section, `mailto:` and `//host`.
- [ ] 1.2 Make `completeArticle` set the attributes on the external links of the text. Check: its unit tests cover an external link, an internal one, a section and `mailto:`, and the existing ones pass unchanged.

## 2. Pages

- [ ] 2.1 Add the contract tests of "Links to other websites open in a new tab", "Other links open in the same tab", "Written once" and "Notice only on the pages", for every built page. Check: the first fails before 2.2 and names the page and the link.
- [ ] 2.2 Add the notice to `Base.astro`, and use the function in `ProfileLinks.astro`, `Home.astro` and `Comments.astro`. Check: the tests of 2.1 pass, the existing contract tests pass unchanged, and the Markdown versions and feeds are byte for byte the same as in a build of `main`.

## 3. Browser

- [ ] 3.1 Add the browser tests of the accessible name and description, of the notice not being visible, of following a link without JavaScript and of the missing reference to the site. The other website is answered by the test, not by the network. Check: they pass on a home page and an article in each language.

## 4. Integration

- [ ] 4.1 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass with the current minimums, with 100 for accessibility and SEO and no violation reported by axe.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. It has no entry in the roadmap.
- **Author:** on the preview, listen to a link of an article with a screen reader, if one is at hand. The automated tests check the accessible description, not what a screen reader says.
