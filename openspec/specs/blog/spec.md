# blog Specification

## Purpose

Defines the blog: the page that lists its articles, the articles themselves, the feed for readers and what happens with the blog URLs that no longer have a page.

## Requirements

### Requirement: Blog page
The site SHALL serve at `/blog/` in English, and at `/es/blog/` in Spanish, a page that lists every published article in that language, newest first, with its title, date, summary, image and tags.

#### Scenario: Article listed
- **WHEN** a client requests `/blog/`
- **THEN** the page lists "Github Pages, Cloudflare and Google Domains: Epic Win", dated 21 January 2016, with a link to its URL

#### Scenario: Article listed in Spanish
- **WHEN** a client requests `/es/blog/`
- **THEN** the page lists the translated title of the article, with its date written in Spanish and a link to its Spanish URL

#### Scenario: Tags listed
- **WHEN** a blog page is built
- **THEN** each article of its list shows the names of all its tags

#### Scenario: Order
- **WHEN** a list has several articles
- **THEN** each one has a publication date equal to or earlier than the one before it

#### Scenario: Way back
- **WHEN** a reader is on a blog page or on an article
- **THEN** the page has a link to the home page in the same language, and the article also has one to the blog page in the same language

### Requirement: Migrated article
The site SHALL serve the 2016 article at `/blog/github-pages-cloudflare-and-google-domains-epic-win/` with the text, images, links and publication date it had on the previous site.

#### Scenario: Text matches the previous site
- **WHEN** the recorded texts of the article are compared with the new page
- **THEN** all of them are present in the same order

#### Scenario: Headings are headings
- **WHEN** the article is built
- **THEN** each of its section titles is a heading element, without `#` characters, and no heading level is skipped

#### Scenario: Images of the article
- **WHEN** the article is built
- **THEN** each image of the previous article is present, with its alternative text and its width and height

### Requirement: Translated article
The site SHALL serve the Spanish translation of the 2016 article at `/es/blog/github-pages-cloudflare-y-google-domains-epic-win/`, with the same structure, images, links and publication date as the English one.

#### Scenario: Same structure
- **WHEN** both versions of the article are compared
- **THEN** they have the same sequence of headings, paragraphs, lists, images and code blocks, the same links and the same date

#### Scenario: Translated texts
- **WHEN** the Spanish article is built
- **THEN** its title, description, `h1` and the alternative text of its images are different from the English ones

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

### Requirement: Retired blog URLs
The site SHALL redirect to `/blog/`, with a 301, the category pages `java`, `javascript`, `web-technologies` and `websphere-commerce`, and the sample posts `image-animation-to-shopping-cart-using-dojo` and `deploying-a-jca-connector-in-websphere-commerce`, all below `/blog/`.

#### Scenario: Retired page
- **WHEN** a client requests one of those URLs, with a final slash, without it or with `index.html`
- **THEN** the site answers with a 301 to `/blog/`

#### Scenario: Unknown blog URL
- **WHEN** a client requests `/blog/does-not-exist/`, `/blog/java/does-not-exist/` or `/es/blog/does-not-exist/`
- **THEN** the site answers with status 404 and the error page

### Requirement: Tags of an article
Each article SHALL have between one and five tags, the same ones in both languages and in the same order. The name of each tag SHALL be written in the language of the page.

#### Scenario: Tags in an article
- **WHEN** an article is built
- **THEN** its header shows the names of all its tags

#### Scenario: Same tags in both languages
- **WHEN** the tags of both versions of an article are compared
- **THEN** they are the same tags of the list of the site, in the same order

#### Scenario: Unknown tag
- **WHEN** an article names a tag that is not in the list of tags of the site, or repeats one
- **THEN** the build or the verification fails and names the article

### Requirement: Filter by tag
The blog page SHALL have, before the list, a control to choose one tag of the site or all the articles. Choosing a tag SHALL leave in the list only the articles that have it, without JavaScript, without loading another page and without changing the URL.

#### Scenario: Before choosing
- **WHEN** a blog page is opened
- **THEN** the option for all the articles is chosen, and every article is shown

#### Scenario: Choosing a tag
- **WHEN** a reader without JavaScript chooses a tag
- **THEN** the articles with that tag are shown in the same order, the others are hidden also from screen readers, and the URL is the same

#### Scenario: Back to all
- **WHEN** a reader chooses all the articles after a tag
- **THEN** every article is shown again

#### Scenario: Options
- **WHEN** a blog page is built
- **THEN** its filter has the option for all and one for each tag of the site, with its name in the language of the page, and each tag has at least one article

#### Scenario: Keyboard and screen reader
- **WHEN** a reader uses the filter with the keyboard
- **THEN** every option can be chosen, the one with the focus shows an outline with a contrast of at least 3:1, and the group and its options have accessible names

