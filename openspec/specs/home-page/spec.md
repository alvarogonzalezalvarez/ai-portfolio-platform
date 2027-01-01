# home-page Specification

## Purpose

Defines what a visitor finds on the home pages: who the author is, their personal projects, their latest articles, their work history, their works for clients and how to contact them.

## Requirements

### Requirement: Link to the blog
Each home page SHALL have a visible link to the blog page in its own language.

#### Scenario: From home to blog
- **WHEN** a reader is on `/` or `/es/`
- **THEN** its navigation has a link to `/blog/` or `/es/blog/`, respectively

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

### Requirement: Works
The works section SHALL show each project of the previous site whose own site still works, with its name, type, image and link. Its heading SHALL say that they are websites that the author has worked on.

#### Scenario: Project list
- **WHEN** a home page is built
- **THEN** its works section lists the projects of the previous site, except Haburi and Uterqüe, in the same order, with the same links but always over `https`, and each image has the name of its project as alternative text or next to it

#### Scenario: Heading of the works
- **WHEN** a home page is built
- **THEN** the heading of the section `#portfolio` is "Check out some of the websites I've worked on" in English and "Echa un vistazo a algunas de las webs en las que he trabajado" in Spanish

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

### Requirement: Personal projects
Each home page SHALL show the personal projects of the author, in the order of their content file, each with its name, a text, its technologies or practices and a link to its repository. A project SHALL have a link to a demo or to an article only if it has one. The section SHALL have no images.

#### Scenario: Same projects as the content file
- **WHEN** a home page is built
- **THEN** its personal projects are those of the content file, in the same order, each with its name, the text in the language of the page, its technologies and practices in the order of the file, and its links

#### Scenario: First projects
- **WHEN** a home page is built
- **THEN** its personal projects include "Governed cache invalidation", with that name on both pages and links to its demo, to the article on governed cache invalidation in the language of the page and to its repository, in that order, and this website, with links to its repository and its article and none to a demo

#### Scenario: Name in English
- **WHEN** a personal project has its name only in English
- **THEN** both home pages show that name, and the one in Spanish declares it as English

#### Scenario: Demo that is not in Spanish
- **WHEN** a personal project has a demo that is not in Spanish
- **THEN** the text of its link is "Demo" on the page in English and "Demo (en inglés)" on the page in Spanish

#### Scenario: Link to an article
- **WHEN** a personal project has an article
- **THEN** its link leads to the article in the language of the page

#### Scenario: Same projects in both languages
- **WHEN** the personal projects of the two home pages are compared
- **THEN** they are the same, in the same order, with the same technologies and practices, repositories and demos

#### Scenario: Links told apart by their name
- **WHEN** the accessible names of the links of the section are collected
- **THEN** each one starts with the visible text of its link and includes the name of its project, and no two are equal

#### Scenario: Incomplete project
- **WHEN** a project of the content file has no repository, lacks its text in one language or names an article that does not exist
- **THEN** the build fails

#### Scenario: No images
- **WHEN** a home page is built
- **THEN** its personal projects section has no image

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
