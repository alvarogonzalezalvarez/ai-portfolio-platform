# home-page Specification

## Purpose

Defines what a visitor finds on the home pages: who the author is, their latest article, their work history, their projects and how to contact them.

## Requirements

### Requirement: Link to the blog
Each home page SHALL have a visible link to the blog page in its own language.

#### Scenario: From home to blog
- **WHEN** a reader is on `/` or `/es/`
- **THEN** its navigation has a link to `/blog/` or `/es/blog/`, respectively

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

### Requirement: Projects
The projects section SHALL show each project of the previous site whose own site still works, with its name, type, image and link.

#### Scenario: Project list
- **WHEN** a home page is built
- **THEN** it lists the projects of the previous site, except Haburi and Uterqüe, in the same order, with the same links but always over `https`, and each image has the name of its project as alternative text or next to it

### Requirement: Contact without a form
Each home page SHALL show the contact email address as a link that opens an email, and links to the author's public profiles. It SHALL NOT have a form. Its footer, right below, SHALL NOT repeat the address or the profiles.

#### Scenario: Contact by email
- **WHEN** a home page is built
- **THEN** its contact section has a `mailto:` link whose text is the same address, and no form

#### Scenario: Footer of a home page
- **WHEN** a home page is built
- **THEN** its footer has the copyright and the name of the author, and no link other than the one to the privacy page

#### Scenario: Public profiles
- **WHEN** a home page is built
- **THEN** it has a link with an accessible name to each profile listed in its structured data

### Requirement: Portrait
Each home page SHALL show one portrait of the author, in a circle, in its first section, with the name of the author as alternative text.

#### Scenario: Portrait shown
- **WHEN** a home page is built
- **THEN** its first section has one image whose alternative text is the full name of the author, and no other section repeats it

#### Scenario: Circle
- **WHEN** a home page is opened at 412 and at 1280 pixels wide
- **THEN** the portrait is as wide as it is high, and is cut in a circle

#### Scenario: No private data in the file
- **WHEN** the metadata of the portrait file is read
- **THEN** it has no location, camera or date data

#### Scenario: Previous portrait
- **WHEN** a client requests `/images/alvaro-gonzalez-alvarez.jpg`
- **THEN** the site serves the same image as before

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
