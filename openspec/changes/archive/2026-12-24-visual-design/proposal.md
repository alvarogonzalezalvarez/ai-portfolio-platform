# Proposal

## Why

The site has all its content but only a plain, readable layout. It cannot replace `alvarogonzalezalvarez.com` until it has its final look. This is step 2 of phase 1 in `docs/roadmap.md`, and the domain switch depends on it.

## What Changes

The author chose the look from a series of mockups. [`mockup/home.webp`](mockup/home.webp) is the reference: desktop with the light scheme, and phone with the dark one. [`mockup/header-wide.webp`](mockup/header-wide.webp) shows the header at 1920 pixels.

- **Editorial layout** on every page: large serif headings, a sans-serif text font, thin lines, and section titles and dates in side columns when there is room.
- **Ocean turquoise** as the only accent. The header of each page, the contact section and the footer have a deep turquoise background. The projects section has a very light tint. The rest stays white, or almost black with the dark scheme.
- **Header art**: one swell across the whole header. On the left, behind the texts, it is made of thin and very faint lines. Next to the portrait, the lines turn into real source code of this site, which is never behind a text. The blog pages have a lower version of the same header.
- **Portrait in a circle**, moved from the about section to the top of the home page, from a new photo that the author supplies.
- **Panels and tags**: projects become panels in two columns, and technologies and skills become tags. Later demos and applications can use the same panel.
- **Cover image for LinkedIn** with the same swell, 1584 × 396 pixels. It is kept in the repository and not published on the site.

No text, URL, heading or link destination changes, and no JavaScript is added.

Out of scope:

- Demos, the chat about the author, or an empty place for them. Each one comes with its own change.
- A button to change the colour scheme. The site follows the one of the system.
- Text fixes. In Spanish, "CV" appears twice in a row, as the title of the section and of its first part. It stays until the CV and text update.
- Any visible link to the Markdown versions.
- The images of link previews and the favicon.
- Removing `public/images/header-background.png`, the photo of the current site. No page of this change uses it.

## Capabilities

### New Capabilities

- `visual-design`: the look that all pages share: fonts, colour schemes, coloured areas, header art, and how the layout adapts to the width.

### Modified Capabilities

- `home-page`: gains the portrait at the top.
- `page-quality`: gains visible keyboard focus and images that are not enlarged.

## Impact

- Code: `src/styles/`, `src/components/`, `src/layouts/`, `src/views/`, `src/pages/404.astro`, `scripts/`, `tests/`.
- New files: two font files with their licences, the header art, the portrait and the LinkedIn cover.
- Dependencies: `sharp` for development, already installed because Astro uses it. Nothing is added to what the browser runs.
- Public URLs: one new image, the portrait, plus the styles, fonts and art, which are assets. Every existing URL stays, the current portrait included.
- Domain, DNS and Cloudflare settings: none.

## For the author to approve

### Facts about the author

No new fact and no new text.

### Decisions already taken by the author

1. Editorial layout with panels and tags, and turquoise as the accent.
2. Colour in the header, the contact section and the footer, and a light tint for the projects.
3. The portrait in a circle, from a new photo.
4. Header art with faint lines on the left that turn into code around the portrait. The same art without the lines is the alternative if they distract on the real site. The photo of a wave of the current site was tried and discarded: its origin and licence are unknown.
5. A LinkedIn cover with the same swell.

### Needed from the author

**The new photo**, before the implementation: at least 800 × 800 pixels, with the face centred and some space around it, because the circle cuts the corners. Leave it at `design/portrait-original.jpg` without committing it. The site only gets a reduced copy without metadata, because the original can hold the place where it was taken.

### Assumptions

1. **If the photo is not there when the implementation starts**, the current one is used at no more than 128 pixels, the largest size at which it stays sharp, and the summary says so. Changing it later is replacing one file.
2. **Fonts:** Newsreader for headings and Inter for text, both under the SIL Open Font License, served from the site itself so that no visitor data goes to a third party.
3. **The header has a flat colour**, not the slight gradient of an earlier mockup, so that the contrast of its texts is constant.
4. **The code in the art is a decoration.** It is a picture, so screen readers and search engines do not read it. It comes from the public modules in `src/domain/` and does not change when they do.
5. **On phones**, there are no lines, and the code is fainter and stays next to the portrait. The blog header has no art there.
6. **The error page** gets the colours and fonts, without art.
7. **The art has a fixed size.** On very wide screens it fades into the flat colour instead of growing.
