# Tasks

The author must answer points 1 and 2 of "For the author to approve" in `proposal.md` before group 1 starts.

## 1. Tags

- [ ] 1.1 Add `content/tags.json` and `TAGS`, and change `tag` to `tags` in the schema and in both versions of the article. Check: the build fails with an unknown tag and with a repeated one, and passes with the approved ones.
- [ ] 1.2 Give the feed one category per tag and the article one `article:tag` per tag. Check: the contract tests of the feed and of the previews pass, with the recorded category in first place.
- [ ] 1.3 Write the order and the filter of the articles as pure functions. Check: unit tests with several articles, equal dates and a tag without articles.

## 2. Images

- [ ] 2.1 Write `scripts/article-images.ts`, run it and commit its files. Check: a contract test finds, for each PNG or JPEG image of the articles, copies that are lighter and as wide as the original; the originals are unchanged in Git.
- [ ] 2.2 Write the function that completes the HTML of an article, and use it in `Article.astro`. Check: unit tests for images, tables, code and diagrams; the feeds are identical to those of `main` except for their categories.
- [ ] 2.3 Measure the real file in the test "does not enlarge its images". Check: it fails with a 360-pixel file shown at 400 pixels.

## 3. Pages

- [ ] 3.1 Extract `Masthead.astro` and use it on the home page. Check: screenshots of `/` and `/es/` at 412 and 1280 pixels, in both schemes, are identical to those of `main`.
- [ ] 3.2 Use it on the index and the articles, with the approved texts and the tags. Check: the tests of "Portrait on the blog" and "Header art" pass at all their widths.
- [ ] 3.3 Build the compact list with the tags. Check: the tests of "Blog page" and "Compact list of articles" pass, the last one also with twelve repeated entries.
- [ ] 3.4 Record in `tests/contract/text-exceptions.json` the texts of the previous blog page that the approved ones replace. Check: the comparison with the previous blog page passes, with no other exception.
- [ ] 3.5 Add the tag pages, the filter and the language switch between them. Check: the contract tests of "Page of a tag", "Filter by tag", "Tag pages stay out of search" and "Preview of a tag page" pass, and the sitemap and `llms.txt` do not change.
- [ ] 3.6 Add the tag pages to the browser tests of every page (accessibility, 320 pixels, colours, focus, fonts). Check: they appear in the list of tests and pass.
- [ ] 3.7 Add the 301 redirects of the tag URLs to `_redirects`, `Caddyfile` and `redirect-cases.ts`. Check: `pnpm test:container` and `pnpm test:worker` pass, and `dist/_headers` still has 12 rules.

## 4. Article elements

- [ ] 4.1 Turn on Prism and add the colours of the code as tokens. Check: the tests of "Highlighted code" pass with a sample in both schemes.
- [ ] 4.2 Style tables, figures and the areas that scroll. Check: the tests of "Wide content of an article" pass at 320 and 412 pixels, and axe finds nothing in the sample.
- [ ] 4.3 Draw a sample diagram for the tests, with both schemes. Check: the tests of "Diagrams" pass.
- [ ] 4.4 Convert tables to Markdown and keep the language of the code. Check: unit tests with a caption, a `|` and code inside a cell; the Markdown version of the current article only changes in its header.
- [ ] 4.5 Explain in `README.md` how to add an article: tags, images, tables, code and diagrams. Check: following it with a sample article builds, and the sample is not committed.

## 5. Approval of the design

- [ ] 5.1 Measure `/blog/` and `/es/blog/` with Lighthouse, and add the limit of "Main content of the blog appears soon" to `lighthouserc.js`. Ask for the first image earlier only if it is still the largest element. Check: `pnpm test:lighthouse` passes.
- [ ] 5.2 Take screenshots at 412 and 1280 pixels, in light and dark, of the index, the index with twelve entries, a tag page, the article, and an article with a table, code and a diagram. Check: the files exist and the author has their paths.
- [ ] 5.3 **Author:** approve the screenshots. Check: the author says so in the chat. Nothing of groups 3 and 4 is committed before.

## 6. Integration

- [ ] 6.1 Compare the build with the one of `main`. Check: the home pages have the same text, links and metadata, and no URL of `main` is missing.
- [ ] 6.2 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove its entry from `docs/roadmap.md`.
- **Author:** after the publication, open the article in the LinkedIn Post Inspector and check that its preview has not changed.
