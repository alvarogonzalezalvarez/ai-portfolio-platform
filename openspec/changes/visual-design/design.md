# Design

## Context

See `proposal.md` for the motivation, and `mockup/home.webp` and `mockup/header-wide.webp` for the look. The mockup is a drawing, not code to copy: where it differs from the specs, the specs win. What shapes the approach:

- All the styles are in `src/styles/`: about 80 lines and a few tokens. Stylelint only accepts colours, spacing and font sizes that come from `tokens.css`.
- `tests/contract/home.test.ts` compares whole blocks of text with the previous site. A text such as "atSistemas | Inditex • July 2015 - Present" must stay in one block element, in that order.
- `tests/contract/html.test.ts` rejects client-side JavaScript.
- `scripts/markdown-versions.ts` converts the main content of each page to Markdown, so any element added to it also reaches that version.
- axe cannot measure the contrast of a text over a picture. It reports it as "incomplete", not as a violation, and the current check would not see it.

## Goals / Non-Goals

**Goals:**

- The markup stays as close as possible to today's. The design is made with CSS.
- A later demo or application can use the panel, the tags and the tokens without changes to them.

**Non-Goals:**

- A component library, or tokens that nothing uses yet.
- Comparing screenshots in CI. Text rendering changes between machines, and a review by eye is still needed.

## Decisions

### Colours are tokens with a role
Contrast was calculated for these values, and all the pairs in use pass 4.5:1. The lowest is the light accent on the tint, 5.77:1.

| Role | Light | Dark |
|---|---|---|
| Surface | `#fff` | `#111817` |
| Tint (projects, tags) | `#f3f7f6` | `#1a2422` |
| Text | `#17201f` | `#e8eeec` |
| Muted text | `#56635f` | `#a3b1ad` |
| Accent | `#0b6b74` | `#56cfd2` |
| Line | `#d9e0de` | `#2c3937` |
| Deep area: background, text, muted, link | `#0a4a52`, `#fff`, `#cfe6e5`, `#8fe3e2` | the same |

A deep area redefines the text, muted and accent tokens for what is inside it, so components do not need a variant. *Alternative:* a `light-dark()` pair for each component. It repeats the same decision in many places.

### Fonts are two files in the repository
Newsreader with its optical size axis (132 KB) and Inter (48 KB): the variable Latin files of `@fontsource-variable/newsreader` 5.3.1 and `@fontsource-variable/inter` 5.3.2, copied to `src/assets/fonts/` with their licences. They use `font-display: swap`, and a system fallback adjusted with `size-adjust` and the ascent and descent overrides, so that the text does not move when they arrive. Only the heading font is preloaded. If performance drops below its minimum, use the Newsreader file without optical size (58 KB) before anything else. *Alternatives:* Google Fonts, which sends visitor data to a third party; the npm packages as dependencies, which bring dozens of files to use two.

### The header art is two pictures made once by a script
`scripts/header-art.ts` draws the curves of one swell with Chromium, which Playwright already provides, and saves two transparent pictures that fit together: the thin lines as an SVG, and the code written along the same curves as a WebP, made with `sharp`. Their output is committed, and the build does not run the script. The excerpt of code is stored with it, so running it again gives the same drawing after `src/domain/` changes.

The curves are, for line `i` of 20, with `t = i / 19`, `u` the distance in pixels to the centre of the page divided by 1000, and `h` the height, 477 pixels:

`y = h(0.30 + 0.85t) - 0.42h(1 - 0.75t) · exp(-((u - 0.5 - 0.1t) / 0.22)²) + 0.035h · sin(9u + 5t) + 0.02h · sin(17u - 7t)`

Both use the colour `#5cc4c6`. With `o = 0.3 + 0.5(1 - |t - 0.35|)`, the opacity of a code line is `o` and that of a thin line `0.26o`: at `0.5o` the mockup fell to a contrast of 3.80. The lines fade out from 130 to 330 pixels right of the centre, while the code fades in from 160 to 330. In the mockup the lowest contrast of a text over the art is 5.03:1, and both parts in one WebP weigh 155 KB. Lines compress much better as an SVG. Aim for less than 100 KB together.

