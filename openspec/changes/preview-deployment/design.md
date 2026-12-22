# Design

## Context

See `proposal.md` for the motivation. `public/_redirects` is written for Cloudflare and tested as text by `tests/contract/redirects.ts`, a model of how Cloudflare should behave. ADR 0001 accepts that Caddy declares redirects a second time, provided that the same tests run against both.

Platform facts, read in the official documentation on 2026-12-22:

- `_headers` rules can match a host. Cloudflare documents `https://:version.:subdomain.workers.dev/*` for exactly this use. They do not reach responses made by Worker code.
- Workers answers trailing-slash and `index.html` variants with a 307 unless `_redirects` says otherwise.
- `wrangler versions upload` cannot create a Worker. The first upload must be `wrangler deploy`.
- `workers.dev` rejects some default library user agents with error 1010.
- GitHub offers required reviewers on the free plan for public repositories, and this one is public. A job that names an environment that does not exist creates it without protection.

Not documented, so the tests must settle it: whether `_headers` applies to 404 and redirect responses, and whether redirects keep the query string. No scenario depends on either. The error page has its own `noindex` tag.

## Goals / Non-Goals

**Goals:**

- Almost everything can be tested without a Cloudflare account, so that an agent can finish the work locally.
- A missing setting stops a deployment instead of letting it through.

**Non-Goals:**

- One preview per pull request.
- Automatic rollback. The author redeploys an earlier version.

## Decisions

### Static assets only, no Worker code
`wrangler.jsonc` points to `dist/` with `not_found_handling: "404-page"`, has no `main`, and declares no route. Worker code would bypass `_headers` and `_redirects`, and its requests are not free.

### `noindex` by host in `public/_headers`
The rule travels with the build and is inert on the real domain, so the same files serve everywhere and nobody has to remember to remove it at the domain switch. *Alternative:* add the header only when building for preview. It needs two builds, and a mistake would deindex production.

### Two Workers, not versions of one
`ai-portfolio-platform-preview` and `ai-portfolio-platform`, declared as Wrangler environments and published with `wrangler deploy`. *Alternative:* upload a version, test it and promote it. It is more elegant, but needs a manual first deployment, and the documentation does not confirm version addresses for Workers without code. Both options are easy to swap later.

### One build per run
CI builds once and passes `dist/` between jobs as an artifact:

`verify` → `site` (container, local Worker, browser checks) → `preview` (deploy, HTTP contract) → `production` (approval, deploy, HTTP contract)

- `preview` runs for `main` and for pull requests from this repository, except those of Dependabot. A concurrency group covers deployment and tests together, so another run cannot replace the site halfway.
- `production` runs only for `main` and names the `production` environment. An earlier job reads that environment through the GitHub API and fails if it has no required reviewer, because GitHub would otherwise create it unprotected.
- Only the deployment steps receive the Cloudflare secrets. No job uses `pull_request_target`.
- The published address comes from Wrangler's output file (`WRANGLER_OUTPUT_FILE_PATH`), so the account subdomain is not written in the repository.

### One HTTP suite, chosen by address
`tests/http/` reads `BASE_URL` and knows nothing about the host, except that a `workers.dev` address must send `noindex`. It does not follow redirects, compares resolved targets, and sends its own `User-Agent`. It takes the expected redirects from one table shared with the current text tests, so both check the same list. It is a separate Vitest project: `pnpm verify` stays fast and needs neither Docker nor a network.

`wrangler dev` runs the same suite on Cloudflare's runtime without an account. It shows real 307 answers before anything is published.

### Caddy
The `Dockerfile` copies `dist/` and the `Caddyfile` into the official 2.11.9 Alpine image, pinned by digest. It does not build the site, which keeps the one-build rule. Redirects are explicit 301 rules placed before the file server. `handle_errors` serves `404.html` with status 404, and `_redirects` and `_headers` are hidden. Compression is on, so that Lighthouse measures something similar to production.

`compose.yaml` binds `127.0.0.1:8080`, uses a non-root user, a read-only file system, no added privileges, and memory and CPU limits. *Alternative:* generate the Caddy rules from `_redirects`. For five rules, a generator is more code than the duplicate it removes.

### Browser checks run on the container
Lighthouse gives a low SEO score to a page with `noindex`, so it cannot measure a `workers.dev` address. The container also avoids network noise. Only Chromium is installed. Both tools take the pages from `src/domain/routes.ts`, so a new page is covered without extra work.

## Risks / Trade-offs

- [One Cloudflare token serves preview and production, because Cloudflare does not limit this permission to one Worker] → The approval protects against mistakes, not against someone with write access to the repository. Only the author has it.
- [The exact minimum token permission is not documented] → If the first deployment is rejected, the error names what is missing. Zone permissions are never added.
- [Lighthouse scores vary between runs] → Median of three runs. If it still fails without a cause, stop and report; do not lower the minimum.
- [Two pull requests share the preview] → A new run waits for the current one. GitHub keeps only one run waiting, so an older one may have to be repeated by hand.
- [pnpm blocks dependency install scripts that are not approved] → Approve only those that Wrangler needs, by name, in `pnpm-workspace.yaml`.
- [The sandbox of the agent cannot reach Docker] → Container commands need permission to run outside it.
- [The preview and production addresses can only be checked after the author's setup] → The local Worker covers all but the `noindex` header, which is also checked as text.

## Migration Plan

1. The author completes the steps in `proposal.md` and pushes the branch.
2. The pull request publishes the first preview. The HTTP contract confirms `noindex`.
3. After the merge, the author approves the first production deployment, still on `workers.dev`.

To go back, delete both Workers. The current site is not involved.
