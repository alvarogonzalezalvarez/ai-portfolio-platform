// Fails unless the GitHub environment exists and someone has to approve its deployments.
// Usage: node scripts/check-environment.ts <environment>

import { isRecord } from "./is-record.ts";

function isReviewerRule(rule: unknown): boolean {
  if (!isRecord(rule) || rule["type"] !== "required_reviewers") return false;
  const reviewers = rule["reviewers"];
  return Array.isArray(reviewers) && reviewers.length > 0;
}

/** Why the answer of GitHub's "get an environment" call does not allow a deployment. */
export function protectionProblem(status: number, body: unknown): string | undefined {
  if (status === 404) return "it does not exist";
  if (status !== 200) return `GitHub answered ${status}`;
  const rules = isRecord(body) ? body["protection_rules"] : undefined;
  const reviewed = Array.isArray(rules) && rules.some(isReviewerRule);
  return reviewed ? undefined : "it has no required reviewer";
}

async function main(name: string | undefined): Promise<void> {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
  if (!name || !GITHUB_API_URL || !GITHUB_REPOSITORY || !GITHUB_TOKEN) {
    throw new Error("Give an environment name, and run this in GitHub Actions with GITHUB_TOKEN.");
  }
  const response = await fetch(
    `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/environments/${encodeURIComponent(name)}`,
    { headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${GITHUB_TOKEN}` } },
  );
  const problem = protectionProblem(response.status, await response.json());
  if (problem) throw new Error(`Not deploying to the "${name}" environment: ${problem}.`);
}

if (import.meta.main) await main(process.argv[2]);
