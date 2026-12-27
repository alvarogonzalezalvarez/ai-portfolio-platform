# Spec Delta

## Purpose

Defines how the links to other websites open, and how a reader who cannot see the screen knows it before following one.

## ADDED Requirements

### Requirement: Links to other websites open in a new tab
Every link of a page to an `http` or `https` address on a host other than the one of the site SHALL open in a new tab, without JavaScript. The page that opens SHALL NOT be able to control the page of the site.

#### Scenario: Every external link
- **WHEN** the links to other hosts of every built page are collected
- **THEN** each one declares that it opens in a new tab, including those of the public profiles, the projects, the text of the articles and the comments section

#### Scenario: Following a link without JavaScript
- **WHEN** a reader with JavaScript off follows a link to another website
- **THEN** it opens in a new tab, and the page of the site stays open at the same address

#### Scenario: No control over the site
- **WHEN** a link to another website has opened its tab
- **THEN** the page in that tab has no reference to the page of the site that opened it

### Requirement: Other links open in the same tab
Links to a page or file of the site, links to a section and `mailto:` links SHALL NOT open in a new tab or have the notice of one.

#### Scenario: Links that stay
- **WHEN** the links of every built page that do not lead to another host over `http` or `https` are collected
- **THEN** none declares a new tab, and none has the notice

### Requirement: Notice of the new tab
Every link to another website SHALL end its accessible name with "(opens in a new tab)" on the pages in English and "(se abre en una pestaña nueva)" on those in Spanish. The notice SHALL NOT be visible or change the layout of the page.

#### Scenario: Accessible name
- **WHEN** the accessible name of a link to another website is computed in a browser
- **THEN** it is the name that the link shows, or the one of its project, then a space and the notice in the language of the page, once

#### Scenario: Nothing on the screen
- **WHEN** a home page and an article are opened at 320, 412 and 1280 pixels wide, with their notices and after removing them
- **THEN** both screenshots are the same

#### Scenario: Link in a table that scrolls
- **WHEN** an article has a table wider than a window of 320 pixels, with a link to another website in its last column
- **THEN** the page does not scroll sideways

### Requirement: Notice only on the pages
The Markdown versions and the feeds SHALL NOT have the notice, or any mark of the new tab.

#### Scenario: Markdown versions and feeds
- **WHEN** the Markdown versions and the feeds are built
- **THEN** none of them has the notice in either language, and no link in a feed declares a new tab
