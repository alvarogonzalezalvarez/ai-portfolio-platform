// Draws the swell of the page headers, the LinkedIn cover and the pictures of the link
// previews, and writes them to the repository. It is run by hand, only to change the drawing
// or the texts of the previews: the build uses its output.
// Usage: pnpm exec node scripts/header-art.ts
//
// The code is an excerpt of `src/domain/`, kept in `header-art-code.txt` so that the drawing
// does not change when those modules do. It needs the DejaVu Sans Mono font installed.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { parse } from "yaml";
import { AUTHOR_PREVIEW } from "../src/domain/preview.ts";
import { LOCALES, type Locale } from "../src/domain/routes.ts";
import { PORTRAIT, SITE_ORIGIN } from "../src/domain/site.ts";
import { isRecord } from "./is-record.ts";

const COLOUR = "#5cc4c6";
const DEEP = "#0a4a52";
const LINES = 20;
/** The code is drawn at this many pixels for each CSS pixel. */
const DENSITY = 1.5;

/** Part of the drawing, in pixels. `centre` is where `u` is 0: the centre of the page. */
interface Canvas {
  width: number;
  height: number;
  centre: number;
}

// The whole art covers 2600 pixels, 1300 on each side of the centre. Each picture holds only
// its part: `src/styles/global.css` places them with the same numbers.
const HEIGHT = 477;
const linesCanvas: Canvas = { width: 1630, height: HEIGHT, centre: 1300 };
const codeCanvas: Canvas = { width: 1140, height: HEIGHT, centre: -160 };
// The crest, half a thousand pixels right of the centre, at 72% of the width.
const coverCanvas: Canvas = { width: 1584, height: 396, centre: 1584 * 0.72 - 500 };

// The same place as in the page headers, where the portrait is 424 pixels right of the centre.
const PORTRAIT_CENTRE = 965;
const previewCanvas: Canvas = {
  width: 1200,
  height: 630,
  centre: PORTRAIT_CENTRE - 424,
};

const excerpt = readFileSync(new URL("header-art-code.txt", import.meta.url), "utf8")
  .trim()
  .split("\n");
if (excerpt.length !== LINES) throw new Error(`The excerpt must have ${LINES} lines`);

function curve(line: number, u: number, h: number): number {
  const t = line / (LINES - 1);
  return (
    h * (0.3 + 0.85 * t) -
    0.42 * h * (1 - 0.75 * t) * Math.exp(-(((u - 0.5 - 0.1 * t) / 0.22) ** 2)) +
    0.035 * h * Math.sin(9 * u + 5 * t) +
    0.02 * h * Math.sin(17 * u - 7 * t)
  );
}

const round = (value: number) => Number(value.toFixed(1));

/** A smooth path through the curve, from `start` to `end` pixels of the canvas. */
function pathOf(line: number, { height, centre }: Canvas, start: number, end: number): string {
  const step = 60;
  const y = (x: number) => curve(line, (x - centre) / 1000, height);
  const slope = (x: number) => (y(x + 0.5) - y(x - 0.5)) * (step / 3);
  let path = `M${start} ${round(y(start))}`;
  for (let x = start; x < end; x += step) {
    const next = x + step;
    const controls = [
      [x + step / 3, y(x) + slope(x)],
      [next - step / 3, y(next) - slope(next)],
      [next, y(next)],
    ];
    path += `C${controls.map((point) => point.map(round).join(" ")).join(" ")}`;
  }
  return path;
}

function opacityOf(line: number): number {
  return 0.3 + 0.5 * (1 - Math.abs(line / (LINES - 1) - 0.35));
}

/** A horizontal gradient from pairs of a position from the centre, in pixels, and an opacity. */
function fade(id: string, { centre }: Canvas, stops: [number, number][]): string {
  const first = stops[0]?.[0] ?? 0;
  const last = stops.at(-1)?.[0] ?? 0;
  const marks = stops.map(
    ([at, opacity]) =>
      `<stop offset="${round(((at - first) / (last - first)) * 1000) / 1000}" stop-color="${COLOUR}" stop-opacity="${opacity}"/>`,
  );
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${centre + first}" x2="${centre + last}" y1="0" y2="0">${marks.join("")}</linearGradient>`;
}

