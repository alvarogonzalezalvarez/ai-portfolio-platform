# Tasks

## 1. Pictures

- [ ] 1.1 Add the two pictures to `scripts/header-art.ts`, with the texts read from `content/`. Check: the script writes both files, and the header art and the LinkedIn cover do not change.
- [ ] 1.2 Look at both pictures at full size, at 300 pixels wide and cropped to 2:1. Check: every text can be read, no code runs behind text, and nothing important is cropped.
- [ ] 1.3 **Author:** approve both pictures. Check: the author says so in the chat, before the next group is committed.

## 2. Metadata

- [ ] 2.1 Write the contract tests for the scenarios of "Preview picture of the author", and limit the comparison with the previous site to what the spec keeps. Check: the new tests fail with the current pages, and the ones of the article and the account pass.
- [ ] 2.2 Use the picture of each language in `Home.astro` and `Blog.astro`, with its size and description in `Base.astro`. Check: the tests of 2.1 pass.

## 3. Integration

- [ ] 3.1 Compare the build with the one of `main`. Check: the only differences are the preview tags of the home pages and blog indexes, the two new files and `build.txt`.
- [ ] 3.2 Run `pnpm verify`, `pnpm test:container` and `pnpm test:worker`. Check: all pass, and the old pictures are still served.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change.
- **Author:** after the publication, open `/` and `/es/` in the LinkedIn Post Inspector, which also renews the stored preview.
