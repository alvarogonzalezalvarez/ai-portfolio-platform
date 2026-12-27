# Design

## Context

`Article.astro` already reads `description`, and gives `Masthead` its date and tags through the slot. The home and blog pages put `<p class="lead">` in that slot, with its styles in `.masthead .lead`. See `proposal.md` for the reasons and the measured heights.

## Goals / Non-Goals

**Goals:** reuse the introduction that the other pages have, and draw the capital letter without touching the text of the articles.

**Non-Goals:** changing `Masthead`, or the size of the title or the cover.

## Decisions

### A paragraph in the slot
`<p class="lead">{description}</p>` goes first in the slot of `Masthead`. A property of the component would add a second way to do what two pages already do with the slot. The Markdown version is made from the HTML of the page, so it needs no code.

### The cover spans the new row
On a wide window the picture takes three rows of the grid (`grid-area: 1 / 2 / 4 / 3`), and the header of an article will have four texts. Without a change, the cover is centred on the first three and sits too high. For `article > .masthead` the grid gets a fourth row and the cover spans it. The home and blog pages keep their three.

### The capital letter is only CSS
`.prose > p:first-child::first-letter` with `initial-letter: 3`. The HTML does not change, so the Markdown versions, the feeds, search engines and screen readers get the same text. A `span` around the letter would split the first word for some of them.

The property aligns the letter with the lines by itself. The older way, a floated letter with a size and margins set by hand, depends on how each browser measures the font. Safari needs `-webkit-initial-letter`. The rule goes inside `@supports`, so a browser with neither shows a normal letter and not a small coloured one.

### Tests that assume the current header
- `textOf` in `tests/contract/blog.test.ts` removes the cover and the tags before it compares the 2016 article with the previous site. It also has to remove the introduction, which is an addition of the same kind. The texts of the previous site are still all required, in order.
- "names its author once in its metadata, as in its header" in `tests/contract/seo.test.ts` reads the first paragraph of the header. It has to read the one with the date.
- "starts its title and its text at the same place" in `tests/browser/layout.spec.ts` expects one paragraph in the header. It has to check both.
- "uses the fonts of the site" in `tests/browser/design.spec.ts` reads the first paragraph of the page, which in an article now has two fonts. It has to read another one, and the first paragraph gets its own check.

The new requirement has its own tests, so removing the introduction from that comparison leaves nothing unchecked. The contrast of the new text over the art is covered by `tests/browser/art.spec.ts`, which reads every text of the header at seven widths.

## Risks / Trade-offs

- [The article starts about 140 pixels lower on a phone and 160 on a desktop] → Its first lines still fit in a window 900 pixels high. If it is too much, the author can shorten the descriptions.
- [The description is also the text of the search result, so changing one changes both] → It is on purpose: one source of truth.
- [Some browsers do not draw the capital letter] → They show the text as before. Only Chromium is installed for the tests, so Safari and Firefox are looked at by hand.
- [The introduction can become the largest element of the first screen] → It is text in the HTML, with no download of its own. Lighthouse checks it.

## Migration Plan

One pull request. To go back, revert it: no address or content file changes.
