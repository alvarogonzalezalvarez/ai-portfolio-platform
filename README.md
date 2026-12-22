# ai-portfolio-platform

Source of the personal website, CV and technical portfolio of Álvaro González Álvarez, planned to replace the current site at [alvarogonzalezalvarez.com](https://alvarogonzalezalvarez.com/). It is also a public lab for AI-assisted engineering: Spec-Driven Development, deterministic verification and human approval gates.

> **Status:** home page in English and Spanish, with its URL, language and metadata rules checked by scripts. Nothing is deployed; the current site is still served from another repository.

Architecture decisions are recorded in `docs/adr/`. The rules every coding agent follows are in [`AGENTS.md`](AGENTS.md).

## Development

Requires pnpm 12, which installs the pinned Node.js version.

```sh
pnpm install
pnpm dev     # local server
pnpm verify  # every check, the build and the tests
```

## License

Code is released under the [MIT License](LICENSE). Site content (everything under `content/`, including the CV, articles and images) is excluded from it: all rights reserved.
