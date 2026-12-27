# Design

## Context

The links to other websites come from four places: `ProfileLinks.astro`, the projects in `Home.astro`, `Comments.astro`, and the text of the articles, which is HTML made from Markdown and passes through `completeArticle` before it reaches the page.

- The feeds take the HTML of an article before `completeArticle`, so what that function adds never reaches them.
- The Markdown versions are made from the `<main>` of the built page, so they would get the notice.

On 2026-12-27 no link to another website of the built site is inside a table.

## Goals / Non-Goals

**Goals:** one definition of what an external link is and of its notice, and a check on the built pages that finds any link that escapes it.

**Non-Goals:** changing the Markdown of the articles, or the links that giscus writes.

## Decisions

### The notice is hidden text inside the link
Each link ends with `<span class="new-tab"> (opens in a new tab)</span>`, with the styles that already hide `.info .separator`. The text becomes part of the name of the link, so a screen reader says it both when moving by links and when reading the text.

Rejected:
- **One hidden text per page, referenced with `aria-describedby`.** It would leave the text of the links untouched, and the Markdown versions and most tests would need no change. But a description is not part of the name: screen readers may leave it out, for example in a list of links or when reading line by line. The notice has no other purpose than being heard.
- **`aria-label` on the link.** It replaces the text, so the two could differ, and translation tools may skip it.

### One module and one component
`src/domain/links.ts` has `isExternal(href)`, which compares the host with the one of `SITE_ORIGIN`, and the function that makes the notice. `ExternalLink.astro` uses them for the three components. `completeArticle` uses them for the links in the text, and receives the notice as it receives the names of the areas. The text is in `src/i18n/ui.ts`, whose type makes a missing translation an error.

In a project card the notice goes after the `<h3>`, not inside it, so that the heading stays the name of the project.

Rejected: rewriting every built page after the build. It would cover all the links at once, but `pnpm dev` would not show it, and it would parse and write again pages that are already finished.

### No `rel` attribute
Current browsers give a link with `target="_blank"` no access to the page that opened it, as if it had `rel="noopener"`. The site already needs newer browsers than the ones that introduced this, because the project cards use `subgrid`. A browser test checks it. `noreferrer` is not used: it would only hide from the other site where the visit comes from.

### The Markdown version removes the notice first
`pageMarkdown` removes the `.new-tab` elements from the parsed page before converting it. The converter ignores `target` already.

### Tests tell the notice apart, and check it on their own
A helper removes from a parsed page only the elements that hold exactly the notice of its language, inside a link to another host. The tests that compare texts with the previous site, the feeds, the Markdown versions or a fixed name use it, and stay as strict for everything else: a wrong notice, or one in the wrong place, is not removed and makes them fail. The new contract test checks that every external link has its notice, so the helper cannot hide that one is missing.

## Risks / Trade-offs

- [The back button does not return from another website] → It is the consequence of the request, and the notice warns those who cannot see the new tab. Sighted readers get no warning, since the author wants no icon.
- [A hidden element with `position: absolute` inside a table that scrolls can widen the page] → `.scroll` becomes the containing block with `position: relative`, and a browser test uses a sample with such a link.
- [The notice is repeated in an article with many links] → Accepted: each link has to say it. The longest article has 24 external links on its page, footer included.
- [A reader who copies text may copy the notice, depending on the browser] → `user-select: none` on the notice.
- [The header art test measures every text of the header, including hidden ones] → It must skip the notice only, not every hidden text.

## Migration Plan

One pull request. To go back, revert it: no address or stored data changes.
