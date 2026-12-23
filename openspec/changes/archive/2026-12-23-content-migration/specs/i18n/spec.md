# Spec Delta

## ADDED Requirements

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
