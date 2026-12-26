# Tasks

The tags and the texts to use are in "Approved by the author" in `proposal.md`.

## 1. Tags

- [x] 1.1 Add `content/tags.json`, and change `tag` to `tags` in the schema and in both versions of the article. Check: the build fails with an unknown tag and with a repeated one, and passes with the approved ones.
- [x] 1.2 Give the feed one category per tag and the article one `article:tag` per tag. Check: the contract tests of the feed and of the previews pass, with the recorded category in first place.
- [x] 1.3 Write the order of the articles as a pure function. Check: unit tests with several articles and equal dates, and a contract test that fails if a tag has no article.

## 2. Images

- [x] 2.1 Write `scripts/article-images.ts`, run it and commit its files. Check: a contract test finds, for each PNG or JPEG image of the articles, copies that are lighter and as wide as the original; the originals are unchanged in Git.
- [x] 2.2 Write the function that completes the HTML of an article, and use it in `Article.astro`. Check: unit tests for images, tables, code and diagrams; the feeds are identical to those of `main` except for their categories.
- [x] 2.3 Measure the real file in the test "does not enlarge its images". Check: it fails with a 360-pixel file shown at 400 pixels.

## 3. Pages

- [x] 3.1 Extract `Masthead.astro` and use it on the home page. Check: screenshots of `/` and `/es/` at 412 and 1280 pixels, in both schemes, are identical to those of `main` before task 3.7.
- [x] 3.2 Use it on the index and the articles, with the approved texts, the tags and the cover of each article. Check: the tests of "Portrait on the blog", "Cover of an article" and "Header art" pass at all their widths.
- [x] 3.3 Build the compact list with the tags. Check: the tests of "Blog page" and "Compact list of articles" pass, the last one also with twelve repeated entries.
- [x] 3.4 Put the approved titles, descriptions and texts in `content/pages/blog/`, and limit the comparison with the previous site to what the specs keep, with the replaced texts in `tests/contract/text-exceptions.json`. Check: the tests of "Blog page describes the blog", "Blog texts are preserved" and "Blog feed" pass, and `llms.txt` has the new title.
- [x] 3.5 Add the filter. Check: the tests of "Filter by tag" pass with JavaScript turned off, on the real page and with twelve invented entries of several tags.
- [x] 3.6 Make the test of the keyboard focus expect the filter in its place. Check: it passes on every page, and fails if the filter shows no outline.
- [x] 3.7 Draw the code for phones in `scripts/header-art.ts`, and use it up to 440 pixels. Check: a phone downloads only that drawing, the other pictures that the script writes do not change, and the home page looks the same as in `main` at 412 pixels and is identical at 1280.

## 4. Article elements

- [x] 4.1 Turn on Prism and add the colours of the code as tokens. Check: the tests of "Highlighted code" pass with a sample in both schemes.
- [x] 4.2 Style tables, figures and the areas that scroll. Check: the tests of "Wide content of an article" pass at 320 and 412 pixels, and axe finds nothing in the sample.
- [x] 4.3 Draw a sample diagram for the tests, with both schemes. Check: the tests of "Diagrams" pass.
- [x] 4.4 Convert tables to Markdown and keep the language of the code. Check: unit tests with a caption, a `|` and code inside a cell; the Markdown version of the current article only changes in its header.
- [x] 4.5 Explain in `README.md` how to add an article: tags, images, tables, code and diagrams. Check: following it with a sample article builds, and the sample is not committed.

## 5. Approval of the design

- [x] 5.1 Measure `/blog/` and `/es/blog/` with Lighthouse, and add the limit of "Main content of the blog appears soon" to `lighthouserc.js`. Ask for the first image earlier only if it is still the largest element. Check: `pnpm test:lighthouse` passes.
- [x] 5.2 Take screenshots at 412 and 1280 pixels, in light and dark, of the index, the index with twelve entries and a tag chosen, the article, and an article with a table, code and a diagram. Check: the files exist and the author has their paths.
- [x] 5.3 **Author:** approve the screenshots. Check: the author says so in the chat. Nothing of groups 3 and 4 is committed before.

## 6. Integration

- [x] 6.1 Compare the build with the one of `main`. Check: the home pages have the same text, links and metadata, no URL of `main` is missing, the only new files are the WebP images and the drawing for phones, and `dist/_headers` has 13 rules.
- [x] 6.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove its entry from `docs/roadmap.md`.
- **Author:** after the publication, open the article in the LinkedIn Post Inspector and check that its preview has not changed.
