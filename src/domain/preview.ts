import type { Locale } from "./routes.ts";

/** The picture of a link preview, as a site path. All of them are shown as a large card. */
export interface Preview {
  image: string;
  details?: { alt: string; width: number; height: number };
}

const SIZE = { width: 1200, height: 630 } as const;

/**
 * The preview of the home page and the blog index. `scripts/header-art.ts` draws the pictures,
 * which contain the same texts. The services store them by URL: a new drawing needs a new name.
 */
export const AUTHOR_PREVIEW = {
  en: {
    image: "/images/link-preview-en.jpg",
    details: { ...SIZE, alt: "Portrait of Álvaro González, Software Architect: Web & Agentic AI" },
  },
  es: {
    image: "/images/link-preview-es.jpg",
    details: { ...SIZE, alt: "Retrato de Álvaro González, Software Architect: Web e IA agéntica" },
  },
} as const satisfies Record<Locale, Preview>;
