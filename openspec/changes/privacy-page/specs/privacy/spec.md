# Spec Delta

## Purpose

Defines how the site tells its visitors which data is collected, who receives it and what for, and how that page stays true when the services of the site change.

## ADDED Requirements

### Requirement: Privacy page
The site SHALL serve an indexable page on privacy at `/privacy/` in English and at `/es/privacidad/` in Spanish, with the texts that the author approved.

#### Scenario: Page in each language
- **WHEN** a client requests `/privacy/` or `/es/privacidad/`
- **THEN** the site answers with status 200 and a page in that language, whose `h1` is "Privacy" or "Privacidad"

#### Scenario: Variants of the address
- **WHEN** a client requests either address without its final slash, or followed by `index.html`
- **THEN** the site answers with a 301 to the address of the page

#### Scenario: Approved texts
- **WHEN** either version is built
- **THEN** its main content has every text of its content file, in the same order

#### Scenario: Search result
- **WHEN** either version is built
- **THEN** its title has 65 characters or fewer, and its description has 160 or fewer

### Requirement: Content of the privacy page
The privacy page SHALL say who is responsible for the data and how to write to them, what is collected, who receives it, what for, on what legal basis and for how long, the rights of the visitor and where to complain.

#### Scenario: Person responsible
- **WHEN** either version is built
- **THEN** its first section has the full name of the author and a `mailto:` link to `contact@alvarogonzalezalvarez.com`, and the page has no other email address and no telephone link

#### Scenario: Sections
- **WHEN** either version is built
- **THEN** it has a second-level heading for each of these subjects, in this order: person responsible, visiting the website, visit statistics, comments, reasons, data outside the European Union, and rights

#### Scenario: Policies of the services
- **WHEN** the links of either version are collected
- **THEN** they include the privacy policies of Cloudflare, giscus and GitHub, and the website of the Spanish Data Protection Agency

#### Scenario: Date
- **WHEN** either version is built
- **THEN** it shows the date of its last update, in the language of the page and in a form that a program can read

### Requirement: Same privacy page in both languages
Both versions of the privacy page SHALL say the same.

#### Scenario: Same structure
- **WHEN** both versions are compared
- **THEN** they have the same sequence of headings, paragraphs and lists, the same links to other sites in the same order, and the same date

#### Scenario: Own texts
- **WHEN** both versions are compared
- **THEN** their titles, descriptions, headings and paragraphs are different

### Requirement: Privacy page within reach
Every page SHALL have a visible link to the privacy page in its own language, which works without JavaScript.

#### Scenario: Footer
- **WHEN** a page with a footer is built
- **THEN** its footer has one link to the privacy page, named "Privacy" on the pages in English and "Privacidad" on those in Spanish

#### Scenario: Error page
- **WHEN** the error page is built
- **THEN** the text in each language has a link to the privacy page in that language

### Requirement: Every service is named
The privacy page SHALL name every service of another company that a script of the site contacts.

#### Scenario: Services in the scripts
- **WHEN** the addresses of other hosts in the scripts of the built pages are collected
- **THEN** each host belongs to a service that both versions of the privacy page name

#### Scenario: New service
- **WHEN** a script names a host that no known service has
- **THEN** verification fails and names the host

#### Scenario: Analytics announced
- **WHEN** either version is built
- **THEN** it names Cloudflare Web Analytics, giscus and GitHub
