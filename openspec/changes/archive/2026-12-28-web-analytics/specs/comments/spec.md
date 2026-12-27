# Spec Delta

## MODIFIED Requirements

### Requirement: Comments section
Every article SHALL have, after its content and before the footer, one section with the comments of its readers. Its title and its texts SHALL be in the language of the page. No other page SHALL have one.

#### Scenario: Section in an article
- **WHEN** either version of an article is built
- **THEN** it has one comments section, between its main content and the footer, with a second-level heading in the language of the page

#### Scenario: Other pages
- **WHEN** a home page, a blog page or the error page is built
- **THEN** it has no comments section, and no script other than structured data and the one that loads the analytics

#### Scenario: Not part of the content
- **WHEN** the Markdown version of an article and the feeds are built
- **THEN** none of them has the texts of the comments section

### Requirement: Comments load near the reader
A page SHALL NOT make any request to another host, except those of the analytics, until its reader is within one window height of the comments section. After that, the comments SHALL load without any action of the reader.

#### Scenario: Article opened
- **WHEN** an article is opened at 412 by 915 or at 1280 by 720 pixels and is not scrolled
- **THEN** every request goes to the host of the page or, only on the domain, to the analytics service

#### Scenario: Reader gets close
- **WHEN** a reader scrolls until the section is less than one window height below the window
- **THEN** the comments are requested, and only once, however much the reader scrolls after that

#### Scenario: Back from signing in
- **WHEN** an article is opened with the `giscus` parameter that the service adds to the URL after a reader signs in
- **THEN** the comments are requested at once, without scrolling
