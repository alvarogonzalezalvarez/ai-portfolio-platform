# Spec Delta

## MODIFIED Requirements

### Requirement: Link previews
Every indexable page SHALL declare the Open Graph type, title, description, URL, site name and image, and the Twitter card, title, description, image, site and creator. They SHALL be consistent with its title, description and canonical URL.

#### Scenario: Preview matches the page
- **WHEN** an indexable page is built
- **THEN** its Open Graph title, description and URL equal its title, meta description and canonical URL, and its Twitter title and description equal the Open Graph ones

#### Scenario: Article preview matches the previous site
- **WHEN** an article that existed on the previous site is built
- **THEN** its `og:image`, Twitter image and Twitter card type equal the recorded values

#### Scenario: Account matches the previous site
- **WHEN** a page that existed on the previous site is built
- **THEN** its `twitter:site` and `twitter:creator` equal the recorded values

#### Scenario: Preview images exist
- **WHEN** an indexable page is built
- **THEN** its preview images are absolute URLs on `https://alvarogonzalezalvarez.com` that the site serves

#### Scenario: Article preview
- **WHEN** an article is built
- **THEN** its Open Graph type is `article`, and it declares its publication date and its tag

## ADDED Requirements

### Requirement: Preview picture of the author
The home page and the blog index of each language SHALL have a preview picture in that language, large enough for a large card, and SHALL describe it in text.

#### Scenario: Large card
- **WHEN** a home page or a blog index is built
- **THEN** its Twitter card is `summary_large_image`, and its `og:image` and Twitter image are the same URL

#### Scenario: Picture of each language
- **WHEN** the home pages and blog indexes are compared
- **THEN** those in the same language have the same preview picture, and those in different languages have different ones

#### Scenario: Size of the picture
- **WHEN** the file of a preview picture is read
- **THEN** it is a JPEG of 1200 × 630 pixels and at most 300 kB, without EXIF, XMP or IPTC metadata, and the page declares that width and height

#### Scenario: Description of the picture
- **WHEN** a home page or a blog index is built
- **THEN** its `og:image:alt` and `twitter:image:alt` are equal and include the text of the title of the home page in its language, without the separator between the name and the job title
