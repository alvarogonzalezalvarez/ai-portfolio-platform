# Spec Delta

## ADDED Requirements

### Requirement: Visible keyboard focus
Every link SHALL show a visible outline when it receives focus from the keyboard, with a contrast of at least 3:1 against the background around it.

#### Scenario: Moving through a page
- **WHEN** a visitor moves through all the links of a page with the Tab key, with the light and the dark colour scheme
- **THEN** each link receives focus once, in the order of the page, and shows an outline with that contrast

### Requirement: Images are not enlarged
No page SHALL show an image larger than its file. The portrait SHALL have at least two pixels of its file for each CSS pixel.

#### Scenario: Image sizes
- **WHEN** a page is opened at 412, 768, 1280 and 1920 pixels wide
- **THEN** no image is wider, in CSS pixels, than its file, and the portrait is at most half as wide as its file

#### Scenario: Space is reserved
- **WHEN** a page is loaded on a phone profile
- **THEN** its cumulative layout shift is below 0.1
