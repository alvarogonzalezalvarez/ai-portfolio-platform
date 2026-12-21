---
status: accepted
date: 2026-12-21
decision-makers: Álvaro González Álvarez
---

# Build the site as static HTML with Astro and TypeScript 7, hosted on Cloudflare Workers

## Context and Problem Statement

The current personal site must be replaced by a platform that serves as CV, project showcase and technical blog, in English and Spanish. Which stack keeps its search ranking, costs close to nothing to run, and lets coding agents make safe changes with fast, deterministic feedback?

Facts about the current site, observed on 2026-12-21, that constrain the choice:

- `/` is the English home page and `/es/` the Spanish one. Both are canonical and linked through `hreflang`. `/en/` returns 404.
- It is served by GitHub Pages behind Cloudflare, from three repositories (root, `es`, `blog`).
- `/blog/` is live (one article, four categories and a feed) but missing from `sitemap.xml`.
- The domain's DNS zone also carries email (MX) and the Search Console verification (TXT).

## Decision Drivers

- Search ranking: no indexed URL may be lost, and content must be readable without JavaScript.
- Agent efficiency: strict types, explicit conventions, little hidden behaviour, one command to verify a change.
- Low running cost and low latency, with a way out of any provider.
- Room for interactive demos and AI/MCP features later, without coupling the site to one LLM vendor.

## Considered Options

* Astro, static output
* Next.js
* TanStack Start
* SvelteKit
* Hugo or Eleventy

## Decision Outcome

Chosen option: "Astro, static output", because it ships HTML with no client JavaScript by default, validates content against typed schemas at build time, and offers agent-oriented tooling (background dev server, JSON logs, official documentation MCP server).

### Components

Versions are the latest stable releases on 2026-12-21. Exact patches are pinned in `package.json` and the lockfile, which are the source of truth once they exist.

| Concern | Choice | Version | Released |
|---|---|---|---|
| Framework | Astro, static output, no adapter | 7.5.3 | 2026-12-21 (7.0: 2026-06-22) |
| Language | TypeScript, Astro `strictest` preset | 7.1.2 | 2026-12-17 |
| Type checking of `.astro` | `@astrojs/ts-content-mapper` | 0.2.1 | 2026-12-10 |
| Runtime (build only) | Node.js LTS | 26.15.1 | 2026-12-17 |
| Package manager | pnpm, which also pins Node.js | 12.30.1 | 2026-12-17 |
| Content | Markdown, Content Collections, Zod 4 | bundled with Astro | – |
| Styling | Native CSS, scoped styles, design tokens | – | – |
| Lint (TS) | Oxlint with type-aware rules (`oxlint-tsgolint`) | 1.99.0 / 7.1.2000 | 2026-12-21 / 2026-12-17 |
| Format | Oxfmt | 0.84.0 | 2026-12-21 |
| Lint (CSS) | Stylelint, `stylelint-declaration-strict-value` | 18.2.0 / 1.13.0 | 2026-12-02 / 2026-11-11 |
| Unit and contract tests | Vitest | 5.1.2 | 2026-11-25 |
| Browser and accessibility tests | Playwright, `@axe-core/playwright` | 1.66.1 / 4.14.1 | 2026-12-17 / 2026-11-24 |
| HTML and performance checks | html-validate, Lighthouse CI | 11.30.0 / 0.18.0 | 2026-12-20 / 2026-12-17 |
| Production hosting | Cloudflare Workers Static Assets (Wrangler) | 4.176.2 | 2026-12-21 |
| Local container | Caddy serving the same `dist/` | 2.11.9 | 2026-11-05 |

**Version policy:** use the latest stable release whose peer dependencies are mutually compatible. pnpm does not install versions published less than 24 hours ago.

### Fallback for type checking

TypeScript 7.1 was released four days before this decision and the content mapper is a 0.x package, so the choice is conditional. Before any other tooling is added, type errors are seeded in `.astro` files (missing prop, wrong prop type, unchecked index access, unknown content field) and the result is compared with `astro check` on TypeScript 6.

If TypeScript 7.1 misses any error that `astro check` reports, use TypeScript 6.0.3 with `@astrojs/check` instead. Oxlint and Oxfmt stay in both cases.

**Result (2026-12-22): TypeScript 7.1 is kept.** With Astro 7.5.2, 14 files with seeded errors and one valid page, both tools reported the same 15 errors at the same positions and none in the valid page. One run took 0.2 s with `tsc` 7.1.2 and 2.1 s with `astro check` 0.9.12 on TypeScript 6.0.3.

One limitation appeared: `oxlint-tsgolint` 7.1.2000 rejects a `tsconfig.json` that declares content mappers. The mapper is therefore declared in `tsconfig.check.json`, which only `tsc` reads. Type-aware lint rules cover `.ts` files, not `.astro` files.

### Rejected alternatives

