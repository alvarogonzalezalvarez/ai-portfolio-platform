# Design

## Context

The articles are static pages without any script, made by `src/views/Article.astro`. The Markdown version of a page is made from its `<main>`, and the feeds from the text of the article. No host sends a `Content-Security-Policy`. ADR 0003 explains why giscus and what running its script means; `proposal.md` has the scope.

Read on 2026-12-27 in the published `client.js` of giscus and its documentation:

- It creates the frame inside the element with the class `giscus`, if there is one, and adds a small stylesheet to the page.
- `data-loading="lazy"` delays only the frame. The script and the stylesheet are requested at once.
- After a reader signs in, the service returns to the page with the session in the `giscus` parameter. The script stores it and removes it from the URL. If the element has an `id`, the reader returns to it.
- The title of the frame is always "Comments", in English.

## Goals / Non-Goals

**Goals:** keep the article free of third parties until the comments are near, and keep all that is specific to giscus in one component and one script, so that it is easy to replace.

**Non-Goals:** a content security policy, and restyling the inside of the frame.

## Decisions

### A section outside `<main>`
The section goes between `</main>` and the footer, as a `<section>` named by its heading, which makes it a landmark. The Markdown versions, defined as the main content of the page, stay the same without code to exclude it. Inside `<article>` it would need that code. The section uses `area ruled reading`, as the link to the home page does, so it gets the width and the line of the other blocks.

### A script of our own decides when
`src/client/comments.ts`, imported by the `<script>` of `src/components/Comments.astro`, watches the section with an `IntersectionObserver` whose `rootMargin` at the bottom is the height of the window in pixels, set again when the window is resized. Not `100%`: the standard makes it a part of the width, and Chromium of the height. When it is reached, it stops watching and adds the script of giscus. Astro processes the file, so it is typed and linted like the rest.

With the `giscus` parameter in the URL it loads at once. Otherwise a session that lasts a year would stay in the address bar, where it can be copied or shared, until the reader scrolled.

When the script of giscus has loaded, ours sets the title of the frame to the title of the section.

Rejected: only `data-loading="lazy"`, which contacts giscus on every visit; and building the frame without `client.js`, which avoids foreign code but means copying its handling of the session, which is not documented.

### Settings of giscus
They are data in `src/domain/comments.ts`, and the component writes them in the HTML as attributes, so the contract tests can read them without a browser.

| Attribute | Value | Reason |
|---|---|---|
| `data-repo`, `data-repo-id` | this repository | public, and already the home of the project |
| `data-category`, `data-category-id` | `Comments` | "Announcement" format: only the author and giscus open threads |
| `data-mapping` | `specific` | the other modes use the URL or the title, which differ by language |
| `data-term` | English path of the article, without slashes at the ends | the same in both languages, readable on GitHub, and it never changes without a 301 |
| `data-strict` | `1` | finds the thread by an exact match, not by a similar title |
| `data-theme` | `preferred_color_scheme` | the site has no control for the scheme |
| `data-lang` | language of the page | giscus has both |
| `data-reactions-enabled` | `1` | |
| `data-emit-metadata` | `0` | nothing reads it |
| `data-input-position` | `top` | the box is in view on arrival |

The meta element `giscus:backlink` has the English canonical URL. Without it, a new thread would link to whichever version got the first comment.

### Tests do not contact giscus
The browser tests answer `https://giscus.app/**` with a small stand-in that creates a frame, and block any other foreign host. A real answer would make CI depend on an external service, and could write in the real threads. The tests that go through a whole page with the Tab key need the stand-in too, because reaching the end loads the comments. The real service is checked by the author on the preview.

"ships no client-side JavaScript" becomes two checks: no script on pages that are not articles, and exactly the one of the comments on those that are.

## Risks / Trade-offs

- [giscus stops, changes or is attacked] → The link to GitHub does not depend on it, and the comments are in the repository of the author. Removing the component removes the risk.
- [The published script has no version, so its integrity cannot be pinned with a hash] → Accepted in ADR 0003.
- [A comment written on the preview is a real one, since it has the same threads] → Useful for the check before the merge. The author deletes it on GitHub.
- [Lighthouse takes a screenshot of the full page, which can load the comments and lower a score] → The task on Lighthouse checks it. The minimums do not change.
- [Spam] → A GitHub account is needed, and the author moderates in Discussions.
- [The path of an article changes some day] → Its thread has to be renamed, together with the hash that giscus writes in it, or the term kept as it was.

## Migration Plan

The three steps of the author in `proposal.md` come first: without them there are no identifiers and giscus shows an error. Then one pull request. To go back, revert it: the comments stay in Discussions.
