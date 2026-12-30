# seo-metadata Specification

## Purpose

Defines what each page, and the site as a whole, declares to search engines and AI crawlers about its content, its author and its permissions.

## Requirements

### Requirement: Page description
Every indexable page SHALL have one non-empty title and one non-empty meta description.

#### Scenario: Title and description present
- **WHEN** an indexable page is built
- **THEN** it has exactly one title and one meta description, and neither is empty

### Requirement: Canonical URL
Every indexable page SHALL declare one canonical URL: its own absolute URL on `https://alvarogonzalezalvarez.com`.

#### Scenario: Self-referencing canonical
- **WHEN** the page for `/es/` is built
- **THEN** its canonical URL is `https://alvarogonzalezalvarez.com/es/`

### Requirement: Link previews
Every indexable page SHALL declare the Open Graph type, title, description, URL, site name and image, and the Twitter card, title, description, image, site and creator. They SHALL be consistent with its title, description and canonical URL.

#### Scenario: Preview matches the page
- **WHEN** an indexable page is built
- **THEN** its Open Graph title, description and URL equal its title, meta description and canonical URL, and its Twitter title and description equal the Open Graph ones

#### Scenario: Preview images match the previous site
- **WHEN** an article that existed on the previous site is built
- **THEN** its `og:image`, Twitter image and Twitter card type equal the recorded values

#### Scenario: Account matches the previous site
- **WHEN** a page that existed on the previous site is built
- **THEN** its `twitter:site` and `twitter:creator` equal the recorded values

#### Scenario: Preview images exist
- **WHEN** an indexable page is built
- **THEN** its preview images are absolute URLs on `https://alvarogonzalezalvarez.com` that the site serves

#### Scenario: Article preview
- **WHEN** an article is built
- **THEN** its Open Graph type is `article`, and it declares its publication date and one `article:tag` for each of its tags, in the order in which the page shows them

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

### Requirement: Blog texts are preserved
Until a later change updates it, the 2016 article in English SHALL keep the title, meta description and `h1` that it had on the previous site.

#### Scenario: Blog texts match the previous site
- **WHEN** the English article is built
- **THEN** its title, meta description and `h1` equal the recorded texts of the previous site

### Requirement: Favicon
Every page, including the error page, SHALL declare two versions of its icon: `/favicon.png` and, for the browsers that read it, `/favicon.svg`. Both SHALL show the same drawing, in white on the deep colour of the site, and stay sharp on dense screens.

#### Scenario: Icon link
- **WHEN** a page is built
- **THEN** it has two icon links, which lead to `/favicon.png` and `/favicon.svg` with their content types, and the site serves both files

#### Scenario: Size of the PNG icon
- **WHEN** `/favicon.png` is read
- **THEN** it is a square PNG of 96 pixels, and its icon link declares that size

#### Scenario: SVG icon stands alone
- **WHEN** `/favicon.svg` is read
- **THEN** it is square, its letter is a shape and not text that needs a font, and it loads no other file

#### Scenario: Colours of the icon
- **WHEN** the colours of `/favicon.svg` are read
- **THEN** they are only white and the deep colour of the site

### Requirement: Article structured data
Every article SHALL include JSON-LD that describes it as an `Article` with its headline, description, image, publication and modification dates, language and URL. Its author SHALL be `https://alvarogonzalezalvarez.com/#person`.

#### Scenario: Article data matches the page
- **WHEN** an article is built
- **THEN** the headline, description, date, URL and language of its JSON-LD equal its `h1`, meta description, visible date, canonical URL and declared language

#### Scenario: Same author as the home page
- **WHEN** the JSON-LD of an article and of the home page are compared
- **THEN** their `Person` data are identical, and every reference in the article resolves to a node in the same page

### Requirement: Home page describes the author
The title of each home page SHALL start with the name of the author, and its title and description SHALL fit in a search result.

#### Scenario: Title and description
- **WHEN** a home page is built
- **THEN** its title starts with "Álvaro González" and has 65 characters or fewer, its description has 160 or fewer, and its `h1` is "Álvaro González"

### Requirement: Job title matches the resume
The job title in the structured data SHALL be the one of the current job.

#### Scenario: Structured data and resume
- **WHEN** a home page is built
- **THEN** the job title of `#person` is "Software Architect", and the title of the first job starts with it

