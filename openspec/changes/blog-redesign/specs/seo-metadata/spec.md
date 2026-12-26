# Spec Delta

## ADDED Requirements

### Requirement: Preview of a tag page
Every tag page SHALL have one title and one description that name its tag, and a link preview with them, its own URL and the preview picture of its language.

#### Scenario: Shared tag page
- **WHEN** a tag page is built
- **THEN** its title and its meta description include the name of the tag, its Open Graph title, description and URL equal its title, its description and its absolute URL, and its preview picture is the one of the blog page in the same language

## MODIFIED Requirements

### Requirement: Link previews
Every indexable page SHALL declare the Open Graph type, title, description, URL, site name and image, and the Twitter card, title, description, image, site and creator. They SHALL be consistent with its title, description and canonical URL.

#### Scenario: Preview matches the page
- **WHEN** an indexable page is built
- **THEN** its Open Graph title, description and URL equal its title, meta description and canonical URL, and its Twitter title and description equal the Open Graph ones

#### Scenario: Preview images match the previous site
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
- **THEN** its Open Graph type is `article`, and it declares its publication date and one `article:tag` for each of its tags, in the order in which the page shows them

### Requirement: Error page is not indexed
The error page SHALL ask not to be indexed, and SHALL declare no canonical or alternate URL. Apart from the tag pages of the blog, no other page SHALL ask not to be indexed in its own content.

#### Scenario: Only the error page is excluded
- **WHEN** the site is built
- **THEN** the error page and the tag pages are the only pages with `noindex`

### Requirement: Blog texts are preserved
Until a later change updates them, `/blog/` and the 2016 article in English SHALL keep the title and the meta description that they had on the previous site, and the article SHALL also keep its `h1`.

#### Scenario: Blog texts match the previous site
- **WHEN** `/blog/` and the English article are built
- **THEN** their title and meta description, and the `h1` of the article, equal the recorded texts of the previous site
