# Spec Delta

## ADDED Requirements

### Requirement: Author of an article
Every article SHALL name its author in its metadata, for the services that do not read structured data.

#### Scenario: Author declared
- **WHEN** an article is built
- **THEN** it has exactly one `author` meta element, whose content is the name of `#person` in its JSON-LD and appears in the header of the article
