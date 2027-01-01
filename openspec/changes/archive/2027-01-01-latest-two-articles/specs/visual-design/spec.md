# visual-design Specification Delta

## MODIFIED Requirements

### Requirement: Coloured areas
Every page SHALL have a header with the deep turquoise background, which holds its main heading. The home pages SHALL use the same background in the contact section, and every page with a footer SHALL use it there.

#### Scenario: Header of a page
- **WHEN** any page, including the error page, is opened with either colour scheme
- **THEN** the background behind its `h1` is the deep turquoise

#### Scenario: End of a page
- **WHEN** a home page is opened with either colour scheme
- **THEN** the background of its contact section and of its footer is the deep turquoise

#### Scenario: Reading areas
- **WHEN** a home page is opened
- **THEN** the about, personal projects, latest articles and resume sections have the plain background of the page, and the works section a different one
