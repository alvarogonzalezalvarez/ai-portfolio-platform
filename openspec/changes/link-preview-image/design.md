# Design

## Context

`scripts/header-art.ts` already draws the art of the page headers and the LinkedIn cover with Chromium. It is run by hand and its output is committed, so the build and CI need no browser. `Preview` in `Base.astro` has one picture for Open Graph and another for X, because the previous site did.

## Goals / Non-Goals

**Goals:** a preview that belongs to the design of the site and that is readable when a phone shows it at about 300 pixels wide.

**Non-Goals:** a picture for each article, and drawing pictures in the build.

## Decisions

### Draw the pictures with the existing script
It has the curve, the colours and the browser, and it already draws a cover with the same background. The text uses the fonts of the site, Newsreader for the name and Inter for the rest, loaded from `src/assets/fonts/`. Drawing in the build was the alternative: it would add a browser or a dependency to every build, for two pictures that hardly ever change.

The script reads the texts from `content/`, so that nobody copies them by hand.

### Layout
Text on the left, at least 60 pixels from the edges, and the portrait in a circle on the right. The art is behind, fainter where there is text. No code runs behind text, as in the page headers. The name is the largest text, and the domain the smallest, at 28 pixels or more.

### One picture for both services
X falls back to Open Graph when its own tags are missing, but the site keeps them all, as the current requirement asks. Both now point at the same file, and `Preview` loses its second picture.

### JPEG at a new URL
A photograph over fine lines weighs less as JPEG than as PNG, and every service reads it. The limit of 300 kB is a margin of our own, far below the 5 MB that LinkedIn and X accept. The names are `/images/link-preview-en.jpg` and `/images/link-preview-es.jpg`. If the drawing changes later, it should get a new name, because these services store pictures by URL.

## Risks / Trade-offs

- [The texts are pixels, so changing a title does not change the picture] → The description is compared with the title by a test. When it fails, its message says to run the script again. It cannot prove that somebody did.
- [Services keep the old preview] → The LinkedIn Post Inspector asks for a new one. The others renew it by themselves.
- [Some services crop the picture] → The margins keep the text away from the edges, and the author checks a crop of 2:1.
