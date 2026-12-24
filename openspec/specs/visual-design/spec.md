# visual-design Specification

## Purpose

Defines the look that every page of the site shares, so that new pages, demos and applications stay consistent with it and its decoration never gets in the way of the content.

## Requirements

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
The header of the home, blog and article pages SHALL have a decorative picture of a swell, made of faint lines that turn into source code. Every text of the header SHALL keep a contrast of at least 4.5:1 with what is behind it, and the code SHALL NOT be behind any text, at any width from 320 pixels. The size of the picture SHALL NOT grow with the window.

#### Scenario: Readable text over the lines
- **WHEN** a page is opened at 320, 412, 768, 1024, 1280, 1920 and 2560 pixels wide, and the texts of its header are made transparent
- **THEN** every pixel inside the box of each line of text has a contrast of at least 4.5:1 with the colour of that text

#### Scenario: No code behind a text
- **WHEN** a page is opened at the same widths without the picture of the lines, and the texts of its header are made transparent
- **THEN** every pixel inside the box of each line of text has the background colour of the header

#### Scenario: Very wide window
- **WHEN** a home page is opened at 1280 and at 2560 pixels wide
- **THEN** the picture has the same scale in both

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
- **THEN** the title of each section is to the left of its content, the date of each job is to the left of its description, and the eight projects form four rows of two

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

#### Scenario: Centred content
- **WHEN** an article is opened at 768, 1280 or 1920 pixels wide
- **THEN** the paragraphs, headings, images and code below its header are centred in the window

#### Scenario: Title of an article
- **WHEN** an article is opened at 412, 768, 960, 1280 or 1920 pixels wide
- **THEN** its title and its date start at the same distance from the left of the window as its text

### Requirement: Menu always at hand
The header with the menu SHALL stay at the top of the window while the visitor scrolls, and SHALL NOT cover the title of a section opened from it. In a window lower than 480 pixels or narrower than 320 it SHALL scroll with the page, so that it does not hide the content; both limits grow with the font size set in the browser. The page SHALL glide to the section, except for a visitor whose system asks for less motion.

#### Scenario: From one section to another
- **WHEN** a visitor opens each section of a home page from the menu, one after another, at 320, 412 and 1280 pixels wide
- **THEN** the menu is visible at the top of the window each time, and the title of the section is below it

#### Scenario: Movement
- **WHEN** a visitor opens a section from the menu, with and without the system preference for reduced motion
- **THEN** the page jumps to the section with the preference, and passes through the places in between without it

#### Scenario: Low window
- **WHEN** the contact section of a home page is opened in a window of 320 by 256 pixels
- **THEN** the menu is not in view

### Requirement: Icons of the profiles
Each link to a public profile SHALL show the icon of its service next to its name. The icon SHALL be decoration only: the name stays as the text of the link.

#### Scenario: Icons shown
- **WHEN** a home page is opened
- **THEN** each link to LinkedIn, GitHub and X has its own icon and its name

#### Scenario: Icons with forced colours
- **WHEN** a home page is opened with the forced colours of the system, such as the high contrast of Windows
- **THEN** each icon has the colour of its link

### Requirement: Year of the last publication
The footer SHALL show, next to the copyright, the year in which the site was last built, so that nobody has to update it by hand.

#### Scenario: Year in the footer
- **WHEN** the site is built
- **THEN** the footer of every page that has one shows "© Copyright" followed by the year of the build
