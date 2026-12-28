# Design

## Context

`getArticles(locale)` in `src/content.ts` already returns every article, newest first, and `Blog.astro` draws its list from it. `Home.astro` is made of `section` elements with the classes `area split`, whose styles place the title at the side on a wide window. See `proposal.md` for the reasons.

## Goals / Non-Goals

**Goals:** one source for "newest", shared with the blog page, and a section made of the styles that exist.

**Non-Goals:** a component for articles shared by the two pages, or a setting for the number of articles.

## Decisions

### The first of `getArticles`
The section takes the first article of that list, so the home and blog pages cannot disagree, also when two articles have the same date. A "featured" field in the articles would let the author choose, but somebody would have to keep it up to date. If the list is empty, the build fails with a message.

### Markup in `Home.astro`
A `section` with the identifier `latest-article` and the classes `area split ruled`, whose `area-content text` holds an `article` with the date (`p.byline` with a `time`), the title (`h3` with the link) and the description, and then a paragraph with the link to the blog page. The date goes first, as in the list of the blog.

The `teaser` of the blog page is not reused: its grid reserves a column for the picture, and its tags belong to the filter. Without them, what is left in common is three lines of markup, which do not justify a component.

No new style is expected. If the result needs one, it goes in `global.css` with the existing tokens.

### Texts in the content files
`latest: { heading, all }` in `content/pages/home/*.md` and in the schema, between `about` and `resume`. The existing test "shows every text of its content files" then covers them.

### Tests that assume four sections
- `SECTIONS` and `headings` in `tests/contract/home.test.ts` get the new section. The test of the projects reads its title as `home.headings[2]`, which becomes the fourth heading.
- `SECTIONS` in `tests/browser/layout.spec.ts` serves two purposes: the position of the titles, which has to include the new section, and the links of the menu, which must not. It needs two lists.
- "has the background of each section" in `tests/browser/design.spec.ts` has to check the new one.

## Risks / Trade-offs

- [The resume starts lower] → The section has no picture and one article, and the menu leads to the resume from any place.
- [The date shows when the blog has had no news for long] → Accepted in the proposal. To remove the section, revert the change.
- [The home pages change with each new article] → It is on purpose, and nothing has to be edited.

## Migration Plan

One pull request. To go back, revert it: no address changes.
