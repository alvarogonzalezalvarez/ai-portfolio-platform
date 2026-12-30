# Tasks

## 1. Drawings

- [x] 1.1 Draw `public/favicon.svg` and `src/assets/icons/apple-touch-icon.svg` with outlines of Newsreader, as `design.md` says. Check: a picture with the "Á" at 16, 32, 48 and 180 pixels, on a light and a dark background, shows the accent whole and separate from the letter at every size, and the author has its path.
- [x] 1.2 Make `public/favicon.png` and `public/apple-touch-icon.png` from them. Check: `file` reports 96×96 and 180×180, and both look like their sources.

## 2. Pages

- [x] 2.1 Replace the test "declares /favicon.png as the only icon" with tests for every scenario of "Favicon" and "Home screen icon". Check: after `pnpm build`, only the tests of the links fail.
- [x] 2.2 Declare the three icons in `Base.astro`. Check: `pnpm build` and `pnpm test` pass, and the only differences between the pages of the build and those of `main` are the icon links.

## 3. Integration

- [x] 3.1 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass, and both hosts serve `/favicon.svg` as `image/svg+xml`.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it. It has no entry in `docs/roadmap.md` to remove.
- **Author:** on the preview, look at the tab in the usual browsers, Safari included if possible, and add the site to the home screen of a phone, before the merge.
