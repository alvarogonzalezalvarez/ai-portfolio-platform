# Spec Delta

## Purpose

Defines the look that every page of the site shares, so that new pages, demos and applications stay consistent with it and its decoration never gets in the way of the content.

## ADDED Requirements

### Requirement: Colour scheme of the system
Every page SHALL follow the light or dark colour scheme of the visitor's system, without a control on the page.

#### Scenario: Light and dark
- **WHEN** a page is opened with the light scheme and then with the dark one
- **THEN** the background of its main content is lighter than its text in the dark scheme only

### Requirement: Coloured areas
Every page SHALL have a header with the deep turquoise background, which holds its main heading. The home pages SHALL use the same background in the contact section, and every page with a footer SHALL use it there.

#### Scenario: Header of a page
- **WHEN** any page, including the error page, is opened with either colour scheme
- **THEN** the background behind its `h1` is the deep turquoise

#### Scenario: End of a page
- **WHEN** a home page is opened with either colour scheme
- **THEN** the background of its contact section and of its footer is the deep turquoise

#### Scenario: Reading areas
- **WHEN** a home page is opened
- **THEN** the about and resume sections have the plain background of the page, and the projects section a different one

### Requirement: Own fonts
Headings SHALL use a serif font and the rest of the text a sans-serif one. The site SHALL serve both itself, and the text SHALL be visible while they load.

#### Scenario: No third party
- **WHEN** a page is loaded
- **THEN** every request it makes goes to the host of the page

#### Scenario: Fonts are used
- **WHEN** a page has finished loading
- **THEN** its `h1` is shown with the serif font of the site and its paragraphs with the sans-serif one

#### Scenario: Fonts are missing
- **WHEN** the font files cannot be loaded
- **THEN** all the texts of the page are visible, with a font of the system

#### Scenario: Accented letters
- **WHEN** the texts of the pages in English and Spanish are compared with the letters in the font files
- **THEN** no letter or digit is missing from them

### Requirement: Header art
The header of the home, blog and article pages SHALL have a decorative picture of a swell. The picture SHALL NOT be behind any text, at any width from 320 pixels.

#### Scenario: Text on a flat colour
- **WHEN** a page is opened at 320, 412, 768, 1024, 1280 and 1920 pixels wide, and the texts of its header are made transparent
- **THEN** every pixel inside the box of each text has the background colour of the header

#### Scenario: Decoration only
- **WHEN** a page is read by its markup or by its accessibility tree
- **THEN** the picture has no element, text or name in it

#### Scenario: Phones
- **WHEN** a blog page or an article is opened at 412 pixels wide
- **THEN** its header has no art

### Requirement: Layout adapts to the width
On a wide window, the home page SHALL show the title of each section after the first beside its content, the dates of each resume entry beside its description, and the projects in two columns. On a phone, all of them SHALL be in a single column.

#### Scenario: Wide window
- **WHEN** a home page is opened at 1280 pixels wide
- **THEN** the title of each section is to the left of its content, the date of each job is to the left of its description, and the ten projects form five rows of two

#### Scenario: Phone
- **WHEN** a home page is opened at 412 pixels wide
- **THEN** the title of each section is above its content, the date of each job is above its description, and each project has its own row

#### Scenario: Reading order
- **WHEN** a home page is read by its markup
- **THEN** the title of each job comes before its company and dates, and those before its description

### Requirement: Comfortable line length
The paragraphs of an article SHALL have at most 80 characters per line on average, at any width.

#### Scenario: Wide window
- **WHEN** an article is opened at 1920 pixels wide
- **THEN** its paragraphs of more than two lines have, on average, 80 characters per line or fewer
