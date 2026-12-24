# i18n Specification

## Purpose

Defines how the site offers the same pages in English and Spanish, and how readers and search engines find the version in their language.

## Requirements

### Requirement: Every page exists in every language
The site SHALL publish each indexable page in English and in Spanish.

#### Scenario: Missing version
- **WHEN** an indexable page exists in only one language
- **THEN** verification fails and names the page

#### Scenario: Missing interface text
- **WHEN** an interface text has no translation in one of the languages
- **THEN** verification fails before the site is built

### Requirement: Declared language
Every page SHALL declare the language of its content.

#### Scenario: Language of the home pages
- **WHEN** the home pages are built
- **THEN** `/` declares `en` and `/es/` declares `es`

### Requirement: Language alternates
Every indexable page SHALL list the absolute URL of each of its language versions, itself included, and the English version as the default for other languages.

#### Scenario: Alternates of a page
- **WHEN** `/` or `/es/` is built
- **THEN** it lists `/` for `en`, `/es/` for `es` and `/` for `x-default`, as absolute URLs

#### Scenario: Reciprocal alternates
- **WHEN** a page lists another page as its version in a language
- **THEN** that page exists and lists the first one back

### Requirement: Language switch
Every indexable page SHALL have a visible link to its version in the other language. The link SHALL be written in that language and work without JavaScript. Next to it, the page SHALL show the name of its own language, marked as the current one and not as a link.

#### Scenario: Current language
- **WHEN** an indexable page is built
- **THEN** its header shows "English" and "Español", in that order, and only the language of the page is marked as the current one

#### Scenario: Switch to Spanish
- **WHEN** a reader is on `/`
- **THEN** the page has a link named "Español", marked as Spanish, that leads to `/es/`

#### Scenario: Switch to English
- **WHEN** a reader is on `/es/`
- **THEN** the page has a link named "English", marked as English, that leads to `/`

### Requirement: No automatic language change
The site SHALL NOT redirect a reader because of the language or location of their browser.

#### Scenario: Redirect rules ignore language
- **WHEN** the redirect rules of the site are read
- **THEN** none depends on a language, a country or a cookie

### Requirement: Language of the URL
Every Spanish page SHALL have its URL below `/es/`, and every other indexable page SHALL be in English. The last part of an article URL SHALL be written in the language of the article.

#### Scenario: Language matches the URL
- **WHEN** the site is built
- **THEN** every indexable page below `/es/` declares `es`, and every other one declares `en`

#### Scenario: Translated article URL
- **WHEN** the English article is at `/blog/github-pages-cloudflare-and-google-domains-epic-win/`
- **THEN** its Spanish version is at `/es/blog/github-pages-cloudflare-y-google-domains-epic-win/`

### Requirement: Switch to the same page
The language switch and the language alternates of a page SHALL lead to the same page in the other language, not to its home page.

#### Scenario: Switch on the blog page
- **WHEN** a reader follows the language switch on `/blog/` or `/es/blog/`
- **THEN** they reach `/es/blog/` or `/blog/`, respectively

#### Scenario: Switch on an article
- **WHEN** a reader follows the language switch on either version of the article
- **THEN** they reach the other version, at its own URL

#### Scenario: Alternates of an article
- **WHEN** either version of the article is built
- **THEN** it lists the English URL for `en` and `x-default`, and the Spanish URL for `es`, as absolute URLs
