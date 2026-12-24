# Design

## Context

See `proposal.md` for the motivation, and `mockup/home.webp` for the look. The mockup is a drawing, not code to copy: where it differs from the specs, the specs win. What shapes the approach:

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

### The header art is a picture made once by a script
`scripts/header-art.ts` writes text along the curves of a swell with Chromium, which Playwright already provides, and saves a transparent WebP with `sharp`. Its output is committed, and the build does not run it. The excerpt of code is stored with the script, so running it again gives the same drawing after `src/domain/` changes.

The curves are, for line `i` of `n`, with `t = i / (n - 1)`, `u = x / width` and `h` the height:

`y = h(0.30 + 0.85t) - 0.42h(1 - 0.75t) · exp(-((u - a - 0.10t) / 0.20)²) + 0.035h · sin(9u + 5t) + 0.02h · sin(17u - 7t)`

`a` places the crest: 0.5 for the site and 0.72 for LinkedIn, which leaves its left side calm for the profile photo. The mockup uses 22 lines, 1100 × 560 pixels and the colour `#5cc4c6`, and weighs 118 KB. Aim for less than 80 KB. The script has an option that draws plain lines instead of code. That is the alternative kept for the author: switching means running it and replacing one file.

*Alternatives:* an SVG with the text, which would need a font inside the file or thousands of outlines; a photo of an editor, which the author discarded.

### The art hangs from the portrait
It is the background of a pseudo-element of the box around the portrait, extended to the edge of the window and faded with `mask-image`. It is therefore tied to the place that has no text, instead of to a percentage of the header, and it adds nothing to the markup, the accessibility tree or the Markdown version. The header clips it, so it cannot cause horizontal scrolling. In the blog header, which has no portrait, it hangs from an empty column at the right of the title, and is removed on phones, which then do not download it.

The test makes the header texts transparent, takes a screenshot and checks the pixels in the box of each text. It covers what axe does not see. *Alternative:* art behind the whole header, darkened. The mockups showed that it competes with the introduction.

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

- [The fonts and the art add about 250 KB, and performance must stay at 95 or more] → The order of the cuts is set: Newsreader without optical size, then smaller art. If it still fails, stop and report. Do not lower the minimum.
- [The code can distract on the real site even away from the text] → The author judges it on the preview address. The plain lines are ready.
- [A look cannot be proved by tests] → The implementation compares its screenshots with the mockup at three widths and both schemes, and the author approves them in the pull request.
- [Pages are longer on phones, because everything is in one column] → They already were. The section links at the top stay.
- [`mask-image`, `subgrid` and `light-dark()` need a recent browser] → Without the mask, the art has a hard edge but is still away from the text. All three have worked in every major browser since 2024.

## Migration Plan

Merging publishes the design on `workers.dev`, with `noindex`, after the author approves production. The domain does not change. To go back, revert the merge.
