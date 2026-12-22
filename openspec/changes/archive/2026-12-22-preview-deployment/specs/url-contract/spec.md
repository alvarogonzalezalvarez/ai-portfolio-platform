# Spec Delta

## ADDED Requirements

### Requirement: Same answers on every host
Every host of the site SHALL answer the URLs of this contract with the same status, the same redirect target and the same content.

#### Scenario: Contract on each host
- **WHEN** the HTTP contract runs against the local container, the preview address and the production address
- **THEN** all of them pass the same checks

#### Scenario: Redirect cannot leave the site
- **WHEN** a client requests `/en//example.com`
- **THEN** the site answers with a 301 to `/example.com` on the same host

#### Scenario: Host configuration is private
- **WHEN** a client requests `/_redirects` or `/_headers`
- **THEN** the site answers with status 404

## MODIFIED Requirements

### Requirement: Unknown URLs
The site SHALL answer an unknown URL with status 404 and an error page that explains the problem in English and Spanish and links to both home pages.

#### Scenario: Error page content
- **WHEN** the error page is built
- **THEN** it has a text in each language, marked with its language, and links to `/` and `/es/`

#### Scenario: Status of an unknown URL
- **WHEN** a client requests a URL that does not exist, at the root or below `/es/`
- **THEN** the site answers with status 404 and the error page, without a redirect
