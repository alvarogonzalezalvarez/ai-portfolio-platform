# Spec Delta

## MODIFIED Requirements

### Requirement: Link previews
Every indexable page SHALL declare the Open Graph type, title, description, URL, site name and image, and the Twitter card, title, description, image, site and creator. They SHALL be consistent with its title, description and canonical URL.

#### Scenario: Preview matches the page
- **WHEN** an indexable page is built
- **THEN** its Open Graph title, description and URL equal its title, meta description and canonical URL, and its Twitter title and description equal the Open Graph ones

#### Scenario: Preview images match the previous site
- **WHEN** a page that existed on the previous site is built
- **THEN** its `og:image`, Twitter image, Twitter card type, `twitter:site` and `twitter:creator` equal the recorded values

#### Scenario: Preview images exist
- **WHEN** an indexable page is built
- **THEN** its preview images are absolute URLs on `https://alvarogonzalezalvarez.com` that the site serves

#### Scenario: Article preview
- **WHEN** an article is built
- **THEN** its Open Graph type is `article`, and it declares its publication date and its tag

## ADDED Requirements

### Requirement: Blog texts are preserved
Until a later change updates them, `/blog/` and the 2016 article in English SHALL keep the title, meta description and `h1` that they had on the previous site.

#### Scenario: Blog texts match the previous site
- **WHEN** `/blog/` and the English article are built
- **THEN** their title, meta description and `h1` equal the recorded texts of the previous site

### Requirement: Favicon
Every page, including the error page, SHALL declare `/favicon.png` as its icon.

#### Scenario: Icon link
- **WHEN** a page is built
- **THEN** it has one icon link, which leads to `/favicon.png`, and the site serves that file

### Requirement: Article structured data
Every article SHALL include JSON-LD that describes it as an `Article` with its headline, description, image, publication and modification dates, language and URL. Its author SHALL be `https://alvarogonzalezalvarez.com/#person`.

#### Scenario: Article data matches the page
- **WHEN** an article is built
- **THEN** the headline, description, date, URL and language of its JSON-LD equal its `h1`, meta description, visible date, canonical URL and declared language

#### Scenario: Same author as the home page
- **WHEN** the JSON-LD of an article and of the home page are compared
- **THEN** their `Person` data are identical, and every reference in the article resolves to a node in the same page
