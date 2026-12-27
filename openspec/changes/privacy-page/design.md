# Design

## Context

`PAGES` in `src/domain/routes.ts` drives the sitemap, the language alternates, the Markdown versions, `llms.txt` and most of the tests, so a page added there gets all of them. The redirects and the canonical headers are written by hand in `public/_redirects`, `public/_headers` and `Caddyfile`, and tests fail if a page is missing from them.

Every indexable page uses `SiteFooter.astro`, in a short form on the home pages. The error page has no footer.

## Goals / Non-Goals

**Goals:** a page like the others, without new styles or components where the existing ones serve, and texts that can be changed in one file per language.

**Non-Goals:** a general type of page for legal texts. There is only one.

## Decisions

### Texts in Markdown, in a collection of their own
`content/pages/privacy/{en,es}.md`, with the title, description, heading, introduction and date in the YAML block, and the sections as Markdown. They have links and a list in the middle of paragraphs, which the YAML of the other pages cannot hold well.

The HTML goes through `completeArticle`, which already makes the links to other websites open in a new tab with their notice. Rejected: writing HTML in the content, where each link would need its attributes by hand.

Rejected: one more article of the blog. It would be in the list, the feeds and the filter, with a cover and comments.

### Look
The header is the one of the blog page: `Masthead`, with the portrait and the art, the introduction and the date. The texts go below in one column that starts where those of the header do, with the width and the headings of the articles. The first element is a heading, so the rule for the capital letter of the articles does not apply to it.

Rejected: the plain header of the error page. The tests of the header go through every page of `PAGES`, and an exception there would be more code than using the common header.

The link preview uses the picture of the author that the home and blog pages share. There is no structured data, as on the blog page.

### Link in the footer
One more item of the list of `SiteFooter.astro`, in both of its forms, with its name in `src/i18n/ui.ts`. On the error page, a paragraph after the link to the home page of each language.

### The check on the services
A contract test collects the `https://` addresses in the scripts of the built pages, inline or in files, leaves out the site itself, and looks up each host in a short list in the test: `giscus.app` is "giscus". A host that is not in the list, or whose name is not on both pages, fails. The change `web-analytics` will have to add `static.cloudflareinsights.com` as "Cloudflare Web Analytics", which the page already names.

It does not see what those services contact in turn, such as the pictures that giscus takes from GitHub. The page names GitHub, and another scenario checks it.

## Risks / Trade-offs

- [The texts have not had a legal review] → Stated in the proposal. They cover each point of article 13 of the GDPR that applies, and the author approves them.
- [Cloudflare, giscus or GitHub change what they do, and the page becomes false without any check noticing] → What cannot be checked is written as what each service says, with a link to its policy. The date tells when it was last read.
- [The policy of giscus does not say where it processes data] → The page does not say it either, and names only Cloudflare and GitHub as outside the European Union.
- [The page announces the analytics before they work] → Accepted for a short time. See "Publishing" in `proposal.md`.
- [One more link in the footer breaks its rows on a phone] → The browser tests already check at 320, 412 and 1280 pixels that each row is centred and nothing is wider than the window.

## Migration Plan

One pull request, published before the one of `web-analytics` or together with it. To go back, revert it, unless the analytics are already published. Once indexed, removing the pages needs a 301.
