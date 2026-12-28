# Spec Delta

## ADDED Requirements

### Requirement: Latest article
Each home page SHALL show the newest article in its own language, and only that one, with its date, its title as a link to it and its description, followed by a link to the blog page in the same language.

#### Scenario: Same article as the blog page
- **WHEN** a home page and the blog page in the same language are built
- **THEN** the latest article section has one article, whose title, link, date and description are those of the first article of the blog page

#### Scenario: Link to all the articles
- **WHEN** a home page is built
- **THEN** its latest article section has, after the article, a link to `/blog/` in English or to `/es/blog/` in Spanish

#### Scenario: Brief section
- **WHEN** a home page is built
- **THEN** its latest article section has no image and no tags

## MODIFIED Requirements

### Requirement: Home page sections
Each home page SHALL have, in this order, the sections about, latest article, resume, projects and contact. The resume SHALL cover work, certifications, courses, education and skills.

#### Scenario: Sections present
- **WHEN** a home page is built
- **THEN** it has the five sections in that order, each with a heading in the language of the page

#### Scenario: Links to a section keep working
- **WHEN** a visitor opens `/` or `/es/` with `#home`, `#about`, `#resume`, `#portfolio`, `#contact` or `#footer`
- **THEN** the page has an element with that identifier

#### Scenario: Section navigation
- **WHEN** a home page is built
- **THEN** its navigation has the section links of the previous site, with the same names except "Sobre mí", which gains its accent, and each leads to an element of the page
