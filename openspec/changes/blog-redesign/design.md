# Design

## Context

See `proposal.md` for the motivation. What shapes the solution:

- `PAGES` in `src/domain/routes.ts` means "indexable page". The sitemap, `llms.txt`, the Markdown versions, Lighthouse and most tests go through it.
- `_headers` has 12 of the 100 rules that Cloudflare accepts: 1 for copies, 6 for Markdown versions, 1 for `llms.txt` and 1 for each of the 4 files in `/_astro/`. Every file added to `/_astro/` costs one, because `scripts/asset-headers.ts` cannot use a wildcard (it would also reach the error page).
- The feed uses the HTML that Astro makes from the Markdown of the article, and the Markdown versions are made from the built page.
- `gfm: false` turns off tables too. In the installed parser, GFM is one switch, apart from footnotes: turning it on makes links of the example addresses in the 2016 article.
- On a wide window, the header of the blog already has the empty column of the portrait.

## Goals / Non-Goals

**Goals:** one header for the whole site; adding an article or a tag only touches content and routes; nothing for the reader to download except HTML, CSS, fonts and images.

**Non-Goals:** pagination, indexed tag pages, and drawing diagrams in the build.

## Decisions

### A page per tag, outside `PAGES`
`TAGS` in `routes.ts` holds the paths of each tag in each language, as `PAGES` does. `content/tags.json` holds the names. An article lists the identifiers of its tags, checked by its schema. The language switch and the header take a pair of paths instead of a `PageId`, and `Base.astro` gets a third kind of page: not indexed, but with a description, a preview and the feed.

Alternatives:
- Hiding entries with CSS only (`:has()` and radio buttons): no new URLs, but a filtered list cannot be shared, and it stops working when the list is paginated.
- Tag pages in `PAGES`: each tag would add 2 URLs to the sitemap and to `llms.txt`, 2 Markdown versions and 2 header rules, all with a repeated list.
- A canonical URL from the tag page to `/blog/`: it claims that both are the same page, which stops being true with the second article.

`/blog/web-technologies/`, a category page of the previous site, keeps its redirect to `/blog/`. It must not go to a page that is not indexed.

### One header component
`Masthead.astro` holds the portrait, the art and a slot for the texts. The home page, the index, the tag pages and the articles use it, so they cannot drift apart. The current CSS already places the art from `--width-portrait`, so a smaller portrait in the articles on phones only changes that variable. The portrait is the file that the home page uses.

The home page must not change: this is compared pixel by pixel.

Tags in the header need the colours of the deep area, with a plain background so that nothing crosses their text.

### List entries with a small image
The image goes in the side column (`--width-side`) from 40rem, and in a narrow column next to the title on a phone, with the summary and the tags below at full width. With an image as wide as the screen, each article would fill a phone screen.

This also changes what is worth optimising. The suggestion of Lighthouse, asking for the image earlier, applies while the image is the largest element of the first screen. With a small image it should be a text. Measure first: add `fetchpriority="high"` to the first image only if it is still the largest element. The first three images load normally and the rest are lazy.

### WebP copies made by hand and committed
A script, `scripts/article-images.ts`, writes the copies next to each original in `public/blog/img/`, as `scripts/header-art.ts` does with the art. A test fails if an image of an article has no copy.

| Image | Today | Copy |
|---|---|---|
| Cover, 720 pixels wide | 85 kB | 14 kB, and 7 kB at 360 pixels |
| The four screenshots of the article, together | 88 kB | 46 kB |

These are measured, with quality 80 for covers and near-lossless for screenshots, because they have small text. Screenshots have only one size: a phone needs almost all their pixels.

Alternatives:
- Astro's image service: less code, but its files go to `/_astro/` and each one uses a header rule. An article with five images and two sizes would use 10 of the 88 that are left.
- AVIF: about 25% lighter than WebP, but it needs `<picture>` with a second format, for 2 to 4 kB per image.

The markup is `<img src="original.png" srcset="….webp 360w, ….webp 720w" sizes="…">`. The `src` stays, so the Markdown versions, the structured data and the checks against the previous site do not change.

### Article HTML is completed for the page only
A function in `src/domain/` takes the HTML of the article and adds the `srcset` of its images, and an area that scrolls, with `tabindex="0"`, `role="group"` and a name, around tables, code and diagrams. `Article.astro` prints the result. The feed keeps the plain HTML, because feed readers have their own styles and may not resolve a `srcset`. A plugin of the Markdown processor would change both.

### Tables as HTML in the content
Articles write `<table>` with `<caption>` and `<th scope>`, as they already write their headings and images in HTML. Markdown tables have no caption and would need GFM, with its links. If writing them becomes a burden, GFM can be turned on later.

The converter to Markdown needs a rule for tables: today it leaves one paragraph per cell. The test that renders the Markdown versions needs GFM for the pages that have a table, and there it must treat a link whose text is its own address as plain text, on both sides.

### Prism for the code
Astro includes Shiki and Prism. Shiki writes each colour in a `style` attribute; Prism writes classes. With classes, the colours are design tokens that follow the colour scheme, the HTML is smaller, and the site keeps having no inline styles, which a test checks. Shiki recognises languages better, but the ones needed here (TypeScript, JSON, YAML, Bash, CSS) are enough in both.

Long lines scroll instead of wrapping: a wrapped command or YAML file is easy to misread.

### Diagrams as SVG files
Each diagram is a committed SVG file, shown with `<img>` inside a `<figure>`. It has its own light and dark colours in a `prefers-color-scheme` rule, which also applies inside an image. It is shown at its natural size and scrolls if it does not fit. Drawing it vertically, at most 640 units wide, avoids scrolling on most screens.

Alternatives: Mermaid needs JavaScript in the page or a browser in the build. An SVG inside the HTML would put its loose texts in the Markdown version and in the feed.

### Testing what no article has yet
No published article has tables, highlighted code or diagrams, and only one article exists. A test page must not be published. So:
- The order, the filter and the completed HTML are pure functions with unit tests and several invented articles.
- The browser tests open the real article and replace its text with a sample, made with the same Markdown processor and the same functions, before the browser receives it. The list is tested with repeated entries in the same way.

The author sees the same samples in the screenshots.

## Risks / Trade-offs

- [Tag URLs are permanent] → Few tags, approved by the author. Removing one needs a 301.
- [The image tests read `naturalWidth`, which with `srcset` depends on `sizes` and not on the file] → "Images are not enlarged" must measure the file that the browser chose (`currentSrc`). Otherwise the test would pass without checking anything.
- [The test of the keyboard focus counts one Tab press per link] → Browsers also stop at areas that scroll. The test must expect those areas in their place, not ignore them.
- [Tests that read the images and links of the whole article now find the portrait and the tags] → They must look at the text of the article, with the same recorded lists as today.
- [The portrait repeats on every page] → The author decides with the screenshots.
- [Browsers check the WebP files again on each visit, because they have no fingerprint] → The answer is a short 304, as with today's images.
- [The time limit of 1.2 s could vary in CI] → It is the median of three runs with simulated throttling. If it fails without a cause in the page, stop and report instead of raising it.

## Migration Plan

It is published like any other change. Going back means reverting it, but once published the tag URLs need a 301 to `/blog/`.
