# blog Specification

## Purpose

Defines the blog: the page that lists its articles, the articles themselves, the feed for readers and what happens with the blog URLs that no longer have a page.

## Requirements

### Requirement: Blog page
The site SHALL serve at `/blog/` in English, and at `/es/blog/` in Spanish, a page that lists every published article in that language, newest first, with its title, date, summary and image.

#### Scenario: Article listed
- **WHEN** a client requests `/blog/`
- **THEN** the page lists "Github Pages, Cloudflare and Google Domains: Epic Win", dated 21 January 2016, with a link to its URL

#### Scenario: Article listed in Spanish
- **WHEN** a client requests `/es/blog/`
- **THEN** the page lists the translated title of the article, with its date written in Spanish and a link to its Spanish URL

#### Scenario: Way back
- **WHEN** a reader is on a blog page or on an article
- **THEN** the page has a link to the home page in the same language, and the article also has one to the blog page in the same language

### Requirement: Migrated article
The site SHALL serve the 2016 article at `/blog/github-pages-cloudflare-and-google-domains-epic-win/` with the text, images, links and publication date it had on the previous site.

#### Scenario: Text matches the previous site
- **WHEN** the recorded texts of the article are compared with the new page
- **THEN** all of them are present in the same order

#### Scenario: Headings are headings
- **WHEN** the article is built
- **THEN** each of its section titles is a heading element, without `#` characters, and no heading level is skipped

#### Scenario: Images of the article
- **WHEN** the article is built
- **THEN** each image of the previous article is present, with its alternative text and its width and height

### Requirement: Translated article
The site SHALL serve the Spanish translation of the 2016 article at `/es/blog/github-pages-cloudflare-y-google-domains-epic-win/`, with the same structure, images, links and publication date as the English one.

#### Scenario: Same structure
- **WHEN** both versions of the article are compared
- **THEN** they have the same sequence of headings, paragraphs, lists, images and code blocks, the same links and the same date

#### Scenario: Translated texts
- **WHEN** the Spanish article is built
- **THEN** its title, description, `h1` and the alternative text of its images are different from the English ones

### Requirement: Blog feed
The site SHALL serve an RSS 2.0 feed for each language, at `/blog/feed.xml` and `/es/blog/feed.xml`, with every published article in that language and its full content. Each English article SHALL keep the identifier and publication date it had in the previous feed.

#### Scenario: Subscribers see no duplicates
- **WHEN** the English feed is compared with the recorded data of the previous one
- **THEN** the title and link of the channel, and the title, link, identifier, publication date and category of the article, are the same

#### Scenario: Content works in a reader
- **WHEN** a feed is parsed
- **THEN** it is well-formed XML, its item has the full article, and every link and image in it is an absolute URL

#### Scenario: Feed discovery
- **WHEN** a blog page or an article is built
- **THEN** it declares the absolute URL of the feed in its language, and no other, as its RSS alternate

#### Scenario: Language of the feed
- **WHEN** a feed is parsed
- **THEN** its channel declares its language and links to the blog page in that language

### Requirement: Retired blog URLs
The site SHALL redirect to `/blog/`, with a 301, the category pages `java`, `javascript`, `web-technologies` and `websphere-commerce`, and the sample posts `image-animation-to-shopping-cart-using-dojo` and `deploying-a-jca-connector-in-websphere-commerce`, all below `/blog/`.

#### Scenario: Retired page
- **WHEN** a client requests one of those URLs, with a final slash, without it or with `index.html`
- **THEN** the site answers with a 301 to `/blog/`

#### Scenario: Unknown blog URL
- **WHEN** a client requests `/blog/does-not-exist/`, `/blog/java/does-not-exist/` or `/es/blog/does-not-exist/`
- **THEN** the site answers with status 404 and the error page
