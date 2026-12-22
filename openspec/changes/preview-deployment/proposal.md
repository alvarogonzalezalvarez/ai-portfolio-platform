# Proposal

## Why

The rules that protect the search position of the site are only checked on files. Redirects, status codes and headers are produced by a host, and no host exists yet. Before content is migrated, the site needs a place where those rules are checked over HTTP and where the author can look at a change before approving it, without search engines indexing the copy.

## What Changes

- Add a Caddy container that serves the built site for local use.
- Add two Cloudflare Workers on `workers.dev`: a preview, updated by pull requests and by `main`, and production, updated only from `main` after the author approves it on GitHub.
- Send `X-Robots-Tag: noindex` on `workers.dev` addresses, from the first deployment. The rule depends on the host name, so it cannot reach `alvarogonzalezalvarez.com`.
- Run one set of HTTP contract tests against the container, a local Worker and the deployed Workers.
- Check the pages in CI with Playwright and axe (accessibility) and with Lighthouse.
- Let Dependabot update the container image.

Out of scope: the production domain, DNS, content, visual design, security headers, cache rules, analytics, and deploying the container to the NAS.

## Capabilities

### New Capabilities

- `deployment`: where the site is published, what must pass first and who approves it.
- `page-quality`: the accessibility and performance level that every page must keep.

### Modified Capabilities

- `url-contract`: unknown URLs must return status 404, and every host must give the same answers.
- `seo-metadata`: copies on `workers.dev` are not indexed, and the rule about `noindex` tells apart the page and the host.

## Impact

- Code: `Dockerfile`, `compose.yaml`, `Caddyfile`, `wrangler.jsonc`, `public/_headers`, `tests/`, `.github/`, `package.json`, `README.md`, `AGENTS.md` (commands only).
- Development dependencies: `wrangler`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, all chosen in ADR 0001.
- Public exposure: the site becomes reachable at two `workers.dev` addresses, which show the `workers.dev` subdomain of the author's account.
- Current site: none. It stays on GitHub Pages.

## Approved by the author

The author approved this proposal and the assumptions below on 2026-12-22.

### Facts about the author

None is added to the site.

### Assumptions

1. **"Production" is a Worker without a domain for now.** It lets the approval step be tested before the domain switch, which stays a separate change.
2. **Pull requests deploy to one shared preview.** The latest one wins. Pull requests from forks and from Dependabot are not deployed, because they must not receive the Cloudflare token.
3. **The author approves their own production deployments.** They are the only maintainer, so GitHub's option to prevent self-review stays off.
4. **Quality thresholds.** No axe violation of WCAG 2.2 A or AA. Lighthouse scores of at least 95 for performance and best practices, and 100 for accessibility and SEO.
5. **The container does not send `noindex`.** It listens only on the local machine.

### Steps for the author

Completed by the author on 2026-12-22. The environment rules and the names of both secrets were checked through the GitHub API; the first preview deployment will show whether their values work.

1. In Cloudflare, make sure the account has a `workers.dev` subdomain.
2. Create an API token limited to that account, with the single permission Workers Scripts: Edit. Give it no zone permission, so that it cannot change DNS.
3. In GitHub, save it as the repository secret `CLOUDFLARE_API_TOKEN`, and the account ID as the secret `CLOUDFLARE_ACCOUNT_ID`.
4. Create the environment `production`, with the author as required reviewer, "Prevent self-review" off, administrator bypass off, and deployments allowed only from `main`.
