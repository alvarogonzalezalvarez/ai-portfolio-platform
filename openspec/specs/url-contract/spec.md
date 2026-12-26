# url-contract Specification

## Purpose

Defines the public URLs of the site, so that links and search positions earned by earlier versions keep working.

## Requirements

### Requirement: Home page URLs
The site SHALL serve the English home page at `/` and the Spanish home page at `/es/`.

#### Scenario: English home page
- **WHEN** a client requests `/`
- **THEN** the site returns the English home page

#### Scenario: Spanish home page
- **WHEN** a client requests `/es/`
- **THEN** the site returns the Spanish home page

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

### Requirement: English prefix redirect
The site SHALL redirect `/en` and every URL below `/en/` to the same path without the prefix, with a 301.

#### Scenario: English prefix root
- **WHEN** a client requests `/en` or `/en/`
- **THEN** the site answers with a 301 to `/`

#### Scenario: Path below the prefix
- **WHEN** a client requests `/en/blog/`
- **THEN** the site answers with a 301 to `/blog/`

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

### Requirement: Unknown URLs
The site SHALL answer an unknown URL with status 404 and an error page that explains the problem in English and Spanish and links to both home pages.

#### Scenario: Error page content
- **WHEN** the error page is built
- **THEN** it has a text in each language, marked with its language, and links to `/` and `/es/`

#### Scenario: Status of an unknown URL
- **WHEN** a client requests a URL that does not exist, at the root or below `/es/`
- **THEN** the site answers with status 404 and the error page, without a redirect

### Requirement: Same answers on every host
Every host of the site SHALL answer the URLs of this contract with the same status, the same redirect target and the same content.

#### Scenario: Contract on each host
- **WHEN** the HTTP contract runs against the local container, the preview address, the production address and `https://alvarogonzalezalvarez.com`
- **THEN** all of them pass the same checks

#### Scenario: Redirect cannot leave the site
- **WHEN** a client requests `/en//example.com`
- **THEN** the site answers with a 301 to `/example.com` on the same host

#### Scenario: Host configuration is private
- **WHEN** a client requests `/_redirects` or `/_headers`
- **THEN** the site answers with status 404
