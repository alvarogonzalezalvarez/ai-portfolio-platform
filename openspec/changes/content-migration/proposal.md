# Proposal

## Why

The new site has only the title, description, `h1` and introduction of the current home page. It cannot replace `alvarogonzalezalvarez.com` until it holds the rest of the content under the same URLs, because 37 of the 39 legacy URLs in the inventory are still pending. This is step 2 of phase 1 in `docs/roadmap.md`, and the domain switch depends on it.

## What Changes

- **Home pages** (`/` and `/es/`): add the sections of the current site with their current texts: about, work, certifications, education, skills, projects and contact.
- **Blog**, in English only as it is today: `/blog/`, the 2016 article and `/blog/feed.xml`.
- **Images and favicon**: serve every one at its current URL, unmodified.
- **Redirects** to `/blog/` with a 301: the four category pages and the two posts that only hold Jekyll's sample text.
- **URL variants**: the blog URLs without the final slash or with `index.html` get a 301, `/blog/index.html` included.
- **Metadata**: add the current `og:image`, Twitter card tags and favicon link, and structured data for the article.
- **Legacy inventory**: no URL is left pending, and the pending mark stops being accepted.

Not migrated, because it depends on JavaScript or on a third party: the contact form (it posts to Formspree), Disqus comments, AddThis buttons and the old Google Analytics code. The link to Google+, a service that closed, and `fb:admins` are not migrated either.

Out of scope: new or updated texts (roadmap step 5), Markdown versions and `llms.txt` (step 3), the domain (step 4), and visual design beyond a readable layout.

## Capabilities

### New Capabilities

- `home-page`: which sections and texts the home pages have, and how a visitor contacts the author.
- `blog`: the blog page, its articles, its feed and the blog URLs that were retired.

### Modified Capabilities

- `url-contract`: every page answers its URL variants with a 301, and no legacy URL can be pending.
- `seo-metadata`: link previews gain images and Twitter tags. The favicon, the blog texts and the article data are covered.
- `i18n`: the blog exists only in English, so its pages have no alternates or language switch.

## Impact

- Code: `content/`, `src/`, `public/`, `Caddyfile`, `tests/`.
- Dependencies: none added.
- Production domain: none. The current site stays on GitHub Pages.
- Repository size: about 2.7 MB of images.

## Search Console data: not available yet

Roadmap step 1 is **not done**. On 2026-12-23 the author restored the verification, and Search Console says that the data is being processed and to check again the next day. This proposal therefore relies on the live site and its repositories, not on search data. Step 1 stays in the roadmap.

The change can be implemented and merged without the data, because it does not touch the domain. **The domain switch cannot happen until the data is exported and reviewed.** When it is available, check:

1. **Date range.** Note the first and last day with data. If there are fewer than 16 months, record it, because the baseline is then shorter than planned.
2. **Pages missing from the inventory.** Compare the exported pages, and the indexed URLs of the page indexing report, with `tests/contract/legacy-urls.json`. Look also for `www`, `http` and URLs with parameters. Each new URL must be served or get a 301.
3. **Retired URLs.** See whether the category pages or the two sample posts get clicks or impressions, and for which queries. If one does, reconsider whether `/blog/` is its best target.
4. **Home page queries.** Check that the words that bring visits to `/` and `/es/` are still in the migrated texts, mainly in what this change drops or rewords (assumptions 2 and 3).
5. **The article.** If it gets visits from searches in Spanish, a translation could be worth its own change.
6. **Images.** Export the image search type too, and check that every image with impressions keeps its URL.

A finding that changes a requirement goes back to the author: as an update of this change if it is still open, or as a new change if it is archived.

## Needs approval by the author

### Facts about the author

Read on the live site on 2026-12-23, and copied without changes. Nothing is added.

| Fact | Value on the current site |
|---|---|
| About | Java EE developer since 2008, e-commerce since 2012 |
| Work | atSistemas, Inditex: July 2015 to **present**. atSistemas, Privalia: June 2012 to June 2015. Sadiel (Ayesa): August 2008 to June 2012 |
| Certification | IBM Certified Application Developer, WebSphere Commerce V7.0, May 2014 |
| Education | University of Cádiz, Technical Engineer in Computer Systems, 2004 to 2008 |
| Skills | WebSphere Commerce, Java, Spring MVC, HTML, JavaScript, CSS, SQL |
| Projects | Feina Activa, Haburi, Bershka, Lefties, Massimo Dutti, Oysho, Pull and Bear, Stradivarius, Uterqüe, Zara Home |
| Email | `contact@` on the home pages, `alvaro@` in the blog footer |

### Questions

1. **Is `contact@alvarogonzalezalvarez.com` the address to publish?** By default, it is used on every page, and `alvaro@` is no longer shown.
2. **Are there Disqus comments on the article worth keeping?** They load with JavaScript and were not checked. By default, they are dropped.

### Assumptions

1. **The texts stay as they are, even when outdated.** "Present" at Inditex and the article about Google Domains stay until step 5, so that the effect of the domain switch can be measured on its own.
2. **The contact form becomes an email link**, so the sentence that mentions it has to change:
   - English: "Please feel free to contact me at any time by email. You can also connect with me on social media."
   - Spanish: "Puedes contactar conmigo en cualquier momento por correo electrónico. También puedes visitar cualquiera de mis redes sociales."
3. **Small clean-ups.** The contact details appear once instead of twice, the skill bars become a plain list because their levels have no text, and "Copyright 2018" and "Copyright 2016" lose the year.
4. **The article headings are repaired.** Today they show stray `#` characters because of a formatting error. The words do not change.
5. **The blog stays in English only.** A translation would be new text.
6. **The two sample posts are not migrated.** "Image Animation to Shopping Cart using Dojo" and "Deploying a JCA Connector in WebSphere Commerce" have a real title, but their body is Jekyll's sample text.
7. **The home pages still do not link to the blog**, as today. The blog enters the sitemap, because the existing spec requires it for every indexable page.
8. **Project links stay as they are.** On 2026-12-23 `haburi.com` answered with a 502 error, and `uterque.com` led to Massimo Dutti.
