# Design

## Context

`Base.astro` declares `/favicon.png`, and `tests/contract/pages.test.ts` requires it to be the only icon. `/favicon.png` is also in `tests/contract/legacy-urls.json`, so it must keep answering. The deep colour is `--color-deep` in `tokens.css`, `#0a4a52`. See `proposal.md` for the reasons.

A draft with live text, drawn in Chromium at 16, 32 and 180 pixels, showed that "ÁGÁ" and "AGA" cannot be read at 16, that "ÁG" can only be guessed, and that "Á" is clear. In that draft the letter was too big and its accent was cut at the top.

## Goals / Non-Goals

**Goals:** a letter that is recognised at 16 pixels with its accent, and files that anyone can redraw later.

**Non-Goals:** generating the icons in each build, or a different drawing for a dark system.

## Decisions

### Shapes, not text
An SVG used as an icon cannot load the fonts of the site, so the letters are outlines taken from `newsreader-latin-opsz-normal.woff2`. They are extracted once with a temporary tool outside the repository. The licence of the font, the OFL, allows it. Text with a system serif would look different on each device.

### Drawn for 16 pixels
`favicon.svg` has a `viewBox` of 32 units, so two units are one pixel at 16. The "Á" is centred, with at least two units free above the accent and below the feet, and a weight between 600 and 800. Its baseline and crossbar rest on whole pixels, and the outlines may be retouched for that. The drawing at 16 pixels decides, not the one at 180.

### Three files in `public/`
| File | Drawing | Notes |
|---|---|---|
| `favicon.svg` | "Á" | Rounded corners. It is the source of the PNG. |
| `favicon.png` | "Á" | 96×96, transparent outside the corners. Google asks for a multiple of 48. |
| `apple-touch-icon.png` | "ÁGÁ" | 180×180, opaque up to the corners, letters inside the central 80%. |

The source of the last one is `src/assets/icons/apple-touch-icon.svg`, which is not published. The PNG files are made from their sources with the Chromium of Playwright, already installed, and committed. A step in the build would add work to every build for pictures that almost never change.

### Links
In `Base.astro`: the PNG with `sizes="96x96"`, then the SVG with `type="image/svg+xml"` and `sizes="any"`, then `apple-touch-icon`. A browser that does not read SVG icons keeps the PNG.

## Risks / Trade-offs

- [Browsers keep icons for long, and `/favicon.png` does not change its name] → Returning visitors may see the old one for a while. Most browsers will take the SVG, which has a new address.
- [No automated test sees the tab of a browser] → The tests check the files and links; the author looks at the tab and at a phone.
- [The colour is copied in the drawings] → A test compares `favicon.svg` with the token, so a new colour cannot leave the icon behind unnoticed.

## Migration Plan

One pull request. To go back, revert it: the two new addresses are assets, which need no redirect.
