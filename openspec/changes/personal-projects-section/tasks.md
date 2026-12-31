# Tasks

## 1. Work for clients

- [ ] 1.1 Rename the collection, its file, its function, its style class and its text keys to `works`, as `design.md` says. Check: `pnpm check` and `pnpm build` pass, and the only differences between the build and the one of `main` are the name of the class, the files that hold it and `build.txt`.
- [ ] 1.2 Change the heading in both languages and the name in the Spanish menu, and adapt `tests/contract/home.test.ts`, keeping the recorded heading of the previous site as a value of its own. Check: the tests of the works and of the navigation pass after `pnpm build`, with the same eight works.

## 2. Personal projects

- [ ] 2.1 Add the contract tests of "Personal projects" for both languages, comparing the section with the content file, and adapt the ones of the sections, the identifiers and the navigation. Check: after `pnpm build`, only these tests fail.
- [ ] 2.2 Add `content/personal-projects.json` with the two approved projects, its schema and loader, `getPersonalProjects()`, the texts of the home pages and of the interface, the section and its link in the menu. Check: `pnpm build` and `pnpm test` pass, those of the Markdown versions and the external links included.
- [ ] 2.3 Prove that the file rules: swap the two projects, then remove a Spanish text, a repository, and name an unknown article, one at a time and without committing. Check: the pages follow the new order, and each of the other three builds fails with a message that names the project.
- [ ] 2.4 Add "Adding a personal project" to `README.md`, with the fields of an entry. Check: `pnpm check` passes, and every field of the schema is in it.

## 3. Menu and layout

- [ ] 3.1 Change the gap of the menu, the width where the languages go side by side and the limits of `--space-menu`, as `design.md` says, with a test of "Compact menu" and the new widths in "keeps the menu at hand". Check: they pass in both languages, and the one of "Compact menu" fails with the old gap.
- [ ] 3.2 Adapt `tests/browser/layout.spec.ts` and `tests/browser/design.spec.ts` to the new section, and add the test of its accessible names. Check: the tests of the columns, the menu, the backgrounds and the names pass, with "Demo (en inglés): Governed cache invalidation" among the names in Spanish.
- [ ] 3.3 Look at both home pages at 320, 412, 704 and 1280 pixels, in light and dark. Check: the screenshots exist, nothing is cut, and the author has their paths.

## 4. Integration

- [ ] 4.1 Replace the entry of `docs/roadmap.md` about AI and MCP demos with the approved text of `proposal.md`. Check: the entry is the approved text, word for word.
- [ ] 4.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it and remove its entry, the first one, from `docs/roadmap.md`. When archiving, add the personal projects to the Purpose of the `home-page` spec and call the others works, which a delta cannot change.
- **Author:** look at both home pages on the preview, on a phone and on a desktop, before the merge.
