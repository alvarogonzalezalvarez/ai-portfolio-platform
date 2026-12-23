# Tasks

## 1. Markdown versions

- [x] 1.1 Add `turndown` and the conversion function in `src/domain/`, with the rule for a link that wraps a heading, absolute URLs and the YAML block. Check: unit tests for a project card, nested emphasis, a list, a code block, an image, a title with quotes and a colon, and text with Markdown characters.
- [x] 1.2 Write the `index.md` of every page of `PAGES` at the end of the build, before the build id. Check: contract tests for missing and extra versions, and the existing test of the build id. Two builds give the same files.
- [x] 1.3 Add `satteri` to the development dependencies and compare each Markdown version with its page. Check: contract tests for every scenario of "Same content as the page", "Markdown works away from the site" and "Markdown metadata".

## 2. Index and discovery

- [x] 2.1 Add `/llms.txt` with the approved texts. Check: contract tests for every scenario of "Index for AI clients".
- [x] 2.2 Add the `alternate` and `describedby` links to the layout, only for indexable pages. Check: contract tests for every scenario of "Discovery from the page", and `pnpm check:html`.

## 3. Headers

- [x] 3.1 Add the canonical rules to `public/_headers`. Check: a contract test compares them with `PAGES` in both directions, and fails with a rule removed.
- [x] 3.2 Extend the HTTP contract with the content type of Markdown versions and `llms.txt`, the canonical header on Markdown versions only, and `/does-not-exist/index.md`. Check: `pnpm test:worker` passes.
- [x] 3.3 Add the same headers to `Caddyfile`, and the content types if Caddy does not send them. Check: `pnpm test:container` passes.

## 4. Integration

- [x] 4.1 Break each new contract test once in a temporary copy and confirm that it fails. Check: list the results in the summary.
- [x] 4.2 Read the six Markdown versions and `llms.txt` in full. Check: no leftover markup or broken structure that the tests do not see.
- [x] 4.3 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove "AI-friendly output" from the roadmap. Renumber the steps, and correct "Requires steps 1 and 3" in the domain switch, which then points to the visual design as step 2.
