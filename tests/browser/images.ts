import type { Page } from "@playwright/test";

/**
 * Every image of a page: its width as shown, and the one of the file that the browser chose.
 * `naturalWidth` is not the second one: with a `srcset` it comes from `sizes`.
 */
export function fileWidths(page: Page) {
  return page.locator("img").evaluateAll((elements) =>
    Promise.all(
      elements
        .filter((element) => element instanceof HTMLImageElement)
        .map(async (image) => {
          image.loading = "eager";
          await image.decode();
          const { width: shown } = image.getBoundingClientRect();
          const file = new Image();
          file.src = image.currentSrc;
          await file.decode();
          return { src: image.currentSrc, shown, file: file.naturalWidth };
        }),
    ),
  );
}
