# Proposal

## Why

The blog still looks like a migrated page. Its header is a poor relative of the one on the home page, its list was made for a single article, and there is no way to find articles by topic. Its images are also the heaviest part of its pages: on a phone, the main content of `/blog/` takes 1.7 s to appear, against 0.6 s on the home page.

The next article is a long technical one, with diagrams, tables and code. The blog has to be ready for it.

## What Changes

- **Header:** the blog index, the tag pages and the articles get the composition of the home page: the portrait inside the art, a heading and an introduction. On a phone they show the code next to the portrait, where today there is only a flat colour.
- **List:** compact entries, newest first, with a small image, the date, the title, the summary and the tags of each article.
- **Several tags per article:** today each article has exactly one. The tags of the site live in one list, with a name and an address in each language.
- **Filter by tag:** one page per tag and language, such as `/blog/tags/cloudflare/` and `/es/blog/tags/cloudflare/`. It works without JavaScript and can be shared. **These addresses are permanent.**
- **Lighter images:** browsers get WebP copies of the article images, in a suitable size. The current files stay at their URLs, and link previews and feeds keep using them.
- **Article elements:** tables, highlighted code and diagrams that can be read on a phone and in both colour schemes, without JavaScript.

### Tag pages are not indexed yet

With one article, every tag page would repeat the blog index. They ask not to be indexed, so they are not in the sitemap or in `llms.txt`, have no Markdown version and use none of the 100 rules of `_headers`. They keep a link preview, because they are made to be shared. Letting search engines index them later is a small change; taking back a thin page that they already indexed is not.

### What can wait

- **Pagination**, until the index has about 20 articles. A compact entry with a lazy image is cheap.
- **Indexing the tag pages**, until a tag has at least three articles and an introduction of its own.
- A page that lists all tags: the filter of the index already does. `/blog/tags/` answers 404.
- A feed for each tag, and a search.

Not included: the technical article, comments, and the titles and descriptions of the blog in search results.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: the list shows tags and can be filtered by them, articles have several tags and lighter images, and tables, code and diagrams have rules. The feed can give several categories.
- `seo-metadata`: an article declares all its tags, tag pages are the second kind of page that is not indexed, and the `h1` of `/blog/` no longer has to match the previous site.
- `visual-design`: blog pages show the portrait, and the art also on phones.
- `page-quality`: a limit for how long the main content of the blog index takes to appear.
- `ai-output`: the Markdown versions keep tables as tables.

## Impact

- **URLs:** two new ones per tag. None is moved or removed.
- **Content:** `content/tags.json` is new; `tag` becomes `tags` in the articles; the texts of `content/pages/blog/` change.
- **Code:** `src/views/`, `src/components/`, `src/layouts/Base.astro`, `src/domain/`, `src/styles/`, new pages below `src/pages/`, and a script run by hand that writes the WebP files.
- **Hosting:** 301 redirects for the variants of the tag URLs, in `public/_redirects` and `Caddyfile`. `_headers` stays at 12 rules.
- **Dependencies:** none. The highlighter comes with Astro, and `sharp` is already installed.
- **Decision record:** none. The stack does not change.

## For the author to approve

Nothing below is decided. The implementation needs an answer to each point.

### 1. Tags of the 2016 article — PENDING

| Tag in English | Tag in Spanish | End of the address | Reason |
|---|---|---|---|
| Web Technologies | Tecnologías Web | `web-technologies` / `tecnologias-web` | The current one. It keeps the category that feed subscribers already have |
| Cloudflare | Cloudflare | `cloudflare` | Main subject. The next article could share it |
| GitHub Pages | GitHub Pages | `github-pages` | Main subject |

The order matters: the first tag is the category that the English feed already had. Without "Web Technologies" in first place, the requirement "Blog feed" has to change.

Left out: "Google Domains" and "DNS". Each tag creates two permanent addresses, so it is better to start with few and add more when there are articles for them.

### 2. Texts of the header and the list — PENDING

| Text | English | Spanish |
|---|---|---|
| Heading (`h1`) of the index | Álvaro González's Blog | El blog de Álvaro González |
| Introduction | Articles on web development, software architecture and AI-assisted engineering. | Artículos sobre desarrollo web, arquitectura de software e ingeniería asistida por IA. |
| Title of the list | Articles | Artículos |
| Heading (`h1`) of a tag page | Articles about Cloudflare | Artículos sobre Cloudflare |
| Description of a tag page | Articles by Álvaro González Álvarez about Cloudflare. | Artículos de Álvaro González Álvarez sobre Cloudflare. |
| Filter | Filter by tag · All | Filtrar por etiqueta · Todos |

- The heading replaces "Álvaro González" with "Web Development and Programming Blog" below it. Next to the portrait, the name alone would make the page look like the home page.
- The introduction announces AI-assisted engineering, which no article covers until the next one is published.

### 3. Assumptions

1. The portrait can appear on every blog page. It is already public on the home page.
2. The title and description of `/blog/` in search results stay as they are, although they still name Java, JavaScript and WebSphere Commerce. Changing them affects search, so it deserves its own decision.
3. An article shows the portrait but not its own cover image, as today.
4. The final design needs the approval of the author, who sees it on a phone and on a desktop before it is committed.
