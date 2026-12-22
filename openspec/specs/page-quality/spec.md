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
