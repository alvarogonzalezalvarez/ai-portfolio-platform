// Draws the swell of the page headers and the LinkedIn cover, and writes them to the
// repository. It is run by hand, only to change the drawing: the build uses its output.
// Usage: pnpm exec node scripts/header-art.ts
//
// The code is an excerpt of `src/domain/`, kept in `header-art-code.txt` so that the drawing
// does not change when those modules do. It needs the DejaVu Sans Mono font installed.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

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

const browser = await chromium.launch();

async function draw(canvas: Canvas, svg: string, density: number): Promise<Buffer> {
  const { width, height } = canvas;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: density,
  });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
  const picture = await page.screenshot({ omitBackground: true });
  await page.close();
  return picture;
}

const output = (path: string) => new URL(`../${path}`, import.meta.url);

try {
  writeFileSync(
    output("src/assets/art/swell-lines.svg"),
    svgOf(linesCanvas, verticalFade(linesOf(linesCanvas), linesCanvas)),
  );

  const code = await draw(
    codeCanvas,
    svgOf(codeCanvas, verticalFade(codeOf(codeCanvas), codeCanvas)),
    DENSITY,
  );
  // The colour is the same everywhere and the drawing is in the transparency, so only the
  // second one needs quality. `exact` keeps the flat colour where nothing shows.
  const { width, height } = await sharp(code).metadata();
  const alpha = await sharp(code).extractChannel("alpha").toBuffer();
  const webp = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: COLOUR,
    },
  })
    .joinChannel(alpha)
    .webp({ quality: 1, alphaQuality: 20, effort: 6, exact: true })
    .toBuffer();
  writeFileSync(output("src/assets/art/swell-code.webp"), webp);

  const background = `<path fill="${DEEP}" d="M0 0h${coverCanvas.width}v${coverCanvas.height}H0z"/>`;
  const cover = background + linesOf(coverCanvas) + codeOf(coverCanvas);
  writeFileSync(
    output("design/linkedin-cover.png"),
    await draw(coverCanvas, svgOf(coverCanvas, cover), 1),
  );
} finally {
  await browser.close();
}
