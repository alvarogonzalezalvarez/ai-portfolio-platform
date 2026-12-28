# Proposal

## Why

The home pages lead to the blog only through a link in the menu, so a visitor can easily miss it. The about section says that the author applies Spec-Driven Development with Claude Code to this website, and the newest article is the proof of it: it should be one click away from that claim.

## What Changes

- **Latest article:** each home page gets a short section between the about section and the resume. It shows the newest article in the language of the page: its date, its title as a link, its description, and below them a link to the blog page.
- **Always up to date:** the article is chosen by its date when the site is built. Publishing a new one changes the section without editing the home pages.
- **Markdown versions:** those of the home pages get the same section, because they have all the content of their page.

Not included:

- **A list of articles.** There are two, from 2016 and 2026, and together they would make the blog look abandoned. A list of three can replace the section when there are several recent ones.
- **The cover and the tags of the article.** The section goes before the resume and must not compete with it.
- **A new link in the menu.** It already has one to the blog.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: a new requirement, "Latest article", and "Home page sections" has five sections instead of four.
- `visual-design`: "Coloured areas" gives the new section the plain background of the page.

## Impact

- **Visitors:** the resume starts lower, by the height of a title, a date, a description and a link.
- **URLs and search:** no address, title, description or structured data changes. Each home page gains a link to an article.
- **Code:** `src/views/Home.astro`, `src/content.config.ts`, the two files of `content/pages/home/`, the tests of the home pages, and a line of `README.md`.
- **Dependencies and decision records:** none.

## Approved by the author

The author approved these four points on 2026-12-28.

1. **Place:** between the about section and the resume. The resume is long, and few visitors would reach the section below it.
2. **One article**, without cover or tags.
3. **New texts:**

   | Text | English | Spanish |
   |---|---|---|
   | Title of the section | Latest Article | Último Artículo |
   | Link to the blog page | See all articles | Ver todos los artículos |

   The titles have capital letters like those of the other sections, "About Me" and "Sobre Mí".
4. **The date is visible.** If a long time passes without a new article, the section will show it.

The change states no new fact about the author.
