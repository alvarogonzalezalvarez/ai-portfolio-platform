/** Red, green and blue, from 0 to 255. */
export type Colour = readonly [number, number, number];

/** The deep turquoise of the coloured areas. */
export const DEEP = "rgb(10, 74, 82)";

/** Reads the `rgb()` value of a computed style. It rejects a transparent colour. */
export function parseColour(value: string): Colour {
  const [, red, green, blue] = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value) ?? [];
  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error(`Not an opaque colour: ${value}`);
  }
  return [Number(red), Number(green), Number(blue)];
}

/** Takes the gamma out of a channel. */
function linear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance, as WCAG defines it. */
export function luminance([red, green, blue]: Colour): number {
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

export function contrast(one: Colour, other: Colour): number {
  const [first, second] = [luminance(one), luminance(other)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
