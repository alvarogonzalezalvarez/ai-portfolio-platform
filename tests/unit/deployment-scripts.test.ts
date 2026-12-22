import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { protectionProblem } from "../../scripts/check-environment.ts";
import { publishedUrl } from "../../scripts/published-url.ts";

interface Environment {
  protection_rules: { type: string }[];
}

/** An answer of GitHub's API, recorded and without personal data. */
function recorded(name: string): unknown {
  return JSON.parse(readFileSync(`tests/unit/fixtures/environment-${name}.json`, "utf8"));
}

function isEnvironment(value: unknown): value is Environment {
  return typeof value === "object" && value !== null && "protection_rules" in value;
}

/** What Wrangler writes to WRANGLER_OUTPUT_FILE_PATH, reduced to what is read. */
function wranglerOutput(targets: string[]): string {
  const deploy = JSON.stringify({ type: "deploy", targets });
  return `{"type":"wrangler-session","version":1}\n${deploy}\n`;
}

describe("production environment check", () => {
  const answer = recorded("protected");
  if (!isEnvironment(answer)) throw new Error("The recorded answer has no protection rules");

  it("accepts an environment with a required reviewer", () => {
    expect(protectionProblem(200, answer)).toBeUndefined();
  });

  it("rejects a missing environment", () => {
    expect(protectionProblem(404, recorded("missing"))).toBe("it does not exist");
  });

  it.each([
    ["no rules", []],
    ["only other rules", answer.protection_rules.filter(({ type }) => type === "branch_policy")],
    ["an empty list of reviewers", [{ type: "required_reviewers", reviewers: [] }]],
  ])("rejects an environment with %s", (_, rules) => {
    expect(protectionProblem(200, { ...answer, protection_rules: rules })).toBe(
      "it has no required reviewer",
    );
  });

  it("rejects any other answer", () => {
    expect(protectionProblem(403, {})).toBe("GitHub answered 403");
  });
});

describe("published address", () => {
  it("reads the workers.dev address of the deployment", () => {
    expect(publishedUrl(wranglerOutput(["https://site.someone.workers.dev"]))).toBe(
      "https://site.someone.workers.dev",
    );
  });

  it("fails when there is none", () => {
    expect(() => publishedUrl(wranglerOutput([]))).toThrow(/no workers.dev address/);
  });
});
