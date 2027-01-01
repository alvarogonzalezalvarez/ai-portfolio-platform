# Spec Delta

## MODIFIED Requirements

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
