# Proposal

## Why

The icon of the site comes from the previous one: a white "Á" on black, of only 16×16 pixels, with coloured fringes. It looks blurred on most current screens and shares neither the typeface nor the colour of the new design. There is also no icon for a visitor who adds the site to the home screen of a phone.

## What Changes

- **Icon of the browser tab:** a white "Á" on a square of the deep green of the site, with rounded corners. The letter comes from Newsreader, the typeface of the titles. It is offered as SVG, sharp at any size, and as PNG for the browsers that do not read SVG icons.
- **Icon of the home screen:** a new picture of 180×180 pixels with the initials "ÁGÁ", in the same typeface and colours.
- **Same address:** `/favicon.png` stays where it is, with the new drawing and more pixels.

Not included:

- **"ÁGÁ" in the tab.** Drawn at 16 pixels, three letters become a smudge and lose their accents. One letter is recognised, accent included.
- **A web app manifest.** The site is not an application to install.
- **`/favicon.ico`.** Every page declares its icons, so browsers do not need it.
- **The initials inside the pages**, as a logo in the menu.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-metadata`: "Favicon" allows an SVG icon next to `/favicon.png` and sets their quality, and a new requirement, "Home screen icon", adds the one of 180 pixels.

## Impact

- **Visitors:** a new icon in tabs, bookmarks and home screens. The pages look the same.
- **URLs and search:** two new addresses, `/favicon.svg` and `/apple-touch-icon.png`; none moves. Search engines may show the new icon in their results after some days or weeks.
- **Code:** `src/layouts/Base.astro`, three files in `public/`, a source drawing in `src/assets/icons/`, and `tests/contract/pages.test.ts`.
- **Dependencies and decision records:** none.

## Approved by the author

The author approved these three points on 2026-12-30.

1. **"Á" in the tab and "ÁGÁ" on the home screen.**
2. **Colours:** white on `#0a4a52`, the same with a light or a dark system. On a dark tab bar the square stands out little, but the white letter does.
3. **Initials:** "ÁGÁ" stands for Álvaro González Álvarez, the name that the site already shows. The change states no other fact about the author.
