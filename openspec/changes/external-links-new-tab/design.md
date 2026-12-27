# Design

## Context

The links to other websites come from four places: `ProfileLinks.astro`, the projects in `Home.astro`, `Comments.astro`, and the text of the articles, which is HTML made from Markdown and passes through `completeArticle` before it reaches the page.

- The feeds take the HTML of an article before `completeArticle`, so what that function adds never reaches them.
- The Markdown versions are made from the `<main>` of the built page. The converter writes only the text and the address of a link, not its other attributes.

## Goals / Non-Goals

**Goals:** one definition of what an external link is and of its attributes, and a check on the built pages that finds any link that escapes it.

**Non-Goals:** changing the Markdown of the articles, or the links that giscus writes.

## Decisions

### One hidden text per page, referenced by each link
`Base.astro` writes `<p id="new-tab-notice" hidden>` with the notice, outside `<main>`, and each external link has `aria-describedby="new-tab-notice"`. A description can point to a hidden element. The text of the links does not change, so neither do the Markdown versions, the text of the 2016 article or the tests that compare them. It is on every page that uses the layout, also on one without external links, where nothing points to it: a condition would add code for no gain.

Rejected:
- **Hidden text inside each link.** Screen readers announce it more reliably, because it is part of the name. But crawlers read it as the text of the link, up to 24 times in an article, and the Markdown versions would need code to remove it.
- **Text added with CSS (`::after`).** It keeps the HTML clean and is part of the name, but WCAG lists information added with CSS as a failure (F87) of criterion 1.3.1, level A.
- **`aria-label` on the link.** It replaces the text, so the two could differ.

### One function gives the attributes
`src/domain/links.ts` has a function that receives an address and returns `target` and `aria-describedby` if its host is not the one of `SITE_ORIGIN`, and nothing otherwise. The three components spread them on their `<a>`, and `completeArticle` sets them on the links of the text. The notice is in `src/i18n/ui.ts`, whose type makes a missing translation an error.

Rejected: rewriting every built page after the build. It would cover all the links at once, but `pnpm dev` would not show it, and it would parse and write again pages that are already finished.

### No `rel` attribute
Current browsers give a link with `target="_blank"` no access to the page that opened it, as if it had `rel="noopener"`. The site already needs newer browsers than the ones that introduced this, because the project cards use `subgrid`. A browser test checks it. `noreferrer` is not used: it would only hide from the other site where the visit comes from.

## Risks / Trade-offs

- [The back button does not return from another website] → It is the consequence of the request, and the notice warns those who cannot see the new tab. Sighted readers get no warning, since the author wants no icon.
- [Some screen readers leave out descriptions, for example in a list of links or when reading line by line] → Accepted by the author. The notice is an extra help, not a requirement of WCAG A or AA.
- [The `id` is missing or changes on a page, and the notice is lost in silence] → The contract test resolves the reference of every external link to its text.

## Migration Plan

One pull request. To go back, revert it: no address or stored data changes.
