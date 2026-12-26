# page-quality Specification

## Purpose

Defines the accessibility and performance level that every page keeps, so that no change makes the site worse without being noticed.

## Requirements

### Requirement: Accessible pages
Every page, including the error page, SHALL have no violation of WCAG 2.2 levels A and AA that an automated check can detect.

#### Scenario: Automated accessibility check
- **WHEN** a page is checked in a browser with the light and the dark colour scheme, at phone and desktop widths
- **THEN** no violation is reported

#### Scenario: Violation found
- **WHEN** a page has a violation
- **THEN** verification in CI fails and names the page, the rule and the element

### Requirement: No horizontal scrolling
Every page SHALL fit the width of the screen from 320 CSS pixels.

#### Scenario: Narrow screen
- **WHEN** a page is opened in a window 320 CSS pixels wide
- **THEN** its content is not wider than the window

### Requirement: Page scores
Every indexable page SHALL score at least 95 for performance and best practices, and 100 for accessibility and SEO, in the median of three Lighthouse runs on a mobile profile.

#### Scenario: Score below the minimum
- **WHEN** a page scores below a minimum
- **THEN** verification in CI fails and names the page, the category and the score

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

### Requirement: Main content of the blog appears soon
The largest element of the first screen of each blog page SHALL appear within 1.2 seconds, in the median of three Lighthouse runs on a mobile profile.

#### Scenario: Blog page on a phone
- **WHEN** Lighthouse measures `/blog/` and `/es/blog/`
- **THEN** the median of their Largest Contentful Paint is 1.2 seconds or less

#### Scenario: Slower page
- **WHEN** one of them takes longer
- **THEN** verification in CI fails and names the page and the time
