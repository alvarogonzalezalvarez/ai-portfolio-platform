# Spec Delta

## ADDED Requirements

### Requirement: Portrait on the blog
The header of the blog page SHALL show the portrait of the author in a circle, with the art around it as on the home page.

#### Scenario: Same place as on the home page
- **WHEN** a home page and a blog page are opened at 1280 pixels wide
- **THEN** the portrait has the same size and the same distance from the left of the window in both, and it is a circle

#### Scenario: Blog on a phone
- **WHEN** a home page and a blog page are opened at 412 pixels wide
- **THEN** the portrait has the same size and position from the left in both, above the heading

### Requirement: Cover of an article
The header of an article SHALL show the cover image of the article, whole and sharp, in the place that the portrait has on the other pages and with the art around it. On a phone it SHALL be small, so that the title stays near the top.

#### Scenario: Wide window
- **WHEN** an article is opened at 1280 pixels wide
- **THEN** its header shows its cover to the right of the title, with the proportions of the file and its right edge where the portrait has it on the home page, and does not show the portrait

#### Scenario: Phone
- **WHEN** an article is opened at 412 pixels wide
- **THEN** its cover is above the title and at most 100 pixels high

### Requirement: Compact list of articles
The entries of the blog list SHALL take little height, so that several articles can be scanned at once.

#### Scenario: Wide window
- **WHEN** a blog page is opened at 1280 pixels wide
- **THEN** the image of each article is to the left of its title, and each entry is at most 320 pixels high

#### Scenario: Phone
- **WHEN** a blog page is opened at 412 pixels wide
- **THEN** the image of each article is at most a third of the width of the window, beside its title

## MODIFIED Requirements

### Requirement: Header art
The header of the home, blog and article pages SHALL have a decorative picture of a swell, made of faint lines that turn into source code. Every text of the header SHALL keep a contrast of at least 4.5:1 with what is behind it, and the code SHALL NOT be behind any text, at any width from 320 pixels. The size of the picture SHALL NOT grow with the window.

#### Scenario: Readable text over the lines
- **WHEN** a page is opened at 320, 412, 768, 1024, 1280, 1920 and 2560 pixels wide, and the texts of its header are made transparent
- **THEN** every pixel inside the box of each line of text has a contrast of at least 4.5:1 with the colour of that text

#### Scenario: No code behind a text
- **WHEN** a page is opened at the same widths without the picture of the lines, and the texts of its header are made transparent
- **THEN** every pixel inside the box of each line of text has the background colour of the header, or the plain background of the tag that holds it

#### Scenario: Very wide window
- **WHEN** a home page is opened at 1280 and at 2560 pixels wide
- **THEN** the picture has the same scale in both

#### Scenario: Decoration only
- **WHEN** a page is read by its markup or by its accessibility tree
- **THEN** the picture has no element, text or name in it

#### Scenario: Phones
- **WHEN** a home page, a blog page or an article is opened at 412 pixels wide
- **THEN** its header shows the code to the right of the portrait or the cover, and the picture of the lines is not downloaded