### Requirement: Author facts in the structured data
The `Person` in the structured data SHALL state the portrait, topics, skills, university, current employer and country of the author, and they SHALL agree with the home pages.

#### Scenario: Portrait
- **WHEN** a home page is built
- **THEN** the `image` of `#person` is the absolute URL, on `https://alvarogonzalezalvarez.com`, of the portrait shown in its first section, and the site serves that file

#### Scenario: Topics and skills
- **WHEN** a home page is built
- **THEN** the `knowsAbout` of `#person` is "Software Architecture", "Web Scalability", "eCommerce", "CDN" and "AI Agents", followed by the skills of its resume in the same order, with no value repeated

#### Scenario: University
- **WHEN** the home page in Spanish is built
- **THEN** the `alumniOf` of `#person` is a `CollegeOrUniversity` with the URL `https://www.uca.es/`, whose name is "Universidad de Cádiz" and appears in the education block of the resume

#### Scenario: Employer
- **WHEN** a home page is built
- **THEN** the `worksFor` of `#person` is one `Organization` with the name "knowmad mood" and the URL `https://www.knowmadmood.com/`, and the company of the first job starts with that name

#### Scenario: Client is not an employer
- **WHEN** a page with structured data is built
- **THEN** its JSON-LD does not name Inditex as an organization

#### Scenario: Country code
- **WHEN** a home page is built
- **THEN** the `addressCountry` of `#person` is "ES"

### Requirement: Website publisher
The `WebSite` in the structured data SHALL name the author as its publisher.

#### Scenario: Publisher
- **WHEN** a page with structured data is built
- **THEN** the `publisher` of `#website` is a reference to `https://alvarogonzalezalvarez.com/#person`

### Requirement: Preview picture of the author
The home page and the blog index of each language SHALL have a preview picture in that language, large enough for a large card, and SHALL describe it in text.

#### Scenario: Large card
- **WHEN** a home page or a blog index is built
- **THEN** its Twitter card is `summary_large_image`, and its `og:image` and Twitter image are the same URL

#### Scenario: Picture of each language
- **WHEN** the home pages and blog indexes are compared
- **THEN** those in the same language have the same preview picture, and those in different languages have different ones

#### Scenario: Size of the picture
- **WHEN** the file of a preview picture is read
- **THEN** it is a JPEG of 1200 × 630 pixels and at most 300 kB, without EXIF, XMP or IPTC metadata, and the page declares that width and height

#### Scenario: Description of the picture
- **WHEN** a home page or a blog index is built
- **THEN** its `og:image:alt` and `twitter:image:alt` are equal, and include both the text before and the text after the separator `|` in the title of the home page of its language

### Requirement: Blog page describes the blog
The title of each blog page SHALL start with the name of the author and say that it is a blog, and its title and description SHALL fit in a search result.

#### Scenario: Title and description
- **WHEN** a blog page is built
- **THEN** its title starts with "Álvaro González" and includes "Blog", and has 65 characters or fewer, its description has 160 or fewer, and its `h1` is "Álvaro González"

#### Scenario: Different from the home page
- **WHEN** a blog page and the home page in the same language are compared
- **THEN** their titles, their descriptions and the introductions below their `h1` are different

#### Scenario: Former subjects
- **WHEN** a blog page is built
- **THEN** its title and its description do not name Java, JavaScript or WebSphere Commerce

### Requirement: Author of an article
Every article SHALL name its author in its metadata, for the services that do not read structured data.

#### Scenario: Author declared
- **WHEN** an article is built
- **THEN** it has exactly one `author` meta element, whose content is the name of `#person` in its JSON-LD and appears in the header of the article

### Requirement: Home screen icon
Every page, including the error page, SHALL declare `/apple-touch-icon.png` as the icon for the home screen of a phone.

#### Scenario: Home screen icon link
- **WHEN** a page is built
- **THEN** it has one `apple-touch-icon` link, which leads to `/apple-touch-icon.png`, and the site serves that file

#### Scenario: Home screen icon fills its square
- **WHEN** `/apple-touch-icon.png` is read
- **THEN** it is a PNG of 180×180 pixels without transparency, because the phone rounds the corners by itself
