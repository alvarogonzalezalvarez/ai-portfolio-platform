# Spec Delta

## ADDED Requirements

### Requirement: Author facts in the structured data
The `Person` in the structured data SHALL state the portrait, topics, skills, university, current employer and country of the author, and they SHALL agree with the home pages.

#### Scenario: Portrait
- **WHEN** a home page is built
- **THEN** the `image` of `#person` is the absolute URL, on `https://alvarogonzalezalvarez.com`, of the portrait shown in its first section, and the site serves that file

#### Scenario: Topics and skills
- **WHEN** a home page is built
- **THEN** the `knowsAbout` of `#person` is "Software Architecture", "Web Scalability", "eCommerce", "CDN" and "AI Agents", followed by the skills of its resume in the same order, with no value repeated

#### Scenario: University
- **WHEN** the home page in Spanish is built
- **THEN** the `alumniOf` of `#person` is a `CollegeOrUniversity` with the URL `https://www.uca.es/`, whose name is "Universidad de Cádiz" and appears in the education block of the resume

#### Scenario: Employer
- **WHEN** a home page is built
- **THEN** the `worksFor` of `#person` is one `Organization` with the name "knowmad mood" and the URL `https://www.knowmadmood.com/`, and the company of the first job starts with that name

#### Scenario: Client is not an employer
- **WHEN** a page with structured data is built
- **THEN** its JSON-LD does not name Inditex as an organization

#### Scenario: Country code
- **WHEN** a home page is built
- **THEN** the `addressCountry` of `#person` is "ES"

### Requirement: Website publisher
The `WebSite` in the structured data SHALL name the author as its publisher.

#### Scenario: Publisher
- **WHEN** a page with structured data is built
- **THEN** the `publisher` of `#website` is a reference to `https://alvarogonzalezalvarez.com/#person`
