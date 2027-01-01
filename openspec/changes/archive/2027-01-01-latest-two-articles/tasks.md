# Tasks

## 1. Home pages

- [x] 1.1 Change the tests of the section in `tests/contract/home.test.ts`: the new headings, and exactly the first two articles of the blog page, in the same order. Check: they fail before 1.2 and pass after it, in both languages.
- [x] 1.2 Show the two newest articles in `src/views/Home.astro` and change the heading in both content files. Check: the tests of 1.1 pass after `pnpm build`.

## 2. Integration

- [x] 2.1 If pull request 28 is merged, rebase this branch on `main` first. Check: the home pages show the articles on governed cache invalidation and on how this site was built, in that order.
- [x] 2.2 Look at the section at 412 and 1280 pixels, in light and dark. Check: the screenshots exist, and the two articles are told apart at a glance.
- [x] 2.3 Run `pnpm verify`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. Update by hand "their latest article" in the purpose of the `home-page` spec, which a delta cannot change. It has no entry in `docs/roadmap.md` to remove.
