# Spec Delta

## MODIFIED Requirements

### Requirement: Blog feed
The site SHALL serve an RSS 2.0 feed for each language, at `/blog/feed.xml` and `/es/blog/feed.xml`, with every published article in that language, its full content and one category for each of its tags. Its channel SHALL have the title and the description of the blog page. The 2016 article in English SHALL keep the identifier and publication date it had in the previous feed.

#### Scenario: Subscribers see no duplicates
- **WHEN** the English feed is compared with the recorded data of the previous one
- **THEN** the link of the channel, and the title, link, identifier and publication date of the 2016 article, are the same, and its first category is the recorded one

#### Scenario: Categories
- **WHEN** a feed is parsed
- **THEN** the categories of each item are the names of the tags of its article, in the same order

#### Scenario: Content works in a reader
- **WHEN** a feed is parsed
- **THEN** it is well-formed XML, each item has its full article, and every link and image in it is an absolute URL

#### Scenario: Feed discovery
- **WHEN** a blog page or an article is built
- **THEN** it declares the absolute URL of the feed in its language, and no other, as its RSS alternate

#### Scenario: Language of the feed
- **WHEN** a feed is parsed
- **THEN** its channel declares its language, links to the blog page in that language, and has its title and description

## ADDED Requirements

### Requirement: Article on how the site was built
The site SHALL serve an article on how this site was built with AI agents, at `/blog/building-a-website-with-ai-agents-and-spec-driven-development/` in English and at `/es/blog/crear-una-web-con-agentes-de-ia-y-spec-driven-development/` in Spanish.

#### Scenario: Newest article
- **WHEN** a client requests `/blog/` or `/es/blog/`
- **THEN** its list has the article in that language before the 2016 one, with a link to its URL

#### Scenario: Tables, diagrams and code
- **WHEN** either version of the article is built
- **THEN** its text has at least three tables, two diagrams and four blocks of code with a declared language

#### Scenario: Search result
- **WHEN** either version of the article is built
- **THEN** its title has 65 characters or fewer, and its description has 160 or fewer

#### Scenario: Links to the code do not change
- **WHEN** the links of the article to files of its repository on GitHub are collected
- **THEN** there is at least one, and each one names a full commit identifier instead of a branch

### Requirement: Same article in both languages
Both versions of every article SHALL have the same structure, the same publication date and the same cover. A diagram SHALL have its texts in the language of the page.

#### Scenario: Same structure
- **WHEN** both versions of an article are compared
- **THEN** they have the same sequence of headings, paragraphs, lists, tables, images and code blocks, and each table has the same number of rows and columns

#### Scenario: Same links
- **WHEN** the links of both versions of an article to other sites are compared
- **THEN** they are the same, in the same order

#### Scenario: Links inside the site
- **WHEN** the text of an article links to a page of the site that exists in both languages
- **THEN** the link leads to the version in the language of the article

#### Scenario: Own texts
- **WHEN** both versions of an article are compared
- **THEN** their titles, descriptions, `h1`, captions and alternative texts are different
