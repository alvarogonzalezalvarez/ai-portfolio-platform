# ai-output Specification

## Purpose

Defines the versions of the content made for AI assistants and agents: a Markdown version of each page and an index of them, how a client finds them, and how they relate to the HTML pages.

## Requirements

### Requirement: Markdown version of every page
The site SHALL serve a Markdown version of each indexable page at the URL of the page followed by `index.md`, as `text/markdown` in UTF-8. The error page SHALL NOT have one.

#### Scenario: Markdown of a page
- **WHEN** a client requests `/index.md`, `/es/index.md` or `/blog/index.md`
- **THEN** the site answers with status 200, the content type `text/markdown; charset=utf-8` and the Markdown version of `/`, `/es/` or `/blog/`

#### Scenario: Missing or extra version
- **WHEN** an indexable page has no Markdown version, or a Markdown version has no indexable page
- **THEN** verification fails and names it

#### Scenario: Unknown Markdown URL
- **WHEN** a client requests `/does-not-exist/index.md`
- **THEN** the site answers with status 404 and the error page, without a canonical header

### Requirement: Same content as the page
Each Markdown version SHALL have all the main content of its page, in the same order, and nothing else apart from its metadata. It SHALL NOT include the header, the navigation or the footer of the site.

#### Scenario: Same texts
- **WHEN** a Markdown version is rendered as HTML and compared with the main content of its page
- **THEN** both have the same sequence of texts, and the same headings with the same levels

#### Scenario: Same links, images and code
- **WHEN** a Markdown version is rendered as HTML and compared with the main content of its page
- **THEN** both have the same links, the same images with the same alternative texts, and the same code blocks

#### Scenario: Tables
- **WHEN** the main content of a page has a table
- **THEN** its Markdown version has it as a Markdown table, with the same header, rows and cells, and with its caption as a paragraph before it

#### Scenario: Language of the code
- **WHEN** a block of code of a page declares its language
- **THEN** the same block of the Markdown version declares it too

#### Scenario: Only Markdown
- **WHEN** a Markdown version is read outside its code
- **THEN** it has no HTML tags

### Requirement: Markdown works away from the site
Every link and image of a Markdown version SHALL be an absolute URL, and those on `https://alvarogonzalezalvarez.com` SHALL be served by the site without a redirect.

#### Scenario: Absolute URLs
- **WHEN** the links and images of a Markdown version are collected
- **THEN** each one is an absolute URL, and each one on the domain of the site leads to a served URL without a redirect

### Requirement: Markdown metadata
Each Markdown version SHALL start with a YAML block that has the title, the description, the canonical URL and the language of its page.

#### Scenario: Metadata matches the page
- **WHEN** the YAML block of a Markdown version is parsed
- **THEN** its `title`, `description`, `url` and `language` equal the title, meta description, canonical URL and declared language of the page, and it has no other field

### Requirement: Index for AI clients
The site SHALL serve `/llms.txt`, as `text/plain` in UTF-8, in the llms.txt format: a first-level heading with the name of the author, a quoted summary, an explanation of the site, and one second-level section per language with links to the Markdown versions.

#### Scenario: Structure
- **WHEN** `/llms.txt` is parsed
- **THEN** it has one first-level heading, then one block quote, then a paragraph, and then only second-level sections, each with a list of links

#### Scenario: Every page is listed once
- **WHEN** the links of `/llms.txt` are collected
- **THEN** they are the absolute URLs of all the Markdown versions, each one once and in the section of its language

#### Scenario: Links describe their page
- **WHEN** a link of `/llms.txt` is compared with its page
- **THEN** its name is the title of the page and its note is the meta description

#### Scenario: Summary
- **WHEN** `/llms.txt` is compared with the English home page
- **THEN** its summary is the introduction of that page

### Requirement: Discovery from the page
Every indexable page SHALL declare its own Markdown version as an alternate of type `text/markdown`, and `/llms.txt` as the resource that describes it. The error page SHALL declare neither.

#### Scenario: Declared alternates
- **WHEN** an indexable page is built
- **THEN** its head has one `alternate` link of type `text/markdown`, with the absolute URL of its Markdown version, and one `describedby` link to the absolute URL of `/llms.txt`

#### Scenario: Error page
- **WHEN** the error page is built
- **THEN** it has none of those links

### Requirement: The HTML page is canonical
The answer for each Markdown version SHALL carry a `Link` header that names the canonical URL of its page. No other answer SHALL carry a canonical header, and the sitemap SHALL NOT list Markdown versions.

#### Scenario: Canonical header
- **WHEN** a client requests `/es/blog/index.md` from any host of the site
- **THEN** the answer has the header `Link: <https://alvarogonzalezalvarez.com/es/blog/>; rel="canonical"`

#### Scenario: Header limited to Markdown
- **WHEN** a client requests any other file of the site, `/llms.txt` included
- **THEN** the answer has no canonical header
