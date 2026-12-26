import { appendFileSync, globSync } from "node:fs";
import { join } from "node:path";

/** Where Astro writes the files whose names change with their content. */
export const FINGERPRINTED = "_astro";

export const KEEP = "Cache-Control: public, max-age=31536000, immutable";

/**
 * Adds to `_headers` a rule for each fingerprinted file, so that browsers keep it. One rule for
 * the whole folder would be shorter, but Cloudflare applies it to the error page too, and a
 * browser would remember for a year that a file is missing. It reads 100 rules at most: the
 * HTTP contract fails if a file is left without its header.
 */
export function writeAssetHeaders(directory: string): void {
  const files = globSync(`${FINGERPRINTED}/*`, { cwd: directory }).toSorted();
  const rules = files.map((file) => `/${file}\n  ${KEEP}\n`);
  appendFileSync(join(directory, "_headers"), `\n${rules.join("")}`);
}
