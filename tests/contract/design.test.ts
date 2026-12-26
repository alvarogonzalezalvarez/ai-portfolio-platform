import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import person from "../../content/person.json" with { type: "json" };
import { LOCALES, PAGE_IDS } from "../../src/domain/routes.ts";
import { DIST, document, htmlFiles } from "./dist.ts";
import { textBlocks } from "./texts.ts";

const HOMES = ["index.html", "es/index.html"];
const PORTRAIT = "/images/alvaro-gonzalez-alvarez-portrait.jpg";
const FONTS = "src/assets/fonts";

/** Every character that a WOFF2 file can draw, from its `cmap` table. */
function charactersOf(file: string): Set<number> {
  const font = readFileSync(file);
  let at = 48;
  const base128 = () => {
    let value = 0;
    for (;;) {
      const byte = font.readUInt8(at++);
      value = value * 128 + (byte & 127);
      if (byte < 128) return value;
    }
  };
  // The directory: a table's tag, by number or in full, and its length in the data.
  const [CMAP, GLYF, LOCA, CUSTOM] = [0, 10, 11, 63];
  let offset = 0;
  let start = -1;
  for (let table = 0; table < font.readUInt16BE(12); table++) {
    const flags = font.readUInt8(at++);
    const tag = flags & 63;
    if (tag === CUSTOM) at += 4;
    const length = base128();
    const version = flags >> 6;
    const transformed = tag === GLYF || tag === LOCA ? version !== 3 : version !== 0;
    if (tag === CMAP) start = offset;
    offset += transformed ? base128() : length;
  }
  const data = brotliDecompressSync(font.subarray(at, at + font.readUInt32BE(20)));
  const cmap = data.subarray(start);
  const characters = new Set<number>();
  for (let index = 0; index < cmap.readUInt16BE(2); index++) {
    const table = cmap.subarray(cmap.readUInt32BE(4 + index * 8 + 4));
    if (table.readUInt16BE(0) !== 4) continue;
    const size = table.readUInt16BE(6);
    for (let segment = 0; segment < size; segment += 2) {
      const end = table.readUInt16BE(14 + segment);
      const first = table.readUInt16BE(16 + size + segment);
      for (let code = first; code <= end && code !== 0xffff; code++) characters.add(code);
    }
  }
  return characters;
}

describe("fonts", () => {
  const files = globSync(`${FONTS}/*.woff2`);
  const letters = new Set(
    htmlFiles
      .flatMap((file) => textBlocks(document(file)))
      .join("")
      .match(/[\p{L}\p{N}]/gu),
  );

  it("are two, each with its licence", () => {
    expect(files).toHaveLength(2);
    for (const file of files) {
      const licence = file.replace(/-latin.*$/, "-LICENSE.txt");
      expect(readFileSync(licence, "utf8")).toContain("SIL Open Font License, Version 1.1");
    }
  });

  it.each(files)("have every letter and digit of the pages: %s", (file) => {
    const characters = charactersOf(file);
    expect(letters.size).toBeGreaterThan(60);
    expect([...letters].filter((letter) => !characters.has(letter.codePointAt(0) ?? 0))).toEqual(
      [],
    );
    // Proof that the table was read: Latin letters are in it, and Greek ones are not.
    expect([characters.has(0xf1), characters.has(0x3b1)]).toEqual([true, false]);
  });
});

describe("portrait", () => {
  it.each(HOMES)("is only in the first section of %s, with the name of the author", (file) => {
    const root = document(file);
    const images = root.querySelector("main section")?.querySelectorAll("img") ?? [];
    expect(images.map((image) => [image.getAttribute("src"), image.getAttribute("alt")])).toEqual([
      [PORTRAIT, person.author.name],
    ]);
    expect(root.querySelectorAll(`img[alt="${person.author.name}"]`)).toHaveLength(1);
  });

  it("is a square of 480 pixels without metadata", async () => {
    const { format, width, height, exif, xmp, iptc } = await sharp(DIST + PORTRAIT).metadata();
    expect({ format, width, height, exif, xmp, iptc }).toEqual({
      format: "jpeg",
      width: 480,
      height: 480,
    });
  });

  it("does not replace the previous file", () => {
    const file = readFileSync(`${DIST}/images/alvaro-gonzalez-alvarez.jpg`);
    expect(createHash("sha256").update(file).digest("hex")).toBe(
      "bb31394e50919de50192062bdb2516b3b18aff25ae337e2c68403d980653b5df",
    );
  });
});

describe("files that are not published", () => {
  it("has the LinkedIn cover with the size that LinkedIn asks for", async () => {
    const { width, height } = await sharp("design/linkedin-cover.png").metadata();
    expect([width, height]).toEqual([1584, 396]);
  });

  it("keeps the cover and the original photo out of the site", () => {
    expect(globSync("**/*{linkedin,original}*", { cwd: DIST })).toEqual([]);
  });

  it("does not track the original photo in Git", () => {
    const tracked = execFileSync("git", ["ls-files", "design"], { encoding: "utf8" });
    expect(tracked).not.toContain("portrait-original");
  });
});

it("reads each job as its title, then its company and dates, then its description", () => {
  for (const file of HOMES) {
    const jobs = document(file).querySelectorAll("#resume article").slice(0, 3);
    for (const job of jobs) {
      const [title, info, details] = job.childNodes.filter((node) => node.text.trim() !== "");
      expect(title?.text).toBe(job.querySelector("h4")?.text);
      expect(info?.text).toMatch(/^.+ • .*\d{4} - .+$/);
      expect(details?.text).toContain(job.querySelector(".details p")?.text);
    }
  }
});

it("keeps the art out of the markup", () => {
  // The styles, in the head, are the only part of a page that names its files.
  for (const file of htmlFiles) {
    expect(document(file).querySelector("body")?.outerHTML).not.toContain("swell");
  }
});

it.each(["swell-lines.svg", "swell-code.webp"])("fades %s out up to its edges", async (file) => {
  const { data, info } = await sharp(`src/assets/art/${file}`)
    .ensureAlpha()
    .extractChannel("alpha")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  /** The most opaque pixel in a part of the picture, given as fractions of its size. */
  const most = (left: number, right: number, top: number, bottom: number) => {
    let opacity = 0;
    for (let y = Math.floor(top * height); y < bottom * height; y++) {
      for (let x = Math.floor(left * width); x < right * width; x++) {
        opacity = Math.max(opacity, data[y * width + x] ?? 0);
      }
    }
    return opacity;
  };
  // Still drawn near the right and bottom edges, but much less than in the middle.
  const middle = most(0.4, 0.6, 0.4, 0.6);
  for (const edge of [most(0.91, 0.95, 0, 1), most(0.3, 0.7, 0.91, 0.95)]) {
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(middle);
  }
});

it("has the year of the build next to the copyright, on every page with a footer", () => {
  const footers = htmlFiles.flatMap((file) => {
    const footer = document(file).querySelector("#footer");
    return footer ? [{ footer, year: statSync(`${DIST}/${file}`).mtime.getUTCFullYear() }] : [];
  });
  // Every page but the error page.
  expect(footers).toHaveLength(PAGE_IDS.length * LOCALES.length);
  for (const { footer, year } of footers) {
    const texts = footer.querySelectorAll("li").map((item) => item.text.trim());
    expect(texts).toContain(`© Copyright ${year}`);
  }
});
