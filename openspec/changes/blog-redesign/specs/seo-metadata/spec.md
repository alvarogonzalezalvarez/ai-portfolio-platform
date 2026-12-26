# Spec Delta

## ADDED Requirements

### Requirement: Blog page describes the blog
The title of each blog page SHALL start with the name of the author and say that it is a blog, and its title and description SHALL fit in a search result.

#### Scenario: Title and description
- **WHEN** a blog page is built
- **THEN** its title starts with "Álvaro González" and includes "Blog", and has 65 characters or fewer, its description has 160 or fewer, and its `h1` is "Álvaro González"

#### Scenario: Different from the home page
- **WHEN** a blog page and the home page in the same language are compared
- **THEN** their titles, their descriptions and the introductions below their `h1` are different

#### Scenario: Former subjects
- **WHEN** a blog page is built
- **THEN** its title and its description do not name Java, JavaScript or WebSphere Commerce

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

### Requirement: Blog texts are preserved
Until a later change updates it, the 2016 article in English SHALL keep the title, meta description and `h1` that it had on the previous site.

#### Scenario: Blog texts match the previous site
- **WHEN** the English article is built
- **THEN** its title, meta description and `h1` equal the recorded texts of the previous site
