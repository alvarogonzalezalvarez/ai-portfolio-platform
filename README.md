# ai-portfolio-platform

Source of the personal website, CV and technical portfolio of Álvaro González Álvarez, planned to replace the current site at [alvarogonzalezalvarez.com](https://alvarogonzalezalvarez.com/). It is also a public lab for AI-assisted engineering: Spec-Driven Development, deterministic verification and human approval gates.

> **Status:** home page in English and Spanish, with its URL, language and metadata rules checked by scripts. CI publishes a preview and, once the author approves it, a production copy, both on `workers.dev` and not indexed. The domain is still served from another repository.

Architecture decisions are recorded in `docs/adr/`. The rules every coding agent follows are in [`AGENTS.md`](AGENTS.md).

## Development

Requires pnpm 12, which installs the pinned Node.js version.

```sh
pnpm install
pnpm dev     # local server
pnpm verify  # every check, the build and the tests
```

After `pnpm build`, the built site can be checked as a host serves it. All but `test:worker` need Docker.

```sh
docker compose up --build              # the site on http://127.0.0.1:8080
pnpm test:container                    # HTTP contract: redirects, status codes, headers
pnpm test:worker                       # the same on Cloudflare's runtime, without an account
BASE_URL=https://example.com pnpm test:http   # the same on any running address

pnpm exec playwright install chromium  # once, for the two checks below
pnpm test:browser                      # accessibility, design and widths
pnpm test:lighthouse                   # Lighthouse scores
```

The picture of the page headers and the LinkedIn cover are drawn by `scripts/header-art.ts`, which is run by hand only to change them.

## Publishing

One build goes through the pipeline in `.github/workflows/ci.yml`: checks, preview (pull requests from this repository and `main`) and, for `main` only, production after approval in GitHub. To go back to an earlier version, redeploy it.

## License

Code is released under the [MIT License](LICENSE). Site content (everything under `content/`, including the CV, articles and images) is excluded from it: all rights reserved. The fonts in `src/assets/fonts/` have their own licence, the SIL Open Font License.
