# home-page Specification Delta

## MODIFIED Requirements

### Requirement: Home page sections
Each home page SHALL have, in this order, the sections about, personal projects, latest articles, resume, works and contact. The resume SHALL cover work, certifications, courses, education and skills.

#### Scenario: Sections present
- **WHEN** a home page is built
- **THEN** it has the six sections in that order, each with a heading in the language of the page

#### Scenario: Links to a section keep working
- **WHEN** a visitor opens `/` or `/es/` with `#home`, `#about`, `#personal-projects`, `#resume`, `#portfolio`, `#contact` or `#footer`
- **THEN** the page has an element with that identifier

#### Scenario: Section navigation
- **WHEN** a home page is built
- **THEN** the section links of its navigation are, in this order, "Home", "About", "Projects", "Resume", "Works" and "Contact" in English, and "Inicio", "Sobre mí", "Proyectos", "CV", "Trabajos" and "Contacto" in Spanish, and they lead to `#home`, `#about`, `#personal-projects`, `#resume`, `#portfolio` and `#contact`

## ADDED Requirements

### Requirement: Latest articles
Each home page SHALL show the two newest articles in its own language, newest first, and only those two, each with its date, its title as a link to it and its description, followed by one link to the blog page in the same language.

#### Scenario: Same articles as the blog page
- **WHEN** a home page and the blog page in the same language are built
- **THEN** the latest articles section has two articles, whose titles, links, dates and descriptions are those of the first two articles of the blog page, in the same order

#### Scenario: Heading of the latest articles
- **WHEN** a home page is built
- **THEN** the heading of its latest articles section is "Latest Articles" in English and "Últimos Artículos" in Spanish

#### Scenario: Link to all the articles
- **WHEN** a home page is built
- **THEN** its latest articles section has, after the two articles, a link to `/blog/` in English or to `/es/blog/` in Spanish

#### Scenario: Brief section
- **WHEN** a home page is built
- **THEN** its latest articles section has no image and no tags

## REMOVED Requirements

### Requirement: Latest article
**Reason**: The section shows two articles instead of one.
**Migration**: "Latest articles" replaces it and keeps its other conditions.
