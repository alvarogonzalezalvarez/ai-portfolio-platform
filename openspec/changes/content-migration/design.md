# Design

## Context

See `proposal.md` for the motivation. What shapes the approach:

- `src/domain/routes.ts` is the only list of pages. The sitemap, alternates, contract tests, axe and Lighthouse all read it, and it assumes that each page exists in both languages.
- `public/_redirects` and `Caddyfile` declare the same redirects, checked by one table in `tests/contract/redirect-cases.ts`. Workers answers a missing slash or an `index.html` with a 307 unless a rule says otherwise.
- `tests/contract/html.test.ts` rejects any client-side JavaScript.
- The current HTML of the site is the source of the texts. Three repositories publish it: `alvarogonzalezalvarez.github.io`, `es` and `blog` (branch `gh-pages`). No other repository of the author publishes pages under the domain (checked on 2026-12-23).

## Goals / Non-Goals

**Goals:**

- Prove by script that no text was lost, instead of comparing pages by eye.
- Adding a second article later needs only a content file and its route.

**Non-Goals:**

- Categories, tags, pagination or article translations.
- Final visual design, which is step 4 of the roadmap. The layout uses the existing tokens and must only be readable, accessible and fit 320 pixels.

## Decisions

### Recorded texts come first
Before any page is written, a one-off script reads the live pages and records them in `tests/contract/`: the text blocks of each page in order, its metadata, and the feed data. Only the recorded files are committed. The tests compare them with `dist/` after normalizing white space, typographic quotes and the `#` characters of the broken headings. A short list next to them holds each removed or replaced text with its reason. *Alternative:* fetch the live site in the tests. They would depend on the network, and stop working after the domain switch.

### Routes allow a missing language
`PAGES` keeps its shape, but `es` becomes optional, and one function returns the languages of a page. The article is one more entry with its literal path, so Playwright and Lighthouse still read the list without Astro. A contract test already compares the list with the built files, which catches an article without a route.

### Content by kind
- `content/pages/home/{en,es}.md`: the short texts stay in the front matter, which gains the texts of each section.
- `content/resume/{en,es}.json` or an equivalent collection: jobs, certification, education and skills, as structured data with a Zod schema. Step 6 of the roadmap will edit these.
- `content/projects.json`: name, link, image and a type translated per language.
- `content/articles/*.md`: Markdown with title, description, date, tag and image.
- `content/person.json`: gains the email address. It is shown on the page but not added to the JSON-LD, which stays as it is.

### Images are copied to `public/` unmodified
Same path, same bytes, so image search and links from outside keep working. Pages use these files directly, with `width`, `height` and lazy loading below the first screen. In Markdown, images are written as `<img>` so that they can carry their size. Purely decorative images of the old design are served but not used. *Alternative:* `astro:assets`. It would make smaller files, but under new URLs, next to the ones that must stay anyway.

### The feed is our own endpoint
`src/pages/blog/feed.xml.ts`, like the sitemap. It takes the HTML that Astro renders for each article, makes its URLs absolute and escapes it. `lastBuildDate` is the date of the newest article, because a build date would change the output, and the build id, on every run. *Alternative:* `@astrojs/rss`. It is a dependency for about thirty lines, and the content still has to be rendered and made absolute.

### Redirects are listed one by one
Each retired page needs three exact rules (slash, no slash, `index.html`). *Alternative:* `/blog/java/*`. It is shorter, but turns unknown URLs below it into a 301 instead of a 404. In Caddy, one regular expression covers the six retired pages.

### The article keeps the `Article` type
The previous site used `Article` in microdata. The JSON-LD builder in `src/domain/jsonld.ts` shares the `Person` and `WebSite` nodes between the home page and the article. The publisher, which today is an `Organization` with the author's name, is left out: it is not an organization, and Google does not require one.

### Code blocks without syntax colours
The article has one code block, with a domain name in it. Astro's highlighter is turned off, because it adds inline colours that do not follow the light and dark schemes.

### Binary files in the HTTP contract
The suite compares bodies as text, which can hide a difference in an image. It will compare bytes.

## Risks / Trade-offs

- [The baseline of Search Console is missing, so an indexed URL could be unknown] → The inventory comes from the repositories that build the site, which is complete for files but not for URL variants. The list in `proposal.md` has to be reviewed before the domain switch.
- [The original images are small and not compressed for the web, which can lower the Lighthouse scores] → Give them their size, load them lazily and show them no larger than they are. If a score still fails, stop and report. Do not lower the minimum.
- [Google may treat a 301 from a category to `/blog/` as a soft 404] → Those pages have no content of their own to lose. Search Console will show whether they had traffic.
- [Visitors lose the contact form] → The email link does the same without a third party.
- [Four pages instead of two double the time of Lighthouse in CI] → The `site` job has a limit of 15 minutes. Check its time in the pull request.

## Migration Plan

Merging publishes the content on `workers.dev`, with `noindex`, after the author approves production. The domain does not change. To go back, revert the merge.
