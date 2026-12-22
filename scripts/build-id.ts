import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const BUILD_ID_FILE = "build.txt";

/**
 * A fingerprint of every file of a build, `_redirects` and `_headers` included. A host
 * serves it, which tells apart this build from the one published before.
 */
export function buildId(directory: string): string {
  const hash = createHash("sha256");
  const files = globSync("**/*", { cwd: directory })
    .filter((file) => file !== BUILD_ID_FILE && statSync(join(directory, file)).isFile())
    .toSorted();
  for (const file of files) {
    const content = readFileSync(join(directory, file));
    hash.update(`${file}\0${content.length}\0`).update(content);
  }
  return `${hash.digest("hex")}\n`;
}
