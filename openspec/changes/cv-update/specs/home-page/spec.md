# Spec Delta

## ADDED Requirements

### Requirement: Current profile
Each home page SHALL present the author with the texts that the author approved, and its first job SHALL be the current one.

#### Scenario: Approved texts
- **WHEN** a home page is built
- **THEN** it shows every text of its content files, and its first job is "Software Architect | High-Scale Web & eCommerce"

#### Scenario: Former company name
- **WHEN** a home page names atSistemas
- **THEN** it does so only as the former name of knowmad mood

### Requirement: Same facts in both languages
The two home pages SHALL state the same jobs, technologies, certifications, courses, education and skills.

#### Scenario: Resumes compared
- **WHEN** the resumes in English and Spanish are compared
- **THEN** they have the same number of entries of each kind, in the same order, with the same websites, technologies and skills

### Requirement: No private data
The home pages SHALL show no contact data of the author other than the contact email address and the public profiles.

#### Scenario: Contact data
- **WHEN** a home page is built
- **THEN** the only email address in it is `contact@alvarogonzalezalvarez.com`, and it has no telephone link

## MODIFIED Requirements

### Requirement: Home page sections
Each home page SHALL have, in this order, the sections about, resume, projects and contact. The resume SHALL cover work, certifications, courses, education and skills.

#### Scenario: Sections present
- **WHEN** a home page is built
- **THEN** it has the four sections in that order, each with a heading in the language of the page

#### Scenario: Links to a section keep working
- **WHEN** a visitor opens `/` or `/es/` with `#home`, `#about`, `#resume`, `#portfolio`, `#contact` or `#footer`
- **THEN** the page has an element with that identifier

#### Scenario: Section navigation
- **WHEN** a home page is built
- **THEN** its navigation has the section links of the previous site, with the same names except "Sobre mí", which gains its accent, and each leads to an element of the page

## REMOVED Requirements

### Requirement: Migrated texts are kept
**Reason**: It held until a later change updated the texts, and this change does so.
**Migration**: "Current profile" takes its place. The recorded texts of the previous site stay in the repository, because the check of the projects reads them.
