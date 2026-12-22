# Spec Delta

## Purpose

Defines the blog: the page that lists its articles, the articles themselves, the feed for readers and what happens with the blog URLs that no longer have a page.

## ADDED Requirements

### Requirement: Blog page
The site SHALL serve at `/blog/` a page that lists every published article, newest first, with its title, date, summary and image.

#### Scenario: Article listed
- **WHEN** a client requests `/blog/`
- **THEN** the page lists "Github Pages, Cloudflare and Google Domains: Epic Win", dated 21 January 2016, with a link to its URL

#### Scenario: Way back
- **WHEN** a reader is on `/blog/` or on an article
- **THEN** the page has a link to `/`, and the article also has one to `/blog/`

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

### Requirement: Blog feed
The site SHALL serve at `/blog/feed.xml` an RSS 2.0 feed with every published article and its full content. Each article SHALL keep the identifier and publication date it had in the previous feed.

#### Scenario: Subscribers see no duplicates
- **WHEN** the feed is compared with the recorded data of the previous one
- **THEN** the title and link of the channel, and the title, link, identifier, publication date and category of the article, are the same

#### Scenario: Content works in a reader
- **WHEN** the feed is parsed
- **THEN** it is well-formed XML, its item has the full article, and every link and image in it is an absolute URL

#### Scenario: Feed discovery
- **WHEN** the blog page or an article is built
- **THEN** it declares `https://alvarogonzalezalvarez.com/blog/feed.xml` as its RSS alternate

### Requirement: Retired blog URLs
The site SHALL redirect to `/blog/`, with a 301, the category pages `java`, `javascript`, `web-technologies` and `websphere-commerce`, and the sample posts `image-animation-to-shopping-cart-using-dojo` and `deploying-a-jca-connector-in-websphere-commerce`, all below `/blog/`.

#### Scenario: Retired page
- **WHEN** a client requests one of those URLs, with a final slash, without it or with `index.html`
- **THEN** the site answers with a 301 to `/blog/`

#### Scenario: Unknown blog URL
- **WHEN** a client requests `/blog/does-not-exist/` or `/blog/java/does-not-exist/`
- **THEN** the site answers with status 404 and the error page