function linesOf(canvas: Canvas): string {
  const paths = excerpt.map(
    (_, line) =>
      `<path stroke-opacity="${round(opacityOf(line) * 26) / 100}" d="${pathOf(line, canvas, 0, canvas.width)}"/>`,
  );
  const gradient = fade("lines", canvas, [
    [-1300, 0],
    [-1100, 1],
    [130, 1],
    [330, 0],
  ]);
  return `<defs>${gradient}</defs><g fill="none" stroke="url(#lines)">${paths.join("")}</g>`;
}

function codeOf(canvas: Canvas): string {
  const start = canvas.centre + 160;
  const gradient = fade("code", canvas, [
    [160, 0],
    [330, 1],
    [1100, 1],
    [1300, 0],
  ]);
  const paths = excerpt.map(
    (_, line) => `<path id="p${line}" d="${pathOf(line, canvas, start, start + 1140)}"/>`,
  );
  const texts = excerpt.map((text, line) => {
    const safe = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    return `<text fill-opacity="${opacityOf(line)}"><textPath href="#p${line}">${safe}</textPath></text>`;
  });
  return `<defs>${gradient}${paths.join("")}</defs><g fill="url(#code)" font-family="DejaVu Sans Mono" font-size="12.5">${texts.join("")}</g>`;
}

/** Without a hard edge if a header is higher than the art. A mask starts at -10% by default. */
function verticalFade(content: string, { width, height }: Canvas): string {
  const stops = [
    [0, 0],
    [0.12, 1],
    [0.88, 1],
    [1, 0],
  ].map(([at, opacity]) => `<stop offset="${at}" stop-color="#fff" stop-opacity="${opacity}"/>`);
  return `<defs><linearGradient id="edges" x2="0" y2="1">${stops.join("")}</linearGradient><mask id="mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><path fill="url(#edges)" d="M0 0h${width}v${height}H0z"/></mask></defs><g mask="url(#mask)">${content}</g>`;
}