The LinkedIn cover uses the same curves with the crest at 72% of its width, which leaves its left side calm for the profile photo.

Two files, and not one, so that phones download only the code, the test can look at each one alone, and the alternative kept for the author, code without lines, means removing one CSS rule.

*Alternatives:* an SVG for the code too, which would need a font inside the file or thousands of outlines; a photo of an editor, which the author discarded; the photo of a wave, whose licence is unknown.

### The art is a background with a fixed size
The two pictures are the backgrounds of the two pseudo-elements of the box around the portrait, behind the texts, so they add nothing to the markup, the accessibility tree or the Markdown version. The header clips them, so they cannot cause horizontal scrolling. `mask-image` fades their top, away from the navigation, and their bottom.

- It is never scaled with the window. An early mockup used `cover`, and on a 4K screen the letters were huge. It covers 2600 pixels and fades at both ends.
- It is placed from the portrait, not from the window, so that the code starts in the gap between the text and the portrait. In two columns that gap is at least 140 pixels. Where the texts would become too narrow, use the single column of phones.
- In a single column, only the code is used, smaller, fainter and next to the portrait.
- The blog header has no portrait. The art hangs from an empty column in the same place, and the title column ends before the code. It has no art on phones, which then do not download it.

axe does not see any of this, so a test makes the header texts transparent, takes a screenshot and measures the pixels in the box of each line of text against the colour of that text. It repeats it with the request for the lines blocked, and then expects the flat colour, which proves that no code is behind a text. *Alternative:* code behind the introduction too. The mockups showed that letters over letters are tiring to read.

### Markup keeps the reading order, and CSS places the columns
Job title, then company and dates, then description, as today. A grid moves the dates to the side column. Company and dates become two `span` elements in the same paragraph, on two lines, with the "•" between them hidden visually when they are not on the same line. The recorded text stays intact.

In a project, the type is outside the link, and must stay there because the Markdown version and the tests read it so. The link covers the panel with `grid-template: subgrid / subgrid`, and the type is placed on a cell of the same grid. Do not use `display: contents` on the link: it can then no longer receive keyboard focus.

### The main heading moves into the coloured area, not out of `main`
On the home page the first section is the coloured area. On the blog, the article and the error page, a `div` inside `main` holds the `h1` and what goes with it. The site header, above, has the same background. *Alternative:* the `h1` in the site header. It would leave the Markdown versions, which only take the main content.

### Portrait
`public/images/alvaro-gonzalez-alvarez-portrait.jpg`, 480 × 480, shown at no more than 232 pixels. The name is stable because image search and the Markdown version point to it. `sharp` crops and reduces it, and drops the metadata unless told otherwise. The original is never committed. It loads without `lazy`, because it is on the first screen.

### LinkedIn cover
`design/linkedin-cover.png`, written by the same script with the deep turquoise behind it. `design/` is outside `public/`, so it is not published.

## Risks / Trade-offs

- [The fonts and the art add about 280 KB, and performance must stay at 95 or more] → The order of the cuts is set: Newsreader without optical size, then the art, with fewer lines or more compression. If it still fails, stop and report. Do not lower the minimum.
- [The lines can distract behind the texts on the real site] → The author judges them on the preview address. Removing them is one CSS rule.
- [A look cannot be proved by tests] → The implementation compares its screenshots with the mockup at three widths and both schemes, and the author approves them in the pull request.
- [Pages are longer on phones, because everything is in one column] → They already were. The section links at the top stay.
- [`mask-image`, `subgrid` and `light-dark()` need a recent browser] → Without the mask, the art has a hard edge but is still away from the text. All three have worked in every major browser since 2024.

## Migration Plan

Merging publishes the design on `workers.dev`, with `noindex`, after the author approves production. The domain does not change. To go back, revert the merge.
