# Spec Delta

## ADDED Requirements

### Requirement: Introduction of an article
The header of every article SHALL show the description of the article as an introduction, once, between its title and its date.

#### Scenario: Same text as the search result
- **WHEN** either version of an article is built
- **THEN** its header has one introduction, whose text is the one of its `description` metadata

#### Scenario: Position
- **WHEN** an article is opened at 412 and at 1280 pixels wide
- **THEN** its introduction is below the whole title and above the date

#### Scenario: Looks like the other introductions
- **WHEN** an article and the home page in the same language are opened at the same width
- **THEN** both introductions have the same font, size, style and colour, and the one of the article is larger than its paragraphs
