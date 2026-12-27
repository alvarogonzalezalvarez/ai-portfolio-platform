# Proposal

## Why

A link to another website takes the reader away from the page, in the middle of an article or of the portfolio. Opening it in a new tab keeps the page where it was. A screen reader user cannot see that a new tab has opened, so the link has to say it.

## What Changes

- **Every link to another website opens in a new tab**, in both languages: public profiles, articles, projects of the portfolio and the link to the comments on GitHub. A link added later follows the same rule, and verification fails if it does not.
- **A notice only for screen readers** at the end of each of those links, in the language of the page. Nothing changes on the screen: no icon and no visible text.
- **No change** to links inside the site, links to a section, or `mailto:` links.
- **No change** to the Markdown versions or the feeds, and no JavaScript.

Not included: the links inside the frame of the comments, which belong to giscus, and a setting for the reader to choose.

## Capabilities

### New Capabilities

- `external-links`: how the links to other websites open, and how they announce it.

### Modified Capabilities

- `ai-output`: "Same content as the page" now leaves the notice out of the Markdown versions. Without this, the spec would require them to have it.
- `blog`: "Migrated article" now allows the notice in the text of the 2016 article, which otherwise has to match the previous site.

## Impact

- **Visitors:** the back button no longer returns from those links, because the page stays open in its own tab. Whoever wants the same tab has no simple way to get it.
- **Search engines and AI crawlers:** the notice is in the HTML, so a crawler may read it as part of the text of the link. Addresses and metadata do not change.
- **Code:** `src/components/ProfileLinks.astro`, `src/components/Comments.astro`, `src/views/Home.astro`, `src/views/Article.astro`, `src/domain/article-html.ts`, `src/domain/markdown.ts`, `src/i18n/ui.ts`, one new component, one new module and the styles.
- **Existing tests:** those that compare the exact text of a link or an article have to tell the notice apart. `design.md` says how, without making them less strict.
- **Dependencies:** none.

## For the author to approve

No fact about the author is needed. These are the assumptions:

1. **Text of the notice:** "(opens in a new tab)" / "(se abre en una pestaña nueva)".
2. **What another website is:** any `http` or `https` address whose host is not `alvarogonzalezalvarez.com`. This includes the repository of this site on GitHub, and would include future demos on a subdomain.
3. **The notice is text inside the link**, so it is read wherever the link is. `design.md` compares it with a description kept outside the text.
