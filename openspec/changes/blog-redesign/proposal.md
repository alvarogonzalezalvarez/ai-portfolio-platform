# Proposal

## Why

The blog still looks like a migrated page. Its header is a poor relative of the one on the home page, its list was made for a single article, and there is no way to find articles by topic. Its images are also the heaviest part of its pages: on a phone, the main content of `/blog/` takes 1.7 s to appear, against 0.6 s on the home page.

The title and the description of the blog in search results also come from the old site. They name Java, JavaScript and WebSphere Commerce, and do not match the rest of the site.

The next article is a long technical one, with diagrams, tables and code. The blog has to be ready for it.

## What Changes

- **Header:** the blog index and the articles get the composition of the home page: the portrait inside the art, a heading and an introduction. On a phone they show the code next to the portrait, where today there is only a flat colour.
- **List:** compact entries, newest first, with a small image, the date, the title, the summary and the tags of each article.
- **Several tags per article:** today each article has exactly one. The tags of the site live in one list, with a name in each language.
- **Filter by tag:** the reader chooses a tag on the blog page and the list shows only its articles. It happens on the page, without JavaScript and without changing the address.
- **Title and description:** new ones for `/blog/` and `/es/blog/`, in the style of the home page. Link previews, `llms.txt` and the name of the feed follow them.
- **Lighter images:** browsers get WebP copies of the article images, in a suitable size. The current files stay at their URLs, and link previews and feeds keep using them.
- **Article elements:** tables, highlighted code and diagrams that can be read on a phone and in both colour schemes, without JavaScript.

### Why the filter has no addresses of its own

A page per tag would create two permanent addresses for each one. With few articles they would all repeat the blog index, and they would need redirects and exceptions for search engines. Adding those pages later is easy; removing published ones is not. In exchange, a filtered list cannot be shared, and the tags shown in an article are labels, not links.

### What can wait

- **Pagination**, until the index has about 20 articles. A compact entry with a lazy image is cheap. The filter only sees the articles of its page, so pagination and pages for the tags must be decided together.
- A feed for each tag, and a search.

Not included: the technical article, comments, and the title and description of the 2016 article.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: the list shows tags and can be filtered by them, articles have several tags and lighter images, and tables, code and diagrams have rules. The feed can give several categories, and takes the new title of the blog.
- `seo-metadata`: an article declares all its tags, and the blog page gets a title, a description and an `h1` of its own instead of those of the previous site.
- `visual-design`: blog pages show the portrait, and the art also on phones.
- `page-quality`: a limit for how long the main content of the blog index takes to appear.
- `ai-output`: the Markdown versions keep tables as tables.

## Impact

- **URLs:** none is added, moved or removed, except the new image files.
- **Content:** `content/tags.json` is new; `tag` becomes `tags` in the articles; the texts of `content/pages/blog/` change.
- **Code:** `src/views/`, `src/components/`, `src/layouts/Base.astro`, `src/domain/`, `src/styles/`, and a script run by hand that writes the WebP files.
- **Hosting:** nothing changes. `_headers` stays at 12 rules.
- **Search:** results for `/blog/` will show the new title and description after search engines read it again.
- **Dependencies:** none. The highlighter comes with Astro, and `sharp` is already installed.
- **Decision record:** none. The stack does not change.

## For the author to approve

The author chose on 2026-12-26 the filter without addresses, the heading and the subject of the introduction. The implementation needs an answer to what is marked as pending.

### 1. Tags of the 2016 article — PENDING

| Tag in English | Tag in Spanish | Reason |
|---|---|---|
| Web Technologies | Tecnologías Web | The current one. It keeps the category that feed subscribers already have |
| Cloudflare | Cloudflare | Main subject. The next article could share it |
| CDN | CDN | Suggested by the author. The article deals with caching, page rules and the CDN of GitHub, and CDN is already one of the topics of the author on the site |
| GitHub Pages | GitHub Pages | Main subject |

The order matters: the first tag is the category that the English feed already had. Without "Web Technologies" in first place, the requirement "Blog feed" has to change.

### 2. Texts of the blog page

| Text | English | Spanish | State |
|---|---|---|---|
| Heading (`h1`) | Álvaro González | Álvaro González | Chosen by the author |
| Introduction | Blog on web development and architecture, and AI-assisted software engineering. | Blog sobre desarrollo y arquitectura web e ingeniería de software con IA. | PENDING: the text of the author, with "e" in place of the comma, and its translation |
| Title in search results | Álvaro González \| Blog: Web Architecture & AI Engineering | Álvaro González \| Blog: Arquitectura web e ingeniería con IA | PENDING |
| Description in search results | Articles by Álvaro González Álvarez on web development and architecture, and AI-assisted software engineering. | Artículos de Álvaro González Álvarez sobre desarrollo y arquitectura web e ingeniería de software con IA. | PENDING |
| Title of the list | Articles | Artículos | PENDING |
| Filter | Filter by tag · All | Filtrar por etiqueta · Todos | PENDING |

These texts announce AI-assisted engineering, which no article covers until the next one is published.

### 3. Assumptions

1. The portrait can appear on every blog page. It is already public on the home page.
2. The feeds take the new title and description of the blog. Readers identify a feed by its address, so subscribers keep it and see no repeated articles.
3. An article shows the portrait but not its own cover image, as today.
4. The final design needs the approval of the author, who sees it on a phone and on a desktop before it is committed.
