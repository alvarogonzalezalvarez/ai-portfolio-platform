# Tasks

## 1. Assets

- [ ] 1.1 Copy the two font files and their licences to `src/assets/fonts/`. Check: a contract test finds every letter and digit of the built pages in the character ranges of both files, and each licence is next to its font.
- [ ] 1.2 Add `sharp` to the development dependencies and make the portrait from `design/portrait-original.jpg`. If the photo is missing, apply assumption 1 of the proposal. Check: a contract test reads the size and the metadata of the file, and `git status` does not show the original as added.
- [ ] 1.3 Write `scripts/header-art.ts` with the code excerpt, and commit the two pictures of the art and `design/linkedin-cover.png`. Check: two runs give the same files, the cover is 1584 × 396 pixels, and neither the cover nor the original photo is in `dist/`.

## 2. Base

- [ ] 2.1 Replace the tokens and base styles: colours by role, deep area, fonts with adjusted fallback, links and focus outline. Check: `pnpm check:css`, and browser tests for every scenario of "Colour scheme of the system", "Own fonts" and "Visible keyboard focus".
- [ ] 2.2 Give the site header, the footer and the error page their final look. Check: browser tests for the scenarios of "Coloured areas" that concern every page, and the existing contract tests of the error page.

## 3. Home page

- [ ] 3.1 Move the portrait to the first section, with the header art. Check: tests for every scenario of "Portrait" and "Header art". Confirm once that they fail with the lines at full opacity, and with the code moved behind the introduction.
- [ ] 3.2 Lay out the about, resume and contact sections, with side columns and tags. Check: browser tests for "Layout adapts to the width", and the existing contract tests of the texts, unchanged.
- [ ] 3.3 Turn the projects into panels in two columns. Check: the browser test of the five rows, the focus test on each project link, and the existing contract test of the project list, unchanged.

## 4. Blog

- [ ] 4.1 Lay out the blog page, with the lower header. Check: the tests of "Coloured areas" and "Header art" on `/blog/` and `/es/blog/`.
- [ ] 4.2 Lay out the article: header, headings, lists, images and code. Check: the browser test of "Comfortable line length", and the existing contract tests of the article, unchanged.

## 5. Integration

- [ ] 5.1 Add the browser test of "Images are not enlarged". Check: it passes on every page at the four widths.
- [ ] 5.2 Confirm that the Markdown versions only change in the place and address of the portrait. Check: compare those of `main` with the new ones, and list the differences in the summary.
- [ ] 5.3 Take screenshots of the home page, the blog page, the article and the error page at 412, 768, 1280 and 1920 pixels, with both colour schemes, and compare them by eye with the mockup. Check: list every deliberate difference in the summary.
- [ ] 5.4 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass, with the minimum scores unchanged.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove "Visual design" from the roadmap. Renumber the steps, and correct "Requires steps 1 and 2" in the domain switch.
