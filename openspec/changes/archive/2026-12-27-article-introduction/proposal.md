# Proposal

## Why

The header of an article has its title, date and tags, but not what the article is about. That summary already exists: it is the description that search results and the blog list show, and a reader who arrives from a link never sees it. It also explains the title when this uses an abbreviation, as "Governing AI Agents with SDD" does.

## What Changes

- **Introduction in every article:** the description of the article appears in its header, below the title and above the date, in both languages. It looks like the introduction of the home and blog pages: larger than the text of the article, and not in italics.
- **Capital letter:** the text of every article starts with a large letter, three lines high, in the serif font of the headings and the accent colour. It marks where the reading starts, now that the header is taller.
- **Markdown versions:** they get the paragraph of the introduction, because they have all the content of their page.

Not included: new texts, a separate field for the introduction, and changes to the blog list, the feeds or the metadata.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: a new requirement, "Introduction of an article". 
- `visual-design`: a new requirement, "Capital letter of an article", and "Own fonts" allows the serif font in that letter.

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

## Approved by the author

The author approved the first three points on 2026-12-27, and then asked for the capital letter if it seemed a good idea.

1. **The 2016 article gets it too**, with its current description: "Combine Github Pages, Cloudflare and Google Domains in a perfect way: SSL, Caching, Naked Custom Domains and Email Forwarding for free!", and its Spanish version. This adds a paragraph that the previous site did not show, as the cover and the tags did.
2. **One text for both uses.** The introduction is always the description of the search result, so it keeps the limit of 160 characters. A longer introduction would need a field of its own.
3. **No italics.** The text takes four lines on a phone, where italics are harder to read, and the other two introductions of the site do not use them.
4. **Capital letter in every article**, also in the one of 2016. Its size, font and colour are the choice of the agent, for the author to see on the preview.
