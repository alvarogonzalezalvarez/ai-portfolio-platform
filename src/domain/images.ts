/** The picture of an article, as its YAML block declares it. */
export interface Picture {
  src: string;
  width: number;
}

/** A WebP copy of an image, as a site path. `scripts/article-images.ts` writes them. */
export interface Copy {
  src: string;
  width: number;
}

/** The narrow copy of a cover: enough for a phone, where the list shows it small. */
const NARROW = 360;

const isBitmap = (src: string) => /\.(png|jpe?g)$/i.test(src);

const copyOf = (src: string, width: number): Copy => ({
  src: src.replace(/\.\w+$/, `-${width}.webp`),
  width,
});

/** The copies of the cover of an article, from the narrowest to the widest. */
export function coverCopies({ src, width }: Picture): Copy[] {
  if (!isBitmap(src)) return [];
  return [...(width > NARROW ? [NARROW] : []), width].map((size) => copyOf(src, size));
}

/**
 * The copy of an image in the text of an article. There is only one: these are screenshots
 * with small text, and a phone needs almost all their pixels.
 */
export function textCopy({ src, width }: Picture): Copy | undefined {
  return isBitmap(src) ? copyOf(src, width) : undefined;
}

/** The value of a `srcset` with several widths. It needs a `sizes` next to it. */
export function srcsetOf(copies: Copy[]): string {
  return copies.map(({ src, width }) => `${src} ${width}w`).join(", ");
}

/** Pictures of the list that are loaded at once: those that the first screen can show. */
const EAGER_IMAGES = 3;

/** How the picture at `index` in the list of the blog is loaded. */
export function loadingOf(index: number): "lazy" | undefined {
  return index < EAGER_IMAGES ? undefined : "lazy";
}
