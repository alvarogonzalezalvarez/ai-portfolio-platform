# Tasks

## 1. HTTP contract

- [ ] 1.1 Move the expected redirects of `tests/contract/redirects.test.ts` to a table that other suites can import. Check: `pnpm test` passes with the same cases as before.
- [ ] 1.2 Add `tests/http/` as a separate Vitest project that reads `BASE_URL`, covering home pages, redirects, 404 answers, private configuration files, content equal to `dist/`, and `noindex` on `workers.dev`. Check: it fails with a clear message when `BASE_URL` is missing, and `pnpm verify` does not run it.

## 2. Worker

- [ ] 2.1 Add `wrangler` and `wrangler.jsonc` with the preview and production environments. Check: `wrangler deploy --dry-run` accepts both, and a contract test confirms that there is no route, custom domain or Worker code.
- [ ] 2.2 Add `public/_headers`. Check: a contract test confirms that every `X-Robots-Tag` rule names a `workers.dev` host, and fails when the rule is changed to `/*`.
- [ ] 2.3 Add `pnpm test:worker`, which starts `wrangler dev`, runs the HTTP suite and stops it. Check: it passes, and fails when a redirect is removed from `_redirects`.

## 3. Container

- [ ] 3.1 Add `Dockerfile`, `.dockerignore`, `Caddyfile` and `compose.yaml`. Check: `docker compose up` serves `/`, and `docker inspect` shows a non-root user, the limits and the loopback binding.
- [ ] 3.2 Add `pnpm test:container`, which starts the container, runs the HTTP suite and stops it. Check: it passes, and fails when a redirect is removed from the `Caddyfile`.
- [ ] 3.3 Add the Docker ecosystem to `.github/dependabot.yml`, with the same cooldown. Check: the image is pinned by version and digest, and the file follows the Dependabot schema.

## 4. Browser checks

- [ ] 4.1 Add Playwright with axe for every page and the error page, in both colour schemes and at phone and desktop widths, plus the 320-pixel check. Check: it passes against the container, and fails with a low-contrast colour in a temporary copy.
- [ ] 4.2 Add Lighthouse CI with the minimum scores of the spec. Check: it passes against the container for `/` and `/es/`, and fails with a page without description in a temporary copy.

## 5. Pipeline

- [ ] 5.1 Make `verify` upload `dist/`, and add the `site` job with the container, local Worker and browser checks. Check: `zizmor` reports nothing, and every action is pinned by commit.
- [ ] 5.2 Add the `preview` job with its conditions, concurrency group and HTTP suite against the published address. Check: a contract test reads the workflow and confirms that forks and Dependabot are excluded and that only deployment steps receive secrets.
- [ ] 5.3 Add the check of the `production` environment and the `production` job. Check: the script fails for a missing environment and for one without reviewers, with recorded API answers, and a contract test confirms the order of the jobs and the `main` condition.

## 6. Documentation and integration

- [ ] 6.1 Add the new commands to `AGENTS.md` and `README.md`, and update the status in `README.md`. Check: each command runs as written.
- [ ] 6.2 Run `pnpm verify`, `pnpm test:worker`, `pnpm test:container` and the browser checks from a clean clone. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it and remove its roadmap entry.
- After the author pushes: confirm in the pull request that the preview is published and sends `noindex`.
- After the merge: confirm that production waits for approval, and that its address passes the HTTP contract.
