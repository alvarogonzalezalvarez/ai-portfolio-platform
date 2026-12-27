# Proposal

## Why

The author does not know how many people visit the site, which pages they read or where they come from, so there is nothing to say whether the CV and the articles reach anyone. Cloudflare Web Analytics answers that for free and, according to Cloudflare, without cookies or tracking individual visitors.

## What Changes

- **Visits are counted on the published domain**, on every page in both languages and on the error page. The author sees them in the Cloudflare dashboard: page views, visits, referrers, countries, browsers and loading times.
- **The script comes from the build**, not from Cloudflare's automatic mode, which changes the HTML at the edge. The published files are still the tested ones.
- **Only on `alvarogonzalezalvarez.com`.** The same files on the preview, in the local container or on `localhost` contact nobody, so tests and reviews do not count as visits.
- **After the page has loaded**, so that it does not delay any content.
- **One visit for each page opened.** By default the script of Cloudflare also counts each jump to a section, such as "About" on the home page. That is turned off.
- **Not when a reader returns from signing in to the comments.** The address then holds the session of the reader for giscus, which the script of Cloudflare can read. The version of 2026-12-28 leaves the query out of what it sends, but no version can be fixed.
- **First script on the pages that are not articles**: a small one of our own, which loads the one of Cloudflare. Every page is still complete without JavaScript.
- **ADR 0004**, on using this service and running its script. ADR 0003 asks for a separate decision for each third-party script. It is accepted with this change.

Not included: custom events, clicks or downloads; a consent banner; a privacy page, which is an earlier change of the roadmap; a content security policy; counting crawlers or the readers of the Markdown versions and the feeds, which run no script.

## Capabilities

### New Capabilities

- `analytics`: which visits are counted, where and when, what is never sent, and what happens when the service does not answer.

### Modified Capabilities

- `comments`: pages other than articles may have the script of the analytics, and the rule about requests to other hosts before the comments no longer covers it.
- `visual-design`: the scenario "No third party" of "Own fonts" leaves out the requests of the analytics.

## Impact

- **Visitors:** nothing changes on the screen. On the domain, the browser of each visitor makes requests to `static.cloudflareinsights.com` and `cloudflareinsights.com`. They receive the IP address, the address of the page, the page the visitor came from and loading times. Cloudflare already serves the site, so it is not a new company. It says that the script stores nothing in the browser, and that the IP address is discarded at the nearest data centre.
- **Security:** the script runs with full access to every page and is published without a fixed version, so its integrity cannot be pinned. ADR 0004 has the details.
- **URLs and search:** no address, metadata or text changes.
- **Code:** `src/layouts/Base.astro`, a new script in `src/client/`, its settings in `src/domain/`, tests and `README.md`.
- **Existing test:** "ships no client-side JavaScript" and "ships only the script of the comments" in `tests/contract/html.test.ts` have to allow this one script. They stay as strict for any other.
- **Dependencies:** none in `package.json`.

## Approved by the author

The author approved the proposal on 2026-12-27.

1. **ADR 0004**, and therefore a third-party script on every page of the domain.
2. **Visitors from the European Union are counted too.** They are the ones of most interest. Until then the automatic mode was on and left them out.
3. **No consent banner.** The script stores and reads nothing on the device, according to Cloudflare. No legal assessment has been made. A privacy page, which tells readers about the analytics and the comments, is a change of its own, and has to be published before this one or together with it.
4. **The error page is counted**, which shows the broken addresses that people reach.
5. **Hostname:** the site in Web Analytics is `alvarogonzalezalvarez.com`, and the author confirmed on 2026-12-27 that it is set to "Enable with JS Snippet installation".

## Before the implementation (Author)

1. In the Cloudflare dashboard, open Web Analytics and add `alvarogonzalezalvarez.com`, or open it if it is already there: Cloudflare says that it enables the automatic mode by default on free domains.
2. In "Manage site", choose **Enable with JS Snippet installation**, not "Enable" or "Enable, excluding visitor data in the EU", which are automatic modes.
3. Give the agent the token of the snippet. It is not a secret: every visitor receives it in the page. Given on 2026-12-27: `f6166ada5fb94d1481fc3812a7d763af`.
