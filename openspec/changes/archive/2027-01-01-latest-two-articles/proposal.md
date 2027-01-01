# Proposal

## Why

The home pages show only the newest article. When a new one is published, the previous one disappears from them, even if it is a few days old. The author wants visitors to find both.

## What Changes

- **Two articles instead of one:** the section shows the two newest articles, newest first, each with its date, title and description, as now. The link to all the articles stays after them.
- **New heading:** "Latest Articles" in English and "Últimos Artículos" in Spanish.

With the article on governed cache invalidation (pull request 28) published, they are that one and the one of 27 December 2026 on how this site was built. When a newer one is published, the oldest of the two leaves the home pages.

Not included: images or tags in the section, a link to it in the navigation, and changes in the blog page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: "Latest articles", with two, replaces "Latest article", and "Home page sections" uses the new name.
- `visual-design`: "Coloured areas" uses the new name of the section. Its colours do not change.

## Impact

- **Content:** the heading in `content/pages/home/en.md` and `es.md`.
- **Code:** `src/views/Home.astro`, and `src/styles/global.css` only if the two articles need space between them.
- **Tests:** `tests/contract/home.test.ts`.
- **URLs, dependencies and decision records:** none.

## Approved by the author

The author gave the go-ahead to implement on 2027-01-01.

1. The section always shows the two newest articles. It does not name these two, so it needs no edit when another is published.
2. The English heading is "Latest Articles".
3. The identifier of the section stays `latest-article`, so that a link to it keeps working. Visitors do not see it.
