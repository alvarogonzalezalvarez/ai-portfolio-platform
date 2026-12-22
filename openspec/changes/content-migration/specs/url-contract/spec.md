# Spec Delta

## MODIFIED Requirements

### Requirement: One URL per page
Every page URL SHALL end with a slash, and every internal link to a page SHALL use that exact form. The variants of a page URL without the final slash or with `index.html` SHALL redirect to it with a 301.

#### Scenario: Internal links
- **WHEN** the internal links of every built page are collected
- **THEN** each link to a page is the URL that serves it, without a redirect

#### Scenario: Index file duplicates
- **WHEN** a client requests `/index.html` or `/es/index.html`
- **THEN** the site answers with a 301 to `/` or `/es/`

#### Scenario: Variants of every page
- **WHEN** a client requests the URL of an indexable page without its final slash, or followed by `index.html`
- **THEN** the site answers with a 301 to the URL of that page

### Requirement: Legacy URLs are accounted for
The repository SHALL list every page, feed, image and icon URL of the previous site. Each one SHALL be served or redirected with a 301 to a served URL.

#### Scenario: Unaccounted legacy URL
- **WHEN** a listed URL is neither served nor redirected
- **THEN** verification fails and names the URL

#### Scenario: Images and icons keep their URL
- **WHEN** a client requests an image or icon URL of the list
- **THEN** the site serves the image at that URL, without a redirect

#### Scenario: Outdated pending mark
- **WHEN** a listed URL has a pending mark
- **THEN** verification fails and names the URL
