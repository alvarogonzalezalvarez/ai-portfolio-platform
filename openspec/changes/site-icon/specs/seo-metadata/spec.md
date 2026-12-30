# Spec Delta

## MODIFIED Requirements

### Requirement: Favicon
Every page, including the error page, SHALL declare two versions of its icon: `/favicon.png` and, for the browsers that read it, `/favicon.svg`. Both SHALL show the same drawing, in white on the deep colour of the site, and stay sharp on dense screens.

#### Scenario: Icon link
- **WHEN** a page is built
- **THEN** it has two icon links, which lead to `/favicon.png` and `/favicon.svg` with their content types, and the site serves both files

#### Scenario: Size of the PNG icon
- **WHEN** `/favicon.png` is read
- **THEN** it is a square PNG of 96 pixels, and its icon link declares that size

#### Scenario: SVG icon stands alone
- **WHEN** `/favicon.svg` is read
- **THEN** it is square, its letter is a shape and not text that needs a font, and it loads no other file

#### Scenario: Colours of the icon
- **WHEN** the colours of `/favicon.svg` are read
- **THEN** they are only white and the deep colour of the site

## ADDED Requirements

### Requirement: Home screen icon
Every page, including the error page, SHALL declare `/apple-touch-icon.png` as the icon for the home screen of a phone.

#### Scenario: Home screen icon link
- **WHEN** a page is built
- **THEN** it has one `apple-touch-icon` link, which leads to `/apple-touch-icon.png`, and the site serves that file

#### Scenario: Home screen icon fills its square
- **WHEN** `/apple-touch-icon.png` is read
- **THEN** it is a PNG of 180×180 pixels without transparency, because the phone rounds the corners by itself
