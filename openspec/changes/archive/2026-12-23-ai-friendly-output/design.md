# Design

## Context

See `proposal.md` for the motivation. What shapes the approach:

- The home page is put together in `src/views/Home.astro` from four data sources, and only the article exists as Markdown. Even that source has HTML headings and `<img>` elements in it.
- `src/domain/routes.ts` lists every page, and the contract tests already compare it with `dist/`.
- `astro.config.ts` writes `build.txt`, a fingerprint of every file of `dist/`, when the build ends. The hosts are checked against it.
- Both Workers serve files without code, and `tests/contract/hosting.test.ts` forbids a `main` script. Headers live in `public/_headers` for Workers and in `Caddyfile` for the container.

Observed on 2026-12-23 with local copies:

- `wrangler dev` answers `.md` with `text/markdown; charset=utf-8` and `.txt` with `text/plain; charset=utf-8` without any rule, and applies a `Link` header from `_headers` to one exact path.
- Turndown 7.2.5 converts the `<main>` of the English home page, blog page and article correctly, with one exception: the project cards, where a link wraps an image and a heading. Its result there is not valid Markdown.

## Goals / Non-Goals

**Goals:**

- The Markdown cannot drift from the page: a new section or a changed text needs no second edit.
- The visual design step can change the HTML freely, and a test tells if the conversion loses something.

**Non-Goals:**

- Markdown versions in `pnpm dev`. They exist after `pnpm build`.
- A general HTML converter. It only has to handle what this site uses.

## Decisions

### Convert the built HTML
When the build ends, a step reads each page of `PAGES`, takes its `<main>` and writes `index.md` next to its `index.html`. It runs before the build id is computed, in the same hook, so that the fingerprint covers the new files. The conversion is a function in `src/domain/` that takes HTML and returns Markdown, with unit tests.

*Alternatives:*
- Write the Markdown from the content collections. It needs no converter, but every section of the home page would have a second template to keep in step, just before a redesign and a rewrite of the texts.
- Cloudflare's Markdown for Agents. It converts at the edge, but it is a setting of the zone, which only the author can change, and neither the container nor `workers.dev` would have it.

### Turndown, with one rule of our own
It has a single dependency, and handled all the pages except the project cards. The rule for a link that wraps a heading gives the image, then the heading with the link inside. The rendered link stays one, so the comparison with the page holds. Site paths in `href` and `src` become absolute before the conversion, with `absolutizeUrls`, which the feed already uses.

*Alternative:* `rehype-remark`. It works on a syntax tree, but brings dozens of packages for the same result.

### Test with a different parser
The contract tests render each Markdown version with `satteri`, the parser that Astro uses, and compare the result with the `<main>` of the page: `textBlocks` for texts, plus headings, links, images and code. A test that used the converter would repeat its mistakes. `satteri` becomes a direct development dependency at the version already in the lockfile. The YAML block is read with `yaml`, already installed.

GFM stays off, as in the site: the resume and the article show addresses that must not become links.

### `index.md`, not `index.html.md`
The llms.txt format accepts both for a URL without a file name. `index.md` is shorter and is what Cloudflare's own documentation uses.

### Canonical header instead of `noindex`
A Markdown file cannot hold a canonical link, so it goes in the `Link` header, which Google supports for files that are not HTML. `noindex` would be a second and contradictory signal, and an existing requirement keeps it for the error page. Like the redirects, the rules are written one by one in `public/_headers`, and a contract test compares them with `PAGES`, so a page without its rule fails by name. The limit of Workers is 100 rules, and this uses six.

In Caddy, one matcher covers the same six paths. It must not match unknown paths, because the header would then reach the error page.

*Alternative:* one pattern with a placeholder for every `index.md`. It is shorter, but the home page needs its own rule anyway, and it is harder to test.

### `llms.txt` is an endpoint
`src/pages/llms.txt.ts`, like `robots.txt` and the sitemap, with the text built by a function in `src/domain/`. It uses absolute URLs, so the file still works when someone pastes it into a chat. *Alternative:* a `Base URL:` line with relative links, new in v2.1. Older clients do not know it, and six links gain little.

## Risks / Trade-offs

- [The redesign adds HTML that Turndown handles badly] → The contract tests compare texts, headings, links, images and code of every page, and name what is lost.
- [A search engine shows the Markdown version anyway, because a canonical is a hint] → Search Console will show it after the domain switch. Adding `noindex` later is one header, with a change of the spec.
- [Markdown URLs become public and must be kept] → They derive from the page URL. If a page moves, its Markdown version needs a 301 too.
- [Few clients read `llms.txt` today] → It costs one small file made from existing texts, and nothing depends on it.

## Migration Plan

Merging publishes the files on `workers.dev`, with `noindex` like every copy there. To go back before the domain switch, revert the merge. After it, the seven URLs would need a 301.
