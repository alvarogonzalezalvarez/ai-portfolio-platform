# Spec Delta

## MODIFIED Requirements

### Requirement: Own fonts
Headings and the capital letter of an article SHALL use a serif font, and the rest of the text a sans-serif one. The site SHALL serve both itself, and the text SHALL be visible while they load.

#### Scenario: No third party
- **WHEN** a page is loaded, and its reader has not got near the comments of an article
- **THEN** every request it makes goes to the host of the page or, only on the domain, to the analytics service

#### Scenario: Fonts are used
- **WHEN** a page has finished loading
- **THEN** its `h1` is shown with the serif font of the site and its paragraphs with the sans-serif one, except for the capital letter of an article, which has the serif one

#### Scenario: Fonts are missing
- **WHEN** the font files cannot be loaded
- **THEN** all the texts of the page are visible, with a font of the system

#### Scenario: Accented letters
- **WHEN** the texts of the pages in English and Spanish are compared with the letters in the font files
- **THEN** no letter or digit is missing from them
