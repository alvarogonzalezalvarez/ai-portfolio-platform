# AGENTS.md — ai-portfolio-platform

## Project
Personal site, CV and technical portfolio, replacing the current `alvarogonzalezalvarez.com`. Static Astro site in TypeScript, hosted on Cloudflare Workers. Decisions: `docs/adr/0001-technology-stack.md` (stack) and `docs/adr/0002-spec-driven-workflow-with-openspec.md` (workflow).

## Invariants
- URLs: English lives at `/` and Spanish at `/es/`. `/en/*` redirects to `/*` with a 301. Never remove or move a page, or any URL that search engines index, without a 301. This does not cover assets such as CSS, JavaScript and fonts.
- Content pages must be complete without client-side JavaScript.
- AI crawlers are allowed: `search`, `ai-input` and `ai-train` are all `yes`.
- Never invent or infer facts about the author. Ask instead.
- Never change DNS or Cloudflare dashboard settings; the author does it by hand. The zone also carries email (MX) and Search Console verification (TXT).
- No LLM vendor SDK in this site.

## Language
- Repo artifacts (code, docs, specs, ADRs, commits): English.
- Replies to the user in chat: Spanish.

## Environment
- Development: Windows 11 + WSL2 (Ubuntu), repository in the WSL filesystem, Docker Engine inside WSL (not Docker Desktop), x86-64, 32 GB RAM. Author's time zone: Europe/Madrid.
- Shared NAS: if deployed on the Synology DS920+, the app shares it with a live site and a MongoDB instance that must keep running, so containers there need explicit resource limits.
- Domains: the author owns `alvarogonzalezalvarez.com` (planned host of this app) and `mansionderceto.com`.

## Workflow
To choose the next change, read `docs/roadmap.md`. Remove its entry when the change is archived.

1. Propose the change with OpenSpec and stop. Write no implementation until the author approves it.
2. Once approved, implement in a new session that reads only `openspec/changes/<id>/` and the files it needs, and continue without stopping until the branch is ready for a pull request.
3. While working, run only the tests affected by each edit. Run `pnpm verify` once at the end, and again only after a fix. Check in depth what is risky: redirects, SEO metadata and anything about the domain. After two failed attempts with the same cause, stop and report.
4. Have a reviewer with a clean context check every scenario of the specs and look for bugs, without editing. Fix the findings that you confirm, archive the change and remove its roadmap entry.
5. Finish with a summary for the author: what changes for visitors, the decisions you made, what the review found, what could not be checked, and what the author has to do. Also explain the most interesting parts of the implementation and why they were solved that way, because this project is also a place to learn.

When the spec leaves something open, choose the simplest option that is easy to undo, continue, and list it in the summary. Stop and ask only if a requirement would have to change, the step is hard to undo, or it needs a fact about the author.

Do what was asked. List other improvements in the summary instead of making them.

No spec is needed for fixes that restore documented behaviour, refactors that keep it, tooling, or text edits. Structural decisions need an ADR in `docs/adr/` (MADR minimal template); replace an accepted ADR with a new one instead of rewriting its decision.

Never weaken, skip or delete a test, lint rule or spec scenario to get a passing run.

## Git
- Atomic Conventional Commits. Keep specs and ADRs in separate commits from implementation: `docs(spec):`, then `feat:`/`test:`, then `docs(spec):` to archive.
- Commit locally; the author pushes.
- Never commit to `main`. Use short-lived `<type>/<change-id>` branches and pull requests, merged by rebase once CI passes.
- Never bypass hooks or rewrite published history.

## Commands
pnpm pins Node.js and every dependency in `package.json`.
- Install: `pnpm install` (also enables the git hooks)
- Develop: `pnpm dev`
- Fix formatting: `pnpm format`
- Fast checks (format, lint, CSS, types): `pnpm check`; runs before every commit
- Validate OpenSpec specs and changes: `pnpm check:specs`
- Full verification (checks, specs, build, HTML, tests on `dist/`): `pnpm verify`

The host checks need a fresh `pnpm build`; all but `test:worker` also need Docker.
- HTTP contract on the local container: `pnpm test:container`
- HTTP contract on a local Worker: `pnpm test:worker`
- HTTP contract on a running address: `BASE_URL=<url> pnpm test:http`
- Accessibility and 320-pixel width: `pnpm test:browser`
- Lighthouse scores: `pnpm test:lighthouse`
- Browser for the last two, once per Playwright version: `pnpm exec playwright install chromium`
