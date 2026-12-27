# Spec Delta

## ADDED Requirements

### Requirement: Capital letter of an article
The text of every article SHALL start with a capital letter three lines high, in the accent colour. A browser that cannot draw it SHALL show that letter like the rest of the text.

#### Scenario: Size and place
- **WHEN** an article is opened at 320, 412 and 1280 pixels wide
- **THEN** the first three lines of its text start at the right of its first letter, and any other line of that paragraph starts at the left edge of the text

#### Scenario: Only one
- **WHEN** an article is opened
- **THEN** no other paragraph of it starts with a capital letter of that kind

#### Scenario: Readable in both schemes
- **WHEN** an article is opened with either colour scheme
- **THEN** the capital letter has a contrast of at least 4.5:1 with its background

#### Scenario: Same word
- **WHEN** the first paragraph of an article is read by its accessibility tree
- **THEN** its first word is whole, without a space or a break after the capital letter

## MODIFIED Requirements

### Requirement: Own fonts
Headings and the capital letter of an article SHALL use a serif font, and the rest of the text a sans-serif one. The site SHALL serve both itself, and the text SHALL be visible while they load.

#### Scenario: No third party
- **WHEN** a page is loaded
- **THEN** every request it makes goes to the host of the page

#### Scenario: Fonts are used
- **WHEN** a page has finished loading
- **THEN** its `h1` is shown with the serif font of the site and its paragraphs with the sans-serif one, except for the capital letter of an article, which has the serif one

#### Scenario: Fonts are missing
- **WHEN** the font files cannot be loaded
- **THEN** all the texts of the page are visible, with a font of the system

#### Scenario: Accented letters
- **WHEN** the texts of the pages in English and Spanish are compared with the letters in the font files
- **THEN** no letter or digit is missing from them
