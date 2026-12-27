# Tasks

## 1. Settings

- [x] 1.1 Confirm that the author has given the token and has set "Enable with JS Snippet installation". Check: the token is in the conversation or the change; if not, stop and ask for it.
- [x] 1.2 Confirm that the privacy page is in `main`, or in this branch, and that it covers the analytics. Check: the built page names Cloudflare Web Analytics in both languages; if not, stop and tell the author.
- [x] 1.3 Add `src/domain/analytics.ts` with the address of the beacon and its settings. Check: a unit test proves that the settings are JSON with the token and `spa` set to `false`.

## 2. Script

- [x] 2.1 Extend the browser fixture as `design.md` says, so that a test can open the domain, or a `workers.dev` address, with the files of the container and a stand-in for the beacon. Check: a test opens the English home page at the domain and reads its `h1`, with no request leaving the machine.
- [x] 2.2 Add the browser tests of every scenario of `analytics` that needs a browser. Check: those that expect the script fail before 2.3.
- [x] 2.3 Add `src/client/analytics.ts` and call it from `Base.astro`. Check: the tests of 2.2 pass; the one of the container fails if the condition on the hostname is removed, and the one of signing in if the condition on `giscus` is removed.
- [x] 2.4 Change the two contract tests on scripts, and add those of "Same script on every page" and "Other formats". Check: they pass, and fail with one more script added to the home page and to an article.
- [x] 2.5 Say in `README.md` where the visits are seen, and that the automatic mode must stay off. Check: the text names the setting as the dashboard does.

## 3. Integration

- [x] 3.1 Compare the build with one of `main`. Check: the Markdown versions, the feeds and `llms.txt` are the same, and the HTML differs only in the script.
- [x] 3.2 Measure one home page and one article with Lighthouse and the real beacon, with the domain mapped to the container and the requests to `cloudflareinsights.com` blocked, so that no visit is counted. Check: performance is at least 95 in the median of three runs, and the figures are in the summary for the author.
- [x] 3.3 Set ADR 0004 to `accepted`, with the date of the approval. Check: its front matter says so.
- [x] 3.4 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass with the current minimums.

## Workflow follow-up

- Review the change against its specs in a clean context, then archive it and remove its roadmap entry.
- **Author:** after approving production, open the home page on the domain, follow two links to its sections, and check that the dashboard counts one view. Check also that the source of the page names `cloudflareinsights.com` only inside the script of the site.
