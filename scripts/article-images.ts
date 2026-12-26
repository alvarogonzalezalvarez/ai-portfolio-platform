// Writes the WebP copies of the images of the articles, next to each original in `public/`.
// It is run by hand after adding an image to an article: the build uses its output.
// Usage: pnpm exec node scripts/article-images.ts
//
// Both kinds of image are found by reading `content/articles/`. Covers are illustrations and
// can lose some detail. The images in the text are screenshots, whose small text must not blur.
import { globSync, readFileSync } from "node:fs";
import { parse as parseHtml } from "node-html-parser";
import sharp, { type WebpOptions } from "sharp";
import { parse as parseYaml } from "yaml";
import { coverCopies, textCopy, type Copy } from "../src/domain/images.ts";
import { isRecord } from "./is-record.ts";

const COVER: WebpOptions = { quality: 80, effort: 6 };
const SCREENSHOT: WebpOptions = { nearLossless: true, quality: 60, effort: 6 };

const publicFile = (path: string) => new URL(`../public${path}`, import.meta.url).pathname;

async function write(src: string, declared: number, copies: Copy[], options: WebpOptions) {
  const { width } = await sharp(publicFile(src)).metadata();
  if (width !== declared) throw new Error(`${src} is ${width} pixels wide, not ${declared}`);
  await Promise.all(
    copies.map(async (copy) => {
      const { size } = await sharp(publicFile(src))
        .resize(copy.width)
        .webp(options)
        .toFile(publicFile(copy.src));
      console.log(`${copy.src}: ${size} bytes`);
    }),
  );
}

// The versions of an article share their images, so each one is written once.
const pending = new Map<string, () => Promise<void>>();
for (const file of globSync("content/articles/*/*.md")) {
  const [, yaml = "", ...body] = readFileSync(file, "utf8").split(/^---$/m);
  const data: unknown = parseYaml(yaml);
  if (!isRecord(data) || !isRecord(data["image"])) throw new Error(`${file} has no image`);
  const cover = { src: String(data["image"]["src"]), width: Number(data["image"]["width"]) };
  pending.set(cover.src, () => write(cover.src, cover.width, coverCopies(cover), COVER));
  for (const image of parseHtml(body.join("---")).querySelectorAll("img")) {
    const src = image.getAttribute("src") ?? "";
    const width = Number(image.getAttribute("width"));
    const copy = src.startsWith("/") ? textCopy({ src, width }) : undefined;
    if (copy) pending.set(src, () => write(src, width, [copy], SCREENSHOT));
  }
}
for (const run of pending.values()) await run();
