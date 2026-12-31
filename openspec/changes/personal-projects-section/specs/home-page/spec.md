# Spec Delta

## ADDED Requirements

### Requirement: Personal projects
Each home page SHALL show the personal projects of the author, in the order of their content file, each with its name, a text, its technologies and a link to its repository. A project SHALL have a link to a demo or to an article only if it has one. The section SHALL have no images.

#### Scenario: Same projects as the content file
- **WHEN** a home page is built
- **THEN** its personal projects are those of the content file, in the same order, each with the name and the text in the language of the page, its technologies and its links

#### Scenario: First projects
- **WHEN** a home page is built
- **THEN** its personal projects include governed cache invalidation, with links to its repository and its demo and none to an article, and this website, with links to its repository and its article and none to a demo

#### Scenario: Link to an article
- **WHEN** a personal project has an article
- **THEN** its link leads to the article in the language of the page

#### Scenario: Same projects in both languages
- **WHEN** the personal projects of the two home pages are compared
- **THEN** they are the same, in the same order, with the same technologies, repositories and demos

#### Scenario: Links told apart by their name
- **WHEN** the accessible names of the links of the section are collected
- **THEN** each one starts with the visible text of its link and includes the name of its project, and no two are equal

#### Scenario: Incomplete project
- **WHEN** a project of the content file has no repository, lacks a text in one language or names an article that does not exist
- **THEN** the build fails

#### Scenario: No images
- **WHEN** a home page is built
- **THEN** its personal projects section has no image

## MODIFIED Requirements

### Requirement: Home page sections
Each home page SHALL have, in this order, the sections about, personal projects, latest article, resume, works and contact. The resume SHALL cover work, certifications, courses, education and skills.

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

## RENAMED Requirements

- FROM: `### Requirement: Projects`
- TO: `### Requirement: Works`
