# Proposal

## Why

A link to another website takes the reader away from the page, in the middle of an article or of the portfolio. Opening it in a new tab keeps the page where it was. A screen reader user cannot see that a new tab has opened, so the link has to say it.

## What Changes

- **Every link to another website opens in a new tab**, in both languages: public profiles, articles, projects of the portfolio and the link to the comments on GitHub. A link added later follows the same rule, and verification fails if it does not.
- **A notice only for screen readers**, in the language of the page, as the description of each of those links. It is written once per page, hidden and outside the main content. Nothing changes on the screen: no icon and no visible text.
- **No change** to links inside the site, links to a section, or `mailto:` links.
- **No change** to the text of the links, the Markdown versions or the feeds, and no JavaScript.

Not included: the links inside the frame of the comments, which belong to giscus, and a setting for the reader to choose.

## Capabilities

### New Capabilities

- `external-links`: how the links to other websites open, and how they announce it.

### Modified Capabilities

None.

## Impact

- **Visitors:** the back button no longer returns from those links, because the page stays open in its own tab. Whoever wants the same tab has no simple way to get it.
- **Search engines and AI crawlers:** the text of every link stays as it is. The notice is in the HTML once, hidden. Addresses and metadata do not change.
- **Accessibility:** a warning of a new tab is not a requirement of WCAG 2.2 levels A or AA. Lighthouse and axe have to pass with the current minimums.
- **Code:** `src/components/ProfileLinks.astro`, `src/components/Comments.astro`, `src/views/Home.astro`, `src/layouts/Base.astro`, `src/domain/article-html.ts`, `src/i18n/ui.ts` and one new module.
- **Dependencies:** none.

## Decided with the author

On 2026-12-27 the author chose to keep the notice out of the text of the links, so that crawlers do not read it there, and accepted that some screen readers may leave it out.

## For the author to approve

No fact about the author is needed. These are the assumptions:

1. **Text of the notice:** "Opens in a new tab" / "Se abre en una pestaña nueva".
2. **What another website is:** any `http` or `https` address whose host is not `alvarogonzalezalvarez.com`. This includes the repository of this site on GitHub, and would include future demos on a subdomain.
