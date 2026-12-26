# Design

## Context

See `proposal.md` for the reasons and `outline.md` for the content. The blog already supports what the article needs: tables, highlighted code, diagrams, several tags and a sorted list. The steps to add an article are in "Adding an article" of `README.md`.

What is new is that there will be two articles. Until now the tests could treat "the blog" and "the 2016 article" as the same thing.

## Goals / Non-Goals

**Goals:** an article whose facts can be checked against the repository, and tests that take the next article without being edited.

**Non-Goals:** new article elements, generating diagrams or figures in the build, and a cover different for each language.

## Decisions

### The outline is approved now, and the text on the preview
The author approves facts, opinions, addresses and structure in this proposal. The full text in two languages is written during the implementation, and the author reads it on the preview of the pull request, as a visitor would see it. Nothing is public until the merge.

*Alternative:* the whole text in the proposal, as `cv-update` did. That was one page of facts. Here, a change in the outline would throw away two long texts.

If the text needs a fact or an opinion that is not in `proposal.md` or `outline.md`, it is left out and listed in the summary.

### Opus writes the article
A specification cannot settle whether a text is good, and `CLAUDE.md` suggests Opus for that case. The code of this change is small, so one session does all of it.

### Identifier `repository`, addresses with the subject
`repository` is the key in `PAGES`, `ARTICLE_IDS` and `content/articles/`. The addresses carry the words that people search for. "Spec-Driven Development" stays in English in the Spanish one, as in the rest of the site.

### Real code, linked at a fixed commit
Each block of code is copied from a file of the repository and followed by a link to that file at commit `9b835c9`, which is already in `main`. Lines can be left out if a comment marks the cut. The files will change later and the article will still be right.

A temporary script outside the repository compares each block with `git show 9b835c9:<path>`. *Alternative:* a permanent test. It would need the full history in CI, which clones only the last commit, to protect a text that does not change.

### One SVG file per diagram and language
`workflow-en.svg`, `workflow-es.svg`, `pipeline-en.svg` and `pipeline-es.svg` in `public/blog/img/`, with the styles of `tests/samples/diagram.svg`. Both languages share the drawing and differ in the texts. They are drawn from top to bottom and at most 640 units wide, so that a phone scrolls little.

### A cover without text
`repository-cover.png`, of 1200 × 630 pixels: the size that fills a large card on LinkedIn, and wider than the 16:9 that the blog needs. It is made once from an SVG with shapes only (a document, a gate and a browser window, in the colours of the site), kept in `design/`. Without letters it needs no font, and one file works for both languages.

### The author tag goes in the article data of the layout
`Base.astro` already receives `article` with the date and the tags. The name of the author joins them, from `content/person.json`, the source of the JSON-LD too. The other pages do not get the tag: they are about the author, and nothing has asked for it there.

### Tests for any number of articles
These places in `tests/contract/blog.test.ts` assume a single article, and fail with two:

| Test | Today | Becomes |
|---|---|---|
| Entry of the list | the only entry | one entry per article, each compared with its own page |
| Items of the feed | exactly one | one per article, in the order of the list, each with its whole text |
| Previous feed | all the items | the item of the 2016 article |
| Tags | a fixed list | the tags of the YAML block of each article; the recorded ones stay for 2016 |
| Copies of the images | the 2016 article | every article. An article whose text has only SVG images is valid |
| Same structure | the 2016 article, without tables | every article, with tables |

The recorded comparisons with the previous site stay as they are, on the 2016 article. No check is removed: before writing the article, the extended tests must pass with the single one.

`tests/contract/redirect-cases.ts` gets the 4 variants of the new URLs. Lighthouse, axe, the widths and the Markdown versions already go through `PAGES`.

## Risks / Trade-offs

- [The text invents or exaggerates something] → Every fact has a source in `outline.md`. The reviewer checks each figure and each case against the repository, and the author reads both versions.
- [Permanent addresses with a title that later changes] → The title can change without touching the address.
- [Figures get old] → The article gives them for one commit, with a link to it.
- [The repository is private when the article is published, and its links fail] → The author confirms it before the merge.
- [A second cover makes the blog page slower than its limit of 1.2 s] → It is shown small and has a copy of 360 pixels. If the limit fails, reduce the cover, not the limit.
- [Prism writes parts of the code in a colour that the sample does not cover, such as those of Markdown] → axe checks the contrast on the real article, in both schemes.
- [The merge happens on another day than the date of the article] → The date is the last thing to be set, and the author is told where to change it.

## Migration Plan

It is published like any other change. Before the merge, going back costs nothing. After it, the addresses are public: removing the article would need a 301 to `/blog/`.
