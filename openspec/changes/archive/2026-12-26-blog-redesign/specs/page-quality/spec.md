# Spec Delta

## ADDED Requirements

### Requirement: Main content of the blog appears soon
The largest element of the first screen of each blog page SHALL appear within 1.2 seconds, in the median of three Lighthouse runs on a mobile profile.

#### Scenario: Blog page on a phone
- **WHEN** Lighthouse measures `/blog/` and `/es/blog/`
- **THEN** the median of their Largest Contentful Paint is 1.2 seconds or less

#### Scenario: Slower page
- **WHEN** one of them takes longer
- **THEN** verification in CI fails and names the page and the time
