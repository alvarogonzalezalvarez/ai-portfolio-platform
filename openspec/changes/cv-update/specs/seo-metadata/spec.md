# Spec Delta

## ADDED Requirements

### Requirement: Home page describes the author
The title of each home page SHALL start with the name of the author, and its title and description SHALL fit in a search result.

#### Scenario: Title and description
- **WHEN** a home page is built
- **THEN** its title starts with "Álvaro González" and has 65 characters or fewer, its description has 160 or fewer, and its `h1` is "Álvaro González"

### Requirement: Job title matches the resume
The job title in the structured data SHALL be the one of the current job.

#### Scenario: Structured data and resume
- **WHEN** a home page is built
- **THEN** the job title of `#person` is "Software Architect", and the title of the first job starts with it

## REMOVED Requirements

### Requirement: Home page texts are preserved
**Reason**: It held until a later change updated the texts, and this change does so.
**Migration**: "Home page describes the author" takes its place. The blog keeps its own requirement.
