# Tasks

## 1. Section

- [ ] 1.1 Add the contract tests of "Latest article" for both languages, comparing the section with the first article of the built blog page, and adapt `tests/contract/home.test.ts` to five sections as `design.md` says. Check: after `pnpm build`, only the new tests and the one of the sections fail.
- [ ] 1.2 Add the texts to `content/pages/home/en.md` and `es.md` and to the schema, and the section to `Home.astro`. Check: `pnpm build` and `pnpm test` pass, the Markdown versions of the home pages included, and the only differences between the build and the one of `main` are the new section in the home pages and their Markdown versions, and `build.txt`.
- [ ] 1.3 Say in "Adding an article" of `README.md` that the newest article appears on the home pages by itself. Check: `pnpm check` passes.

## 2. Layout

- [ ] 2.1 Adapt `tests/browser/layout.spec.ts` and `tests/browser/design.spec.ts` to the new section, as `design.md` says. Check: the tests of the side columns, the single column, the menu and the backgrounds pass, and the one of the backgrounds fails with the class `tint` in the new section.
- [ ] 2.2 Look at both home pages at 320, 412 and 1280 pixels, in light and dark. Check: the screenshots exist, nothing is cut, and the author has their paths.

## 3. Integration

- [ ] 3.1 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. When archiving, add the latest article to the Purpose of the `home-page` spec, which a delta cannot change.
- **Author:** look at both home pages on the preview, on a phone and on a desktop, before the merge.
