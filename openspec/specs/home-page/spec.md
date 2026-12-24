# home-page Specification

## Purpose

Defines what a visitor finds on the home pages: who the author is, their work history, their projects and how to contact them.

## Requirements

### Requirement: Link to the blog
Each home page SHALL have a visible link to the blog page in its own language.

#### Scenario: From home to blog
- **WHEN** a reader is on `/` or `/es/`
- **THEN** its navigation has a link to `/blog/` or `/es/blog/`, respectively

### Requirement: Home page sections
Each home page SHALL have, in this order, the sections about, resume, projects and contact. The resume SHALL cover work, certifications, education and skills.

#### Scenario: Sections present
- **WHEN** a home page is built
- **THEN** it has the four sections in that order, each with a heading in the language of the page

#### Scenario: Links to a section keep working
- **WHEN** a visitor opens `/` or `/es/` with `#home`, `#about`, `#resume`, `#portfolio`, `#contact` or `#footer`
- **THEN** the page has an element with that identifier

#### Scenario: Section navigation
- **WHEN** a home page is built
- **THEN** its navigation has the section links of the previous site, with the same names, and each leads to an element of the page

### Requirement: Migrated texts are kept
Until a later change updates them, the home pages SHALL keep the texts of the previous site in the same language. The only exceptions SHALL be a recorded list of texts that were removed or replaced, each with its reason.

#### Scenario: Texts match the previous site
- **WHEN** the recorded texts of a previous home page are compared with the new one
- **THEN** each of them is in the new page or in the list of exceptions

#### Scenario: Unexplained loss
- **WHEN** a recorded text is missing from the page and has no recorded exception
- **THEN** verification fails and names the text

### Requirement: Projects
The projects section SHALL show each project of the previous site whose own site still works, with its name, type, image and link.

#### Scenario: Project list
- **WHEN** a home page is built
- **THEN** it lists the projects of the previous site, except Haburi and Uterqüe, in the same order, with the same links, and each image has the name of its project as alternative text or next to it

### Requirement: Contact without a form
Each home page SHALL show the contact email address as a link that opens an email, and links to the author's public profiles. It SHALL NOT have a form. Its footer, right below, SHALL NOT repeat the address or the profiles.

#### Scenario: Contact by email
- **WHEN** a home page is built
- **THEN** its contact section has a `mailto:` link whose text is the same address, and no form

#### Scenario: Footer of a home page
- **WHEN** a home page is built
- **THEN** its footer has the copyright and the name of the author, and no link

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
