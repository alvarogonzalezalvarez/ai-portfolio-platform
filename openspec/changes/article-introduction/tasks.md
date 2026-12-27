# Tasks

## 1. Introduction

- [ ] 1.1 Add the contract test of "Same text as the search result" for every article in both languages, and adapt the two tests named in `design.md`. Check: before 1.2 only the new test fails.
- [ ] 1.2 Show the description in the header of the articles. Check: `pnpm build` and `pnpm test` pass, and the only differences between the build and the one of `main` are the new paragraph in the pages and Markdown versions of the articles, and `build.txt`.

## 2. Layout

- [ ] 2.1 Add the browser tests of "Position" and "Looks like the other introductions". Check: they pass, and fail with the introduction moved below the date and with its class removed.
- [ ] 2.2 Centre the cover beside the four texts on a wide window. Check: a browser test compares the middle of the cover with the middle of the texts at 1280 pixels, and the tests of "Cover of an article" pass.

## 3. Capital letter

- [ ] 3.1 Add the browser tests of "Capital letter of an article" and adapt the one of the fonts. Check: the new tests fail before 3.2.
- [ ] 3.2 Add the style. Check: those tests pass, and so does "does not move while it loads".

## 4. Integration

- [ ] 4.1 Look at every article at 320, 412 and 1280 pixels, in light and dark. Check: the screenshots exist, nothing is cut, and the author has their paths.
- [ ] 4.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it.
- **Author:** look at both articles on the preview, on a phone and on a desktop, before the merge, also with Safari or Firefox if one is at hand.
