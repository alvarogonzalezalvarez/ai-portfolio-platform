# Proposal

## Why

When somebody shares a link to the site on LinkedIn, X or a chat, the preview shows an old picture of the author, of 200 × 200 or 111 × 187 pixels. The migration kept those pictures on purpose, to match the previous site. The new design is now on the domain, and the preview is the first thing that many visitors see of it.

LinkedIn asks for at least 1200 × 627 pixels, so today's pictures cannot fill a large card.

## What Changes

- Two pictures of 1200 × 630 pixels, one in English and one in Spanish, in the style of the page headers: deep turquoise, the art of lines that turn into code, the portrait, the name, the job title, the speciality and the domain.
- The home page and the blog index of each language use the picture of that language, both for Open Graph and for X.
- Their X card changes from `summary` (small square) to `summary_large_image`.
- They also declare the size of the picture and a text that describes it, for people who use a screen reader.

Not included:

- Articles, which keep their own picture and card.
- The visible pages, the favicon, the portrait of the structured data, and the titles and descriptions of the previews.
- The old pictures, which stay at their URLs as the URL contract requires.
- The names of the `twitter:*` tags. X still reads those names and has no others.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-metadata`: the home pages and blog indexes no longer have to match the preview pictures of the previous site. They get their own, with a minimum size, a description and a large card.

## Impact

- **Files:** two new pictures in `public/images/`, at new URLs.
- **Code:** `src/domain/preview.ts`, `src/layouts/Base.astro`, `Home.astro`, `Blog.astro`, and `scripts/header-art.ts`, which draws the pictures by hand and not in the build.
- **Tests:** `tests/contract/pages.test.ts`. The comparison with the previous site stays for the article, and for the X account of every page.
- **Visitors:** nothing changes on the pages. Services that already stored a preview may show the old one for some time.
- **Dependencies:** none.

## For the author to approve

### Facts and texts

All of them are already on the site:

| | English | Spanish |
|---|---|---|
| Name | Álvaro González | Álvaro González |
| Job title | Software Architect | Software Architect |
| Speciality | Web & Agentic AI | Web e IA agéntica |
| Domain | alvarogonzalezalvarez.com | alvarogonzalezalvarez.com |
| Description for screen readers | Portrait of Álvaro González, Software Architect: Web & Agentic AI | Retrato de Álvaro González, Software Architect: Web e IA agéntica |

### Assumptions

1. The portrait can appear in the previews, because it is already public on the home page.
2. The blog index shares the picture of the home page. A picture of its own would only change one line of text.
3. The final drawing needs the approval of the author, who sees both pictures before the pull request is opened.