const svgOf = ({ width, height }: Canvas, content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>\n`;

const root = (path: string) => new URL(`../${path}`, import.meta.url);
const base64 = (path: string) => readFileSync(root(path)).toString("base64");
const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

/** The name, the job title and the speciality, as the title of the home page says them. */
function textsOf(locale: Locale): string[] {
  const page = readFileSync(root(`content/pages/home/${locale}.md`), "utf8");
  const data: unknown = parse(/^---\n(.*?)\n---/s.exec(page)?.[1] ?? "");
  const title = isRecord(data) ? String(data["title"]) : "";
  const parts = /^(.+) \| (.+?): (.+)$/.exec(title)?.slice(1);
  if (!parts) throw new Error(`The home title in "${locale}" is not "name | job: speciality"`);
  return parts;
}

/** Text on the left and portrait on the right, over the art. The code starts after the text. */
function previewOf(locale: Locale): string {
  const [name = "", job = "", speciality = ""] = textsOf(locale).map(escaped);
  const { width, height } = previewCanvas;
  const font = (family: string, file: string) =>
    `@font-face{font-family:${family};font-weight:200 800;src:url(data:font/woff2;base64,${base64(`src/assets/fonts/${file}`)})}`;
  return `<style>
    ${font("Newsreader", "newsreader-latin-opsz-normal.woff2")}
    ${font("Inter", "inter-latin-wght-normal.woff2")}
    main{position:relative;width:${width}px;height:${height}px;background:${DEEP};color:#fff;font-family:Inter}
    main > *{position:absolute}
    .lines{opacity:.7}
    img{left:${PORTRAIT_CENTRE - 170}px;top:${height / 2 - 170}px;width:340px;border-radius:50%}
    .texts{left:72px;top:0;height:100%;display:flex;flex-direction:column;justify-content:center;white-space:nowrap}
    p{margin:0}
    .name{font:500 86px/1 Newsreader;letter-spacing:-.025em}
    .job{margin-top:30px;font-size:48px;font-weight:600}
    .speciality{margin-top:10px;font-size:48px;color:#8fe3e2}
    .domain{margin-top:44px;font-size:32px;color:#cfe6e5}
  </style>
  <main>
    <div class="lines">${svgOf(previewCanvas, linesOf(previewCanvas))}</div>
    ${svgOf(previewCanvas, codeOf(previewCanvas))}
    <img src="data:image/jpeg;base64,${base64(`public${PORTRAIT}`)}">
    <div class="texts">
      <p class="name">${name}</p>
      <p class="job">${job}</p>
      <p class="speciality">${speciality}</p>
      <p class="domain">${new URL(SITE_ORIGIN).host}</p>
    </div>
  </main>`;
}

const browser = await chromium.launch();

async function draw(canvas: Canvas, content: string, density: number): Promise<Buffer> {
  const { width, height } = canvas;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: density,
  });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${content}`);
  await page.evaluate(() => document.fonts.ready);
  const picture = await page.screenshot({ omitBackground: true });
  await page.close();
  return picture;
}

/** Writes a picture of the code from its transparency, which has the whole drawing. */
async function writeCode(name: string, alpha: Buffer, alphaQuality = 20): Promise<void> {
  const { width, height } = await sharp(alpha).metadata();
  // The colour is the same everywhere, so only the transparency needs quality. `exact` keeps
  // the flat colour where nothing shows.
  const webp = await sharp({ create: { width, height, channels: 3, background: COLOUR } })
    .joinChannel(alpha)
    .webp({ quality: 1, alphaQuality, effort: 6, exact: true })
    .toBuffer();
  writeFileSync(root(`src/assets/art/${name}`), webp);
}

try {
  writeFileSync(
    root("src/assets/art/swell-lines.svg"),
    svgOf(linesCanvas, verticalFade(linesOf(linesCanvas), linesCanvas)),
  );

  const code = await draw(
    codeCanvas,
    svgOf(codeCanvas, verticalFade(codeOf(codeCanvas), codeCanvas)),
    DENSITY,
  );
  const alpha = await sharp(code).extractChannel("alpha").toBuffer();
  await writeCode("swell-code.webp", alpha);

  // On a phone the drawing is 684 pixels wide, and a window of 440 shows 288 of them from the
  // number 60. `src/styles/global.css` has the same numbers.
  const small = await sharp(alpha)
    .resize(684 * DENSITY)
    .png()
    .toBuffer({ resolveWithObject: true });
  const visible = await sharp(small.data)
    .extract({ left: 60 * DENSITY, top: 0, width: 300 * DENSITY, height: small.info.height })
    .extractChannel(0)
    .png()
    .toBuffer();
  // It is the largest element of the first screen of the blog on a phone. Under 14 kB it arrives in
  // the first 10 packets of a connection, without another round trip.
  await writeCode("swell-code-phone.webp", visible, 12);

  const background = `<path fill="${DEEP}" d="M0 0h${coverCanvas.width}v${coverCanvas.height}H0z"/>`;
  const cover = background + linesOf(coverCanvas) + codeOf(coverCanvas);
  writeFileSync(
    root("design/linkedin-cover.png"),
    await draw(coverCanvas, svgOf(coverCanvas, cover), 1),
  );

  for (const locale of LOCALES) {
    // Full colour resolution, so that the edges of the coloured text stay clean.
    const preview = await sharp(await draw(previewCanvas, previewOf(locale), 1))
      .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
      .toBuffer();
    writeFileSync(root(`public${AUTHOR_PREVIEW[locale].image}`), preview);
  }
} finally {
  await browser.close();
}
