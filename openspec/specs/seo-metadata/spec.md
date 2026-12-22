# seo-metadata Specification

## Purpose

Defines what each page, and the site as a whole, declares to search engines and AI crawlers about its content, its author and its permissions.

## Requirements

### Requirement: Page description
Every indexable page SHALL have one non-empty title and one non-empty meta description.

#### Scenario: Title and description present
- **WHEN** an indexable page is built
- **THEN** it has exactly one title and one meta description, and neither is empty

### Requirement: Home page texts are preserved
Until a later change updates them, the home pages SHALL keep the title, meta description and `h1` that the previous site had in the same language.

#### Scenario: Texts match the previous site
- **WHEN** the home pages are built
- **THEN** their title, meta description and `h1` equal the recorded texts of the previous site

### Requirement: Canonical URL
Every indexable page SHALL declare one canonical URL: its own absolute URL on `https://alvarogonzalezalvarez.com`.

#### Scenario: Self-referencing canonical
- **WHEN** the page for `/es/` is built
- **THEN** its canonical URL is `https://alvarogonzalezalvarez.com/es/`

### Requirement: Link previews
Every indexable page SHALL declare the Open Graph type, title, description, URL and site name, consistent with its title, description and canonical URL.

#### Scenario: Preview matches the page
- **WHEN** an indexable page is built
- **THEN** its Open Graph title, description and URL equal its title, meta description and canonical URL

### Requirement: Structured data identity
Every home page SHALL include JSON-LD that describes the author, the website and the page. The author and website SHALL keep the identifiers `https://alvarogonzalezalvarez.com/#person` and `https://alvarogonzalezalvarez.com/#website`.

#### Scenario: Profile page
- **WHEN** a home page is built
- **THEN** its JSON-LD has a `ProfilePage` whose main entity is `#person` and whose language is that of the page

#### Scenario: Same identity in every language
- **WHEN** the JSON-LD of both home pages is compared
- **THEN** the `Person` and `WebSite` data are identical

#### Scenario: References resolve
- **WHEN** a JSON-LD node refers to another node by identifier
- **THEN** that node is present in the same page

### Requirement: Sitemap
The site SHALL serve `/sitemap.xml` with the canonical URL of every indexable page and no other URL.

#### Scenario: Sitemap matches the pages
- **WHEN** the site is built
- **THEN** the URLs in the sitemap and the canonical URLs of the indexable pages are the same set

### Requirement: Crawler permissions
The site SHALL serve `/robots.txt`, which allows every crawler to read every path, declares `search`, `ai-input` and `ai-train` as `yes`, and gives the absolute URL of the sitemap.

#### Scenario: Robots file content
- **WHEN** the site is built
- **THEN** `/robots.txt` applies to all user agents, has no disallowed path, states the three signals as `yes` and names `https://alvarogonzalezalvarez.com/sitemap.xml`

### Requirement: Error page is not indexed
The error page SHALL ask not to be indexed, and SHALL declare no canonical or alternate URL. No other page SHALL ask not to be indexed in its own content.

#### Scenario: Only the error page is excluded
- **WHEN** the site is built
- **THEN** the error page is the only page with `noindex`

### Requirement: Copies are not indexed
Every file served from a `workers.dev` address SHALL carry the header `X-Robots-Tag: noindex`. The rule SHALL NOT apply to any other host.

#### Scenario: Copy on workers.dev
- **WHEN** a client requests a page, the sitemap or the robots file from a `workers.dev` address
- **THEN** the response has the header `X-Robots-Tag: noindex`

#### Scenario: Crawlers can read the header
- **WHEN** a client requests `/robots.txt` from a `workers.dev` address
- **THEN** it disallows no path, so that crawlers can reach the pages and see the header

#### Scenario: Header limited to workers.dev
- **WHEN** the header rules of the site are read
- **THEN** each rule that sets `X-Robots-Tag` names a `workers.dev` host
