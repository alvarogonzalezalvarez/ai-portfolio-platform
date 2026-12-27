# Spec Delta

## MODIFIED Requirements

### Requirement: Contact without a form
Each home page SHALL show the contact email address as a link that opens an email, and links to the author's public profiles. It SHALL NOT have a form. Its footer, right below, SHALL NOT repeat the address or the profiles.

#### Scenario: Contact by email
- **WHEN** a home page is built
- **THEN** its contact section has a `mailto:` link whose text is the same address, and no form

#### Scenario: Footer of a home page
- **WHEN** a home page is built
- **THEN** its footer has the copyright and the name of the author, and no link other than the one to the privacy page

#### Scenario: Public profiles
- **WHEN** a home page is built
- **THEN** it has a link with an accessible name to each profile listed in its structured data
