# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Error page is not indexed
The error page SHALL ask not to be indexed, and SHALL declare no canonical or alternate URL. No other page SHALL ask not to be indexed in its own content.

#### Scenario: Only the error page is excluded
- **WHEN** the site is built
- **THEN** the error page is the only page with `noindex`
