# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Every page exists in every language`
- TO: `### Requirement: Languages of each page`

## MODIFIED Requirements

### Requirement: Languages of each page
The site SHALL publish each indexable page in English and in Spanish, except the blog, which SHALL be published only in English.

#### Scenario: Missing version
- **WHEN** an indexable page outside `/blog/` exists in only one language
- **THEN** verification fails and names the page

#### Scenario: Missing interface text
- **WHEN** an interface text has no translation in one of the languages
- **THEN** verification fails before the site is built

#### Scenario: Blog in English
- **WHEN** the site is built
- **THEN** every page below `/blog/` declares `en` as its language, and no page exists below `/es/blog/`

### Requirement: Language alternates
Every indexable page that exists in several languages SHALL list the absolute URL of each of its language versions, itself included, and the English version as the default for other languages. A page that exists in one language SHALL list no language alternate.

#### Scenario: Alternates of a page
- **WHEN** `/` or `/es/` is built
- **THEN** it lists `/` for `en`, `/es/` for `es` and `/` for `x-default`, as absolute URLs

#### Scenario: Reciprocal alternates
- **WHEN** a page lists another page as its version in a language
- **THEN** that page exists and lists the first one back

#### Scenario: Page in one language
- **WHEN** a blog page is built
- **THEN** it has no `hreflang` alternate

### Requirement: Language switch
Every indexable page that exists in several languages SHALL have a visible link to its version in the other language. The link SHALL be written in that language and work without JavaScript.

#### Scenario: Switch to Spanish
- **WHEN** a reader is on `/`
- **THEN** the page has a link named "Español", marked as Spanish, that leads to `/es/`

#### Scenario: Switch to English
- **WHEN** a reader is on `/es/`
- **THEN** the page has a link named "English", marked as English, that leads to `/`

#### Scenario: No switch without a translation
- **WHEN** a blog page is built
- **THEN** it has no language switch