### Requirement: Light article images
The blog list and the articles SHALL offer browsers a WebP copy of each PNG or JPEG image, lighter than the original, in a size that suits the screen. The original SHALL stay as the image of the markup, so that other readers get it, and at its URL.

#### Scenario: List on a phone
- **WHEN** a blog page is opened on a phone 412 pixels wide with 2.625 pixels of screen for each CSS pixel
- **THEN** each image of its list is a WebP file of at most 30 kB

#### Scenario: Images of an article
- **WHEN** an article is opened in a browser and read to the end
- **THEN** each PNG or JPEG image of its text is shown from a WebP file that weighs less than the file in its `src`

#### Scenario: Sharp images
- **WHEN** the WebP copies of an image are compared with the original
- **THEN** the widest one has the width of the original

#### Scenario: Images below the first screen
- **WHEN** a blog page lists more than three articles
- **THEN** the images from the fourth on are loaded only when the reader gets close to them

#### Scenario: Previews and feeds keep the originals
- **WHEN** an article and the feeds are built
- **THEN** the preview image, the image of the structured data and the images of the feeds are the original files

### Requirement: Wide content of an article
In an article, a table, a block of code or a diagram wider than the column of text SHALL scroll sideways inside its own area, which SHALL be reachable with the keyboard, show its focus and have an accessible name. The page itself SHALL NOT scroll sideways.

#### Scenario: Phone
- **WHEN** an article with a wide table, a long line of code and a wide diagram is opened 320 and 412 pixels wide
- **THEN** the page is not wider than the window, and all the content of the three can be reached by scrolling each one

#### Scenario: Keyboard
- **WHEN** a reader reaches one of those areas with the Tab key
- **THEN** it shows an outline with a contrast of at least 3:1, and the arrow keys scroll it

#### Scenario: Words in a table
- **WHEN** a table is opened 320 pixels wide
- **THEN** no word of its cells is split in two lines

### Requirement: Highlighted code
A block of code with a declared language SHALL show the parts of the code in different colours, with a contrast of at least 4.5:1 in both colour schemes. The colours SHALL be in the page as it is served.

#### Scenario: Both schemes
- **WHEN** an article with code in TypeScript, JSON, YAML and Bash is opened with the light scheme and with the dark one, without JavaScript
- **THEN** each block has text in more than one colour, and every colour has a contrast of at least 4.5:1 with the background of the block

#### Scenario: Text of the code
- **WHEN** the text of a highlighted block is compared with its source
- **THEN** both are the same

### Requirement: Diagrams
A diagram SHALL be an SVG picture with an alternative text and a visible caption. It SHALL follow the colour scheme of the system, and its text SHALL be shown at 14 CSS pixels or more at any width, with a contrast of at least 4.5:1.

#### Scenario: Both schemes
- **WHEN** an article with a diagram is opened with the light scheme and with the dark one
- **THEN** the texts of the diagram have a contrast of at least 4.5:1 with what is behind them in both

#### Scenario: Phone
- **WHEN** an article with a diagram is opened 412 pixels wide
- **THEN** the smallest text of the diagram is at least 14 CSS pixels high

#### Scenario: Description
- **WHEN** an article with a diagram is built
- **THEN** the diagram has a non-empty alternative text and a caption

### Requirement: Article on how the site was built
The site SHALL serve an article on how this site was built with AI agents, at `/blog/governing-ai-agents-with-spec-driven-development/` in English and at `/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/` in Spanish.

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

### Requirement: Introduction of an article
The header of every article SHALL show the description of the article as an introduction, once, between its title and its date.

#### Scenario: Same text as the search result
- **WHEN** either version of an article is built
- **THEN** its header has one introduction, whose text is the one of its `description` metadata

#### Scenario: Position
- **WHEN** an article is opened at 412 and at 1280 pixels wide
- **THEN** its introduction is below the whole title and above the date

#### Scenario: Looks like the other introductions
- **WHEN** an article and the home page in the same language are opened at the same width
- **THEN** both introductions have the same font, size, style and colour, and the one of the article is larger than its paragraphs

### Requirement: Article on governed cache invalidation
The site SHALL serve an article on how far to trust an AI agent that invalidates caches, at `/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/` in English and at `/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/` in Spanish.

#### Scenario: Place in the list
- **WHEN** a client requests `/blog/` or `/es/blog/`
- **THEN** its list has the article in that language before the one on how the site was built, with a link to its URL

#### Scenario: Search result
- **WHEN** either version of the article is built
- **THEN** its title has 65 characters or fewer, and its description has 160 or fewer

#### Scenario: Links to the code do not change
- **WHEN** the links of the article to files or folders of the repository of the demo on GitHub are collected
- **THEN** there is at least one, and each one names a full commit identifier instead of a branch
