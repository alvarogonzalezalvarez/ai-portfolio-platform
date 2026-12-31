# Design

## Context

- `Home.astro` is made of `section` elements with the classes `area split`. `ruled` draws a line above an area with the same background as the one before.
- The collection `projects` (`content/projects.json`) holds the work for clients. Collections have no order of their own, so each of its entries has an `order` field.
- The menu is `SiteHeader.astro`. It stays at the top, and `--space-menu` in `tokens.css` reserves its height when the page jumps to a section: `8rem` for three lines, `6rem` from `22rem` wide for two, `4rem` from `40rem` for one.

The menu was measured in Chromium on the built pages, with the new link and the new names added:

| Links | Gap of today, 24 px | Gap of 16 px |
|---|---|---|
| English | 3 lines from 320 px, 2 from 391, 1 from 675 | 3 from 320, 2 from 367, 1 from 559 |
| Spanish | **4 lines from 320 px**, 3 from 332, 2 from 380, 1 from 696 | 3 from 320, 2 from 356, 1 from 580 |

These are the widths with the languages one below the other under 640 pixels, and side by side from there, as today. No case scrolls sideways or covers the title of a section, but with the gap of today the menu takes four lines on the narrowest phones in Spanish, and is higher than its reserved space at several widths.

## Goals / Non-Goals

**Goals:** a project is one entry of one file; the work for clients and the personal projects cannot be mixed up in the code either; the future page of projects can use the same data without moving it.

**Non-Goals:** a component, a limit or a "featured" field for that page. It does not exist yet, and each is a small step when it does.

## Decisions

### One file, `content/personal-projects.json`
An array, one object for each project:

```json
{
  "id": "governed-cache-invalidation",
  "name": { "en": "…" },
  "text": { "en": "…", "es": "…" },
  "keywords": ["MCP", "Evals"],
  "repository": "https://…",
  "demo": { "url": "https://…", "inSpanish": false },
  "article": "repository"
}
```

`demo` and `article` are optional. `keywords` holds technologies and practices, which is why it is not called `technologies`. `name.es` is optional too: without it, the page in Spanish shows the English name with `lang="en"` on its heading, so that a screen reader pronounces it well. `inSpanish` is required in a demo, so that nobody forgets it: when it is false, the link in Spanish says "Demo (en inglés)". A fixed text would be wrong with the first demo in Spanish. `article` is one of `ARTICLE_IDS`, so an unknown one fails the build and the address comes from `PAGES`, in the language of the page. One file for each language, as in the resume, would repeat the links and keywords and could disagree.

### The order comes from the file
The author asked for the order of the file, so an `order` field would be a second truth to keep up to date. The `file` loader of Astro accepts a `parser`: it reads the array and adds the position of each entry as `order`, and `getPersonalProjects()` in `src/content.ts` sorts by it. Astro only warns about a repeated `id` and drops an entry, but the contract test that compares the page with the file notices.

### Markup in `Home.astro`
A `section` with the identifier `personal-projects` and the classes `area split ruled`, between about and latest article, whose `area-content text` holds an `article` for each project: the name (`h3`), the text (`p`), the keywords (`ul.tags`, as in the resume) and the links (`ul.inline`). The converter to Markdown already keeps two lists in a row apart. It was tried with this markup.

The name is not a link: with up to three destinations, none is the obvious one. Each link has an `aria-label` with its visible text first and then the project ("Repository: This website"). An attribute cannot mark a part of its text as English, so the name of the demo inside the label in Spanish is not marked; its heading is. `linkAttributes` opens the repository and the demo in a new tab, also the demo, because its subdomain is another host, and the article in the same one.

The panels of the work for clients are not reused: they are made for a picture and one link, and looking alike is what this change avoids. The only new style expected is a separation between projects, with the existing tokens.

The names of the links go in `src/i18n/ui.ts` and not in the content files of the home pages, because the test "shows every text of its content files" would fail on the day when no project has a demo.

### The code calls the work for clients `works`
The collection, its file (`content/works.json`), `getWorks()`, the style class and the keys `nav.works` and `works.heading` change their name. Otherwise `nav.projects` would hold "Trabajos" next to a `nav.personalProjects` with "Proyectos". Nothing of it is visible. The identifier `portfolio` and the folder of the images do not change, because they are public addresses.

### The menu
- The gap between its links is `--space-medium` (16 px) below `44rem`, and `--space-page` (24 px) from there, where the longest menu, the Spanish one, needs 696 of the 704 pixels.
- The languages go side by side from `44rem` instead of `40rem`. Otherwise the Spanish menu would need two lines from 640 to 647 pixels. The headers of the other pages share this rule, so between 640 and 703 pixels they show the languages one below the other, as they already do below 640.
- `--space-menu` changes at `23rem` and `44rem` instead of `22rem` and `40rem`.

Measured with the three changes together, at every width from 320 to 1280 pixels: at most three lines below 368 pixels, two below 580 and one from there, in both languages, and the menu is never higher than its reserved space.

Rejected: a button that opens the menu needs JavaScript or hides the links, and shorter names would not be the ones that the author asked for.

### The page of projects, later
Nothing here has to be undone for it: it can read the same collection, the home pages can show the first entries of the file, and the section has room for a link after the projects, as the latest article has. The identifier `#personal-projects` does not clash with `/projects/` or `/es/proyectos/`.

### Tests that assume today's page
- `tests/contract/home.test.ts`: `SECTIONS`, `headings`, `navigation` and the list of identifiers. The test of the works finds the projects in the recorded texts of the previous site by `home.headings[3]`. That recorded heading does not change, so the old text must stay in the test as a value of its own.
- `tests/browser/layout.spec.ts`: `MENU_SECTIONS` and `SECTIONS`, and the widths of "keeps the menu at hand", which are the ones around each change of `--space-menu`: 320, 367, 368, 412, 703, 704 and 1280.
- `tests/browser/design.spec.ts`: "has the background of each section".

## Risks / Trade-offs

- [The resume starts lower with each project] → Accepted for now: the projects are short, the menu leads to the resume, and the roadmap has the page that will limit them.
- [A saved link in Spanish called "Proyectos"] → It led to `#portfolio`, which still shows the same work.
- [The text of the demo depends on its live model staying on] → The author knows it, and changes the text if that model is turned off for good.

## Migration Plan

One pull request. To go back, revert it: no address changes.
