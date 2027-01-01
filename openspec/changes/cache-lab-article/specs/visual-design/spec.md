# Spec Delta

## MODIFIED Requirements

### Requirement: Capital letter of an article
The text of every article SHALL start with a capital letter three lines high, in the accent colour. A browser that cannot draw it SHALL show that letter like the rest of the text. An opening question mark before the letter SHALL be drawn with it, in the same size and colour.

#### Scenario: Size and place
- **WHEN** an article whose text starts with a letter is opened at 320, 412 and 1280 pixels wide
- **THEN** the first three lines of its text start at the right of its first letter, and any other line of that paragraph starts at the left edge of the text

#### Scenario: Opening question mark
- **WHEN** an article whose text starts with "¿" is opened at 320, 412 and 1280 pixels wide
- **THEN** the sign and the letter after it have the same size and colour, the first four lines of the text start at the right of that letter, and any other line of that paragraph starts at the left edge of the text

#### Scenario: Only one
- **WHEN** an article is opened
- **THEN** no other paragraph of it starts with a capital letter of that kind

#### Scenario: Readable in both schemes
- **WHEN** an article is opened with either colour scheme
- **THEN** the capital letter has a contrast of at least 4.5:1 with its background

#### Scenario: Same word
- **WHEN** the first paragraph of an article is read by its accessibility tree
- **THEN** its first word is whole, without a space or a break after the capital letter
