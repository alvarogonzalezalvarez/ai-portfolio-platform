# comments Specification

## Purpose

Defines the comments of the articles: where readers find them, when the page contacts the service that holds them, and what is left when that service or JavaScript is missing.

## Requirements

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

### Requirement: One thread for each article
Both versions of an article SHALL show the same thread, and two articles SHALL NOT share one. The interface of the comments SHALL be in the language of the page.

#### Scenario: Same thread in both languages
- **WHEN** the comments of both versions of an article are loaded
- **THEN** both ask for the same thread by its exact name, in the same category of the same repository, and each asks for the interface in its own language

#### Scenario: Different articles
- **WHEN** the threads of all the articles are compared
- **THEN** each article has its own

#### Scenario: Link back
- **WHEN** either version of an article is built
- **THEN** it declares the canonical URL of the English version as the address that a new thread links to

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

### Requirement: Article without comments
The article SHALL be complete, and the comments SHALL be reachable through a link to the page that lists them on GitHub, when JavaScript is off or the service of the comments does not answer.

#### Scenario: Without JavaScript
- **WHEN** an article is opened without JavaScript
- **THEN** all its content is shown, and the section shows its text and a link to the comments on GitHub

#### Scenario: Service does not answer
- **WHEN** the requests to the service fail and the reader scrolls to the end
- **THEN** the page throws no error, and the section still shows its text and its link

### Requirement: Comments fit the page
The comments SHALL follow the light or dark colour scheme of the system and the width of the text of the article, and their frame SHALL have an accessible name in the language of the page.

#### Scenario: Colour scheme
- **WHEN** the comments are requested
- **THEN** they are asked to follow the scheme of the system

#### Scenario: Width
- **WHEN** the comments are loaded in windows 320, 412 and 1280 pixels wide
- **THEN** their frame starts and ends where the column of text of the article does, and the page does not scroll sideways

#### Scenario: Name of the frame
- **WHEN** the comments are loaded in either version of an article
- **THEN** the accessible name of their frame is the title of the section
