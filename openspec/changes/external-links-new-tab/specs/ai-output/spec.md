# Spec Delta

## MODIFIED Requirements

### Requirement: Same content as the page
Each Markdown version SHALL have all the main content of its page, in the same order, and nothing else apart from its metadata. It SHALL NOT include the header, the navigation or the footer of the site, or the notice of the links that open in a new tab.

#### Scenario: Same texts
- **WHEN** a Markdown version is rendered as HTML and compared with the main content of its page
- **THEN** both have the same sequence of texts, except for the notice of a new tab, which only the page has, and the same headings with the same levels

#### Scenario: Same links, images and code
- **WHEN** a Markdown version is rendered as HTML and compared with the main content of its page
- **THEN** both have the same links, the same images with the same alternative texts, and the same code blocks

#### Scenario: Tables
- **WHEN** the main content of a page has a table
- **THEN** its Markdown version has it as a Markdown table, with the same header, rows and cells, and with its caption as a paragraph before it

#### Scenario: Language of the code
- **WHEN** a block of code of a page declares its language
- **THEN** the same block of the Markdown version declares it too

#### Scenario: Only Markdown
- **WHEN** a Markdown version is read outside its code
- **THEN** it has no HTML tags
