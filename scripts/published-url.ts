// Gives a workflow the workers.dev address that `wrangler deploy` published to, so that
// the account's subdomain is not written in the repository.
// Usage: node scripts/published-url.ts <file written by WRANGLER_OUTPUT_FILE_PATH>
import { appendFileSync, readFileSync } from "node:fs";
import { isRecord } from "./is-record.ts";

/** The addresses a line of Wrangler's output says it deployed to. */
function deployTargets(line: string): string[] {
  const entry: unknown = JSON.parse(line);
  if (!isRecord(entry) || entry["type"] !== "deploy" || !Array.isArray(entry["targets"])) return [];
  return entry["targets"].filter((target) => typeof target === "string");
}

export function publishedUrl(output: string): string {
  const targets = output
    .split("\n")
    .filter((line) => line.trim() !== "")
    .flatMap(deployTargets);
  const url = targets.find((target) => /^https:\/\/[^/\s]+\.workers\.dev$/.test(target));
  if (!url) throw new Error(`Wrangler reported no workers.dev address: ${targets.join(", ")}`);
  return url;
}

function main(file: string | undefined): void {
  const { GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  if (!file || !GITHUB_OUTPUT || !GITHUB_STEP_SUMMARY) {
    throw new Error("Give Wrangler's output file, and run this in GitHub Actions.");
  }
  const url = publishedUrl(readFileSync(file, "utf8"));
  appendFileSync(GITHUB_OUTPUT, `url=${url}\n`);
  appendFileSync(GITHUB_STEP_SUMMARY, `Published at ${url}\n`);
}

if (import.meta.main) main(process.argv[2]);
