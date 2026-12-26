import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { SITE_ORIGIN } from "../../src/domain/site.ts";

interface Step {
  if?: string;
  "continue-on-error"?: unknown;
  run?: string;
  uses?: string;
  env?: Record<string, string>;
  with?: Record<string, unknown>;
}

interface Job {
  needs?: string;
  if?: string;
  env?: Record<string, string>;
  secrets?: unknown;
  environment?: { name: string };
  steps: Step[];
}

interface Workflow {
  on: Record<string, unknown>;
  jobs: Record<string, Job>;
}

function isWorkflow(value: unknown): value is Workflow {
  return typeof value === "object" && value !== null && "on" in value && "jobs" in value;
}

const workflow: unknown = parse(readFileSync(".github/workflows/ci.yml", "utf8"));
if (!isWorkflow(workflow)) throw new Error("ci.yml is not a workflow");
const { jobs } = workflow;

/** A condition written over several lines, as one. */
const condition = (name: string) => jobs[name]?.if?.replaceAll(/\s+/g, " ");

const MAIN = "github.event_name == 'push' && github.ref == 'refs/heads/main'";

describe("publication", () => {
  it("checks the site before publishing it, and the preview before production", () => {
    const chain = ["site", "preview", "production-gate", "production"];
    expect(chain.map((name) => jobs[name]?.needs)).toEqual([
      "verify",
      "site",
      "preview",
      "production-gate",
    ]);
  });

  it("publishes a preview of main and of pull requests from this repository only", () => {
    expect(condition("preview")).toBe(
      `${MAIN} || github.event_name == 'pull_request' && ` +
        "github.event.pull_request.head.repo.full_name == github.repository && " +
        "github.event.pull_request.user.login != 'dependabot[bot]'",
    );
  });

  it("publishes production only from main, after looking at its environment", () => {
    expect([condition("production-gate"), condition("production")]).toEqual([MAIN, MAIN]);
    expect(jobs["production"]?.environment?.name).toBe("production");
    expect(jobs["production-gate"]?.steps.at(-1)?.run).toBe(
      "node scripts/check-environment.ts production",
    );
  });

  it("checks the production address after its deployment, and then the domain", () => {
    const steps = jobs["production"]?.steps ?? [];
    const deployment = steps.findIndex(({ run }) => run?.includes("wrangler deploy"));
    const checks = steps.slice(deployment + 1).filter(({ run }) => run === "pnpm test:http");
    expect(deployment).toBeGreaterThan(-1);
    expect(checks.map(({ env }) => env?.["BASE_URL"])).toEqual([
      "${{ steps.published.outputs.url }}",
      SITE_ORIGIN,
    ]);
    // Neither may be skipped, or fail without failing the run.
    const optional = checks.filter((step) => "if" in step || "continue-on-error" in step);
    expect(optional).toEqual([]);
  });

  it("builds once", () => {
    const builds = Object.entries(jobs).filter(([, job]) =>
      job.steps.some(({ run }) => /pnpm (verify|build)\b/.test(run ?? "")),
    );
    expect(builds.map(([name]) => name)).toEqual(["verify"]);
  });

  it("gives secrets to the deployment steps only", () => {
    const deployments = ["pnpm exec wrangler deploy --env preview"];
    deployments.push("pnpm exec wrangler deploy --env production");
    const withSecrets = Object.values(jobs)
      .flatMap(({ steps }) => steps)
      .filter((step) => JSON.stringify(step).includes("secrets."));
    expect(withSecrets.map(({ run }) => run)).toEqual(deployments);

    // Nothing outside those steps mentions a secret.
    const rest = structuredClone(workflow);
    for (const job of Object.values(rest.jobs)) {
      job.steps = job.steps.filter((step) => !deployments.includes(step.run ?? ""));
    }
    expect(JSON.stringify(rest)).not.toContain("secrets");
    expect(Object.keys(workflow.on)).not.toContain("pull_request_target");
  });

  it("pins every action by commit", () => {
    const actions = Object.values(jobs).flatMap(({ steps }) =>
      steps.flatMap(({ uses }) => (uses ? [uses] : [])),
    );
    expect(actions.filter((uses) => !/@[0-9a-f]{40}$/.test(uses))).toEqual([]);
  });
});
