# Spec Delta

## MODIFIED Requirements

### Requirement: Migrated article
The site SHALL serve the 2016 article at `/blog/github-pages-cloudflare-and-google-domains-epic-win/` with the text, images, links and publication date it had on the previous site. The only addition to its text SHALL be the notice of the links that open in a new tab.

#### Scenario: Text matches the previous site
- **WHEN** the recorded texts of the article are compared with the new page, without the notices of a new tab
- **THEN** all of them are present in the same order

#### Scenario: Headings are headings
- **WHEN** the article is built
- **THEN** each of its section titles is a heading element, without `#` characters, and no heading level is skipped

#### Scenario: Images of the article
- **WHEN** the article is built
- **THEN** each image of the previous article is present, with its alternative text and its width and height
