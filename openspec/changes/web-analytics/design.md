# Design

## Context

One build is served by the local container, the preview and production ("Same files everywhere" in `deployment`), so the HTML cannot differ between them. All pages use `src/layouts/Base.astro`. Only the articles have a script, `src/client/comments.ts`. No host sends a `Content-Security-Policy`. `proposal.md` has the scope, and ADR 0004 explains why this service.

Read on 2026-12-27 in the documentation of Cloudflare and in the published `beacon.min.js` (version 2026.10.1, 32 KB, about 10 KB compressed):

- It is installed by hand as a `type="module"` script with its settings, in JSON, in `data-cf-beacon`. If `document.currentScript` is empty, it looks for the element with that attribute, so it can be added by another script.
- Without a version set by Cloudflare's automatic mode, it reports to `https://cloudflareinsights.com/cdn-cgi/rum`.
- It reads `document.location.href`, and removes the query and the fragment from the addresses that it reports (read on 2026-12-28; the first reading was wrong). Its version cannot be fixed, so this may change.
- Unless the setting `spa` is `false`, it listens to the Navigation API and reports each change of address inside the page as a new view, links to `#sections` included. The documentation describes this behaviour for single-page applications but not the setting, which was read in the code.
- Cloudflare does not support pinning its integrity, because the address has no version.
- The endpoint accepted a preflight request from `http://127.0.0.1` too, so the token alone is no proof that local visits are left out.

## Goals / Non-Goals

**Goals:** the same files on every host, no effect on what the reader sees or waits for, and everything specific to the service in one script and one file of settings.

**Non-Goals:** serving the script or receiving its reports from our own domain, which needs a Worker with code; and a content security policy.

## Decisions

### A script of our own decides whether to load the beacon
`src/client/analytics.ts`, called from a `<script>` in `Base.astro`, adds the beacon only when `location.hostname` is the one of `SITE_ORIGIN`. Astro processes it, so it is typed and linted, and is small enough to go inside the HTML, without another request.

Rejected:

- **The snippet of Cloudflare in the HTML.** It would run on the preview, in the container and in the tests, count those visits, and make Lighthouse in CI depend on another service.
- **Adding it only in the production build.** Production would no longer have the tested files.
- **The automatic mode.** The same problem, and the edge would change the HTML.

### After the `load` event
The script waits for `load`. The beacon reads the timings that the browser has already recorded, so waiting does not lose them. A visitor who leaves before `load` is not counted, which is acceptable.

### Not with the `giscus` parameter
giscus returns the session of a reader in the address and removes it once its own script has run. The beacon could run before. The script does not load the beacon at all on that visit, instead of waiting for the address to change: the same reader was already counted when they opened the article, and there is no moment to wait for if giscus fails.

### Settings
`src/domain/analytics.ts` holds the address of the beacon and its settings, `{"token": "<token>", "spa": false}`. The token is in the code and not in a secret, because every visitor receives it. The browser tests check the setting `spa` on the element; that Cloudflare obeys it was read in its code, and the author confirms it in the dashboard.

### Tests open the domain without leaving the machine
The browser tests answer `https://alvarogonzalezalvarez.com/**` with the files of the local container, through `context.route`, and the beacon with a small stand-in. Any other foreign host stays blocked, as in `tests/browser/giscus.ts`, whose fixture is extended. So the condition on the hostname is tested as it is, without a switch for tests in the published code, and no test counts as a visit. The preview scenario uses the same method with a `workers.dev` address.

The two contract tests on scripts become one rule: the pages have exactly the script of the analytics, and the articles also the one of the comments.

## Risks / Trade-offs

- [The published script changes or is attacked, and it runs on every page] → Accepted in ADR 0004. Cloudflare already serves every byte of the site, so trusting it is not new. Removing one script from the layout removes the risk.
- [The automatic mode is switched on some day, or was on by default] → Each visit could be counted twice, or the HTML changed. The step of the author sets the manual mode, and the author checks the page source after publishing.
- [CI does not measure the cost of the real beacon, because Lighthouse runs on the container] → One measurement by hand with the real script, in the tasks. It loads after the content, and adds about 10 KB.
- [Ad blockers block it] → The figures are lower than the real ones. Accepted.
- [A new version of the beacon ignores `spa`] → Views would grow on the pages with links to sections. Nothing breaks.

## Migration Plan

The steps of the author in `proposal.md` come first: without the token there is nothing to publish. The privacy page has to be published before, or in the same production deployment. Then one pull request. Nothing is counted until production is approved. To go back, revert it. The author can also disable the site in the dashboard.
