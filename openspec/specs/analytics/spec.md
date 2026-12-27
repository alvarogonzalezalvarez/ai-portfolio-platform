# analytics Specification

## Purpose

Defines which visits to the site are counted, what is never sent to the service that counts them, and how the pages stay the same for the reader with or without it.

## Requirements

### Requirement: Visits to the domain are counted
Every page, including the error page, SHALL load the script of the analytics service once, with the identifier of the site, when it is opened at `https://alvarogonzalezalvarez.com`.

#### Scenario: Page on the domain
- **WHEN** any page, including the error page, is opened at `https://alvarogonzalezalvarez.com`
- **THEN** the script of the service is requested once, and its element carries the identifier of the site

#### Scenario: Same script on every page
- **WHEN** the built pages are read
- **THEN** each one has the script of the site that loads the analytics once, and none names the script of the service in a `src` or `href` attribute

### Requirement: Other addresses are not counted
A page opened at any other host SHALL NOT make any request to the analytics service.

#### Scenario: Copy of the site
- **WHEN** any page is opened in the local container and is left until it makes no more requests
- **THEN** none of its requests goes to the analytics service

#### Scenario: Preview
- **WHEN** a page is opened at a `workers.dev` address
- **THEN** none of its requests goes to the analytics service

### Requirement: One visit for each page opened
Moving inside a page SHALL NOT count as opening another one.

#### Scenario: Link to a section
- **WHEN** the script of the service is requested
- **THEN** its element asks the service not to follow the changes of address inside the page

### Requirement: Session of a reader is not sent
A page SHALL NOT load the script of the analytics service when its address has the `giscus` parameter, which holds the session of a reader who has just signed in to the comments.

#### Scenario: Back from signing in
- **WHEN** an article is opened at the domain with the `giscus` parameter, and is left until that parameter is removed from the address
- **THEN** no request goes to the analytics service

#### Scenario: Next page
- **WHEN** that reader then opens another page of the domain
- **THEN** the script of the service is requested, and the address of the page they come from has no `giscus` parameter

### Requirement: Analytics do not delay the page
The script of the analytics service SHALL NOT be requested before the page and its resources have loaded.

#### Scenario: Order of the requests
- **WHEN** a page is opened at the domain while one of its images takes a second to arrive
- **THEN** the script of the service is requested after that image has arrived

### Requirement: Pages do not depend on the analytics
Every page SHALL show the same content, and throw no error, when JavaScript is off or the analytics service does not answer.

#### Scenario: Service blocked
- **WHEN** a page is opened at the domain and every request to the service fails
- **THEN** the page throws no error, and its text is the same as with the service

#### Scenario: Without JavaScript
- **WHEN** a page is opened at the domain without JavaScript
- **THEN** no request goes to the service, and its text is the same as with JavaScript

### Requirement: Analytics only on the pages
The Markdown versions, the feeds and `llms.txt` SHALL NOT have the identifier of the site in the analytics service or the address of its script.

#### Scenario: Other formats
- **WHEN** the Markdown versions, the feeds and `llms.txt` are built
- **THEN** none of them has that identifier or that address