| Concern | Rejected | Reason |
|---|---|---|
| Framework | Next.js 16.5.3, TanStack Start 1.170.1 | Application-oriented; slower first render than Astro in the benchmark below |
| Framework | SvelteKit 3.5.3 | New major (2026-10-01); higher agent cost in the benchmark below |
| Framework | Hugo 0.172.4, Eleventy 3.1.8 | Fast builds, but templates are not type-checked |
| Type checking | TypeScript 6.0.3 with `astro check` | Supported today, but Astro has announced its deprecation; kept as the fallback |
| Lint and format | ESLint with `typescript-eslint` 8.77.0 | Requires TypeScript below 6.1 |
| Lint and format | Prettier 3.10.3 | Its Astro plugin has open whitespace bugs |
| Lint and format | Biome 2.6.11 | Astro support is experimental, with documented false positives |
| Toolchain | Vite+ 1.11.1 | Its documentation only covers Astro by delegating to Astro's own CLI |
| Runtime | Bun 1.5.0 | Its main gain is speed, which does not matter at this size |
| Content | MDX | Puts code inside content; revisit with the first demo that needs it |
| Content | A CMS | Adds a source of truth outside Git |
| Styling | Tailwind CSS 4.3.5 | Moves styling into long class lists, which this project wants to avoid |
| Hosting | Cloudflare Pages | Cloudflare recommends Workers for new sites |
| Hosting | GitHub Pages | No custom response headers |
| Hosting | Self-hosted NAS | Search ranking would depend on a home connection and shared hardware |

### Consequences

* Good, because content pages work without JavaScript, for people, search engines and AI crawlers alike.
* Good, because requests for static assets on Cloudflare Workers are free and unlimited.
* Good, because the output is plain files: the same `dist/` runs in the Caddy container on any host.
* Good, because rolling back the domain only means pointing it to the untouched GitHub Pages repositories.
* Bad, because Oxlint does not lint `.astro` templates. The Astro compiler, `tsc`, html-validate and axe cover that gap.
* Bad, because Oxfmt is still 0.x, so upgrades may reformat files.
* Bad, because Astro releases often (16 stable versions in 60 days) and belongs to Cloudflare, also the hosting provider. The MIT license, static output and absence of an adapter limit the exposure.
* Bad, because redirects and headers are declared twice, for Cloudflare and for Caddy. The same contract tests run against both.

### Future AI and MCP features

Each demo is deployed on its own subdomain, and this site only links to it. No LLM vendor SDK is added to the site. The first AI feature needs its own ADR, covering a vendor-neutral interface and spending limits.

## More Information

**Benchmark.** Nolan Lawson had an agent build the same application with 12 stacks, five runs each. Median cost was $2.76 for Astro, $4.28 for SvelteKit and $4.97 for Angular. Astro had the shortest median time and the fastest LCP (810 ms, against 2,090 ms for Next.js and 2,028 ms for TanStack Start). Limits: one application, one agent (Claude Code), and the three cheapest stacks are within the margin of error. Read through DevClass; the original post was not located.

**Sources**, all accessed on 2026-12-21:

- Versions and dates: registry.npmjs.org, nodejs.org/dist, GitHub Releases (Caddy, Hugo).
- Astro: [7.0 release](https://astro.build/blog/astro-7/), [AI guide](https://docs.astro.build/en/guides/build-with-ai/), [i18n routing](https://docs.astro.build/en/guides/internationalization/), [`astro check` and TypeScript 7](https://github.com/withastro/astro/pull/18053), [content mapper](https://github.com/withastro/astro/tree/main/packages/language-tools/ts-content-mapper), [joining Cloudflare](https://blog.cloudflare.com/astro-joins-cloudflare/)
- TypeScript: [7.1 release](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
- Oxc: [type-aware linting](https://oxc.rs/docs/guide/usage/linter/type-aware.html), [formatter languages](https://oxc.rs/docs/guide/usage/formatter/language-support.html), [framework compatibility](https://oxc.rs/compatibility.html)
- Rejected tools: [Biome language support](https://biomejs.dev/internals/language-support/), [Prettier plugin issues](https://github.com/withastro/prettier-plugin-astro/issues), [Vite+](https://viteplus.dev/guide/), [Bun](https://bun.com/docs/installation)
- pnpm: [runtime pinning](https://pnpm.io/package_json), [supply chain security](https://pnpm.io/supply-chain-security)
- Cloudflare: [static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Pages and Workers](https://developers.cloudflare.com/pages/), [headers](https://developers.cloudflare.com/workers/static-assets/headers/)
- GitHub Pages headers: [community discussion](https://github.com/orgs/community/discussions/54257), not official documentation
- Benchmark: [DevClass, 2026-11-04](https://www.devclass.com/ai-ml/2026/11/04/pokemon-bakeoff-reveals-best-javascript-frameworks-for-ai/5307282)
