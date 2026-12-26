# Spec Delta

## ADDED Requirements

### Requirement: Tags of an article
Each article SHALL have between one and five tags, the same ones in both languages and in the same order. The name of each tag SHALL be written in the language of the page, and SHALL link to the page of that tag wherever the tags of an article are shown.

#### Scenario: Tags in an article
- **WHEN** an article is built
- **THEN** its header shows all its tags, each one as a link to the page of that tag in the same language

#### Scenario: Same tags in both languages
- **WHEN** the tags of both versions of an article are compared
- **THEN** they lead to the same tags, in the same order

#### Scenario: Unknown tag
- **WHEN** an article names a tag that is not in the list of tags of the site, or repeats one
- **THEN** the build or the verification fails and names the article

### Requirement: Page of a tag
The site SHALL serve, at `/blog/tags/<tag>/` in English and `/es/blog/tags/<tag>/` in Spanish, a page for each tag, which lists every article with that tag as the blog page does. The last part of the URL SHALL be written in the language of the page.

#### Scenario: Articles of a tag
- **WHEN** the page of a tag is built
- **THEN** it lists all the articles that have that tag, newest first, and no other

#### Scenario: Tag without articles
- **WHEN** a tag of the list has no article
- **THEN** verification fails and names the tag

#### Scenario: Other language
- **WHEN** a reader follows the language switch on the page of a tag
- **THEN** they reach the page of the same tag in the other language

#### Scenario: URL variants
- **WHEN** a client requests the URL of a tag page without its final slash, or followed by `index.html`
- **THEN** the site answers with a 301 to the URL of that page

#### Scenario: Unknown tag URL
- **WHEN** a client requests `/blog/tags/does-not-exist/` or `/es/blog/tags/does-not-exist/`
- **THEN** the site answers with status 404 and the error page

### Requirement: Filter by tag
The blog page and the tag pages SHALL have, before the list, a link to the blog page and one to each tag of the site, in the language of the page. The current one SHALL be marked. The filter SHALL work without JavaScript.

#### Scenario: Filter on the blog page
- **WHEN** a blog page is built
- **THEN** its filter has a link to itself, marked as the current page, and one to every tag page in its language

#### Scenario: Filter on a tag page
- **WHEN** a tag page is built
- **THEN** its filter has the same links, and only the one of that tag is marked as the current page

### Requirement: Tag pages stay out of search
Until a later change decides otherwise, tag pages SHALL ask not to be indexed, and SHALL NOT appear in the sitemap or in `/llms.txt`. They SHALL declare no canonical URL, language alternate or Markdown version. They SHALL declare the feed of their language.

#### Scenario: Not indexed
- **WHEN** a tag page is built
- **THEN** it has `noindex` without `nofollow`, no canonical, `hreflang` or `text/markdown` link, and its URL is not in the sitemap or in `/llms.txt`

#### Scenario: No Markdown version
- **WHEN** a client requests the URL of a tag page followed by `index.md`
- **THEN** the site answers with status 404 and the error page

#### Scenario: Feed
- **WHEN** a tag page is built
- **THEN** it declares the absolute URL of the feed in its language, and no other, as its RSS alternate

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

## MODIFIED Requirements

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
- **THEN** each article of its list shows all its tags, each one as a link to the page of that tag in the same language

#### Scenario: Order
- **WHEN** a list has several articles
- **THEN** each one has a publication date equal to or earlier than the one before it

#### Scenario: Way back
- **WHEN** a reader is on a blog page, on a tag page or on an article
- **THEN** the page has a link to the home page in the same language, and the tag page and the article also have one to the blog page in the same language

### Requirement: Blog feed
The site SHALL serve an RSS 2.0 feed for each language, at `/blog/feed.xml` and `/es/blog/feed.xml`, with every published article in that language, its full content and one category for each of its tags. Each English article SHALL keep the identifier and publication date it had in the previous feed.

#### Scenario: Subscribers see no duplicates
- **WHEN** the English feed is compared with the recorded data of the previous one
- **THEN** the title and link of the channel, and the title, link, identifier and publication date of the article, are the same, and its first category is the recorded one

#### Scenario: Categories
- **WHEN** a feed is parsed
- **THEN** the categories of each item are the names of the tags of its article, in the same order

#### Scenario: Content works in a reader
- **WHEN** a feed is parsed
- **THEN** it is well-formed XML, its item has the full article, and every link and image in it is an absolute URL

#### Scenario: Feed discovery
- **WHEN** a blog page or an article is built
- **THEN** it declares the absolute URL of the feed in its language, and no other, as its RSS alternate

#### Scenario: Language of the feed
- **WHEN** a feed is parsed
- **THEN** its channel declares its language and links to the blog page in that language
