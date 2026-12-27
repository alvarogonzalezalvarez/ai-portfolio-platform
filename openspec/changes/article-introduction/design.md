# Design

## Context

`Article.astro` already reads `description`, and gives `Masthead` its date and tags through the slot. The home and blog pages put `<p class="lead">` in that slot, with its styles in `.masthead .lead`. See `proposal.md` for the reasons and the measured heights.

## Goals / Non-Goals

**Goals:** reuse the introduction that the other pages have.

**Non-Goals:** changing `Masthead`, or the size of the title or the cover.

## Decisions

### A paragraph in the slot
`<p class="lead">{description}</p>` goes first in the slot of `Masthead`. A property of the component would add a second way to do what two pages already do with the slot. The Markdown version is made from the HTML of the page, so it needs no code.

### The cover spans the new row
On a wide window the picture takes three rows of the grid (`grid-area: 1 / 2 / 4 / 3`), and the header of an article will have four texts. Without a change, the cover is centred on the first three and sits too high. For `article > .masthead` the grid gets a fourth row and the cover spans it. The home and blog pages keep their three.

### Tests that assume the current header
- `textOf` in `tests/contract/blog.test.ts` removes the cover and the tags before it compares the 2016 article with the previous site. It also has to remove the introduction, which is an addition of the same kind. The texts of the previous site are still all required, in order.
- "names its author once in its metadata, as in its header" in `tests/contract/seo.test.ts` reads the first paragraph of the header. It has to read the one with the date.

The new requirement has its own tests, so removing the introduction from that comparison leaves nothing unchecked. The contrast of the new text over the art is covered by `tests/browser/art.spec.ts`, which reads every text of the header at seven widths.

## Risks / Trade-offs

- [The article starts about 140 pixels lower on a phone and 160 on a desktop] → Its first lines still fit in a window 900 pixels high. If it is too much, the author can shorten the descriptions.
- [The description is also the text of the search result, so changing one changes both] → It is on purpose: one source of truth.
- [The introduction can become the largest element of the first screen] → It is text in the HTML, with no download of its own. Lighthouse checks it.

## Migration Plan

One pull request. To go back, revert it: no address or content file changes.
