# Proposal

## Why

AI assistants and agents read web pages on request, and HTML makes them spend tokens on navigation and markup. A Markdown version of each page, and an `llms.txt` that lists them, give the same content in the form those clients handle best. This is step 2 of phase 1 in `docs/roadmap.md`, and it comes before the domain switch so that the new URLs are stable from the first day.

What it does not do: Google states that it does not need Markdown or `llms.txt` to show a page in Search, AI features included. The benefit is for agents that fetch the site, not for ranking.

## What Changes

- **Markdown version of every indexable page**, at the URL of the page followed by `index.md`: `/index.md`, `/es/index.md`, `/blog/index.md`, `/es/blog/index.md` and the article in both languages. It has the main content of the page, without header, navigation or footer.
- **`/llms.txt`**, in the format of [llmstxt.org](https://llmstxt.org/) v2.1: who the author is, how the site is organized, and a link to each Markdown version with its description.
- **Discovery**: each page declares its Markdown version and `llms.txt` with `<link>` elements. Nothing changes in what a visitor sees.
- **Search engines**: each Markdown version names its HTML page as canonical in an HTTP header, so that it does not compete with it.

Out of scope:

- Answering `Accept: text/markdown` at the URL of the page. It needs Worker code, and today both Workers only serve files.
- `llms-full.txt`, which is not part of the format. The whole site is six short pages.
- Changes to the texts, the visible design, `robots.txt` or the sitemap.

## Capabilities

### New Capabilities

- `ai-output`: the versions of the content made for AI clients, how they are found and how they relate to the HTML pages.

### Modified Capabilities

None. The existing requirements already cover the new files: the sitemap lists only pages, only the error page asks not to be indexed, copies on `workers.dev` are not indexed, and every host gives the same answers.

## Impact

- Code: `src/`, `astro.config.ts`, `public/_headers`, `Caddyfile`, `tests/`.
- Dependencies: `turndown` (HTML to Markdown) at build time, and `satteri` (Markdown to HTML) in the tests. `satteri` is already installed, because Astro uses it. Nothing is sent to the browser.
- Public URLs: seven new ones, which from then on are kept like any other.
- Domain, DNS and Cloudflare settings: none.

## Approved by the author

The author approved this proposal, with the facts, text and assumptions below, on 2026-12-23. They confirmed assumption 2, one `llms.txt` for both languages, after asking about it.

### Facts about the author

No new fact. `llms.txt` reuses texts that are already published:

| Part | Text | Source |
|---|---|---|
| Title | Álvaro González Álvarez | `content/person.json` |
| Summary | "Software Engineer from Jerez de la Frontera (Spain) with extensive experience working with Java EE, JavaScript and WebSphere Commerce, and interested in both Front End and Back End Web Development" | Introduction of the English home page |
| Link names and notes | Title and meta description of each page | `content/` |

These texts are the ones of the previous site, so they are as outdated as the home page. The CV and text update will change both at once.

### New text

One paragraph in `llms.txt`, after the summary:

> Personal website, resume and technical blog. Every page exists in English and Spanish, and the links below lead to its Markdown version. To cite a page, use its address without `index.md`.

### Assumptions

1. **The email address appears in the Markdown version of the home pages**, because it is already public in their contact section.
2. **One `llms.txt` for both languages**, written in English, with a section for the pages of each language. *Alternative:* a second one at `/es/llms.txt`, which the format allows, but the site has three pages per language.
3. **The Markdown versions can be crawled and are not marked `noindex`.** The canonical header tells search engines which version to show.
4. **No visible link to the Markdown versions.** The visual design step can add one.
