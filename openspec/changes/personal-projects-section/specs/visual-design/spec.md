# Spec Delta

## ADDED Requirements

### Requirement: Compact menu
The links of the menu of a home page SHALL take at most three lines in a window 320 pixels wide, two from 412 pixels and one from 704 pixels, with all of them visible.

#### Scenario: Lines of the menu
- **WHEN** a home page is opened in either language at 320, 412, 704 and 1280 pixels wide
- **THEN** its menu shows all its links, in at most three, two, one and one lines, respectively

## MODIFIED Requirements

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
- **THEN** the about, personal projects, latest article and resume sections have the plain background of the page, and the works section a different one

### Requirement: Layout adapts to the width
On a wide window, the home page SHALL show the title of each section after the first beside its content, the dates of each resume entry beside its description, the works in two columns and the personal projects in one. On a phone, all of them SHALL be in a single column.

#### Scenario: Wide window
- **WHEN** a home page is opened at 1280 pixels wide
- **THEN** the title of each section is to the left of its content, the date of each job is to the left of its description, the eight works form four rows of two, and each personal project has its own row

#### Scenario: Phone
- **WHEN** a home page is opened at 412 pixels wide
- **THEN** the title of each section is above its content, the date of each job is above its description, and each work and each personal project has its own row

#### Scenario: Reading order
- **WHEN** a home page is read by its markup
- **THEN** the title of each job comes before its company and dates, and those before its description
