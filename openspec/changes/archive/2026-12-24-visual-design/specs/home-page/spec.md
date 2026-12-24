# Spec Delta

## ADDED Requirements

### Requirement: Portrait
Each home page SHALL show one portrait of the author, in a circle, in its first section, with the name of the author as alternative text.

#### Scenario: Portrait shown
- **WHEN** a home page is built
- **THEN** its first section has one image whose alternative text is the full name of the author, and no other section repeats it

#### Scenario: Circle
- **WHEN** a home page is opened at 412 and at 1280 pixels wide
- **THEN** the portrait is as wide as it is high, and is cut in a circle

#### Scenario: No private data in the file
- **WHEN** the metadata of the portrait file is read
- **THEN** it has no location, camera or date data

#### Scenario: Previous portrait
- **WHEN** a client requests `/images/alvaro-gonzalez-alvarez.jpg`
- **THEN** the site serves the same image as before
