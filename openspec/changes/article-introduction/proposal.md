# Proposal

## Why

The header of an article has its title, date and tags, but not what the article is about. That summary already exists: it is the description that search results and the blog list show, and a reader who arrives from a link never sees it. It also explains the title when this uses an abbreviation, as "Governing AI Agents with SDD" does.

## What Changes

- **Introduction in every article:** the description of the article appears in its header, below the title and above the date, in both languages. It looks like the introduction of the home and blog pages: larger than the text of the article, and not in italics.
- **Markdown versions:** they get the same paragraph, because they have all the content of their page.

Not included: new texts, a separate field for the introduction, and changes to the blog list, the feeds or the metadata.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: a new requirement, "Introduction of an article". No existing requirement changes.

## Impact

- **Visitors:** the header gets taller, and the article starts lower. Measured on the current build with the paragraph added in the browser:

  | Window | Header now | With the introduction |
  |---|---|---|
  | 412 pixels, new article in Spanish | 485 | 624 |
  | 412 pixels, 2016 article in English | 463 | 602 |
  | 1280 pixels, new article in Spanish | 444 | 602 |
  | 1280 pixels, 2016 article in English | 467 | 625 |

  In a window 900 pixels high, the first lines of the article are still visible in all four.
- **URLs and search:** no address, title or description changes.
- **Code:** `src/views/Article.astro`, `src/styles/global.css`, and the tests of the article header.
- **Dependencies and decision records:** none.

## Needs the approval of the author

1. **The 2016 article gets it too**, with its current description: "Combine Github Pages, Cloudflare and Google Domains in a perfect way: SSL, Caching, Naked Custom Domains and Email Forwarding for free!", and its Spanish version. This adds a paragraph that the previous site did not show, as the cover and the tags did.
2. **One text for both uses.** The introduction is always the description of the search result, so it keeps the limit of 160 characters. A longer introduction would need a field of its own.
3. **No italics.** The text takes four lines on a phone, where italics are harder to read, and the other two introductions of the site do not use them.
