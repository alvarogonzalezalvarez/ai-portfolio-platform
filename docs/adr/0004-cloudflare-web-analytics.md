---
status: accepted
date: 2026-12-27
decision-makers: Álvaro González Álvarez
---

# Use Cloudflare Web Analytics, loaded by the build and only on the domain

## Context and Problem Statement

The author wants to know which pages are read and where the readers come from. The site is static and has no server. Until now no page has contacted another host on opening, and ADR 0003 asks for a separate decision for each third-party script. How do we count visits with little cost to readers and nothing to maintain?

## Decision Drivers

- Little exposure of readers: no cookies, no profiles, and no new company if possible.
- The published files are the ones that were tested.
- No service to run, and no cost.
- No effect on the speed or the content of the pages.

## Considered Options

* Cloudflare Web Analytics, with its script added by the build
* Cloudflare Web Analytics, in its automatic mode
* Only the traffic figures of the Cloudflare zone
* A self-hosted service, such as Umami or Plausible
* Google Analytics

## Decision Outcome

Chosen option: "Cloudflare Web Analytics, with its script added by the build", because it is free, needs no service of our own, and Cloudflare already serves the site and sees every request to it. According to Cloudflare, it stores nothing in the browser and does not track individual visitors.

Rules for using it:

- The automatic mode stays off, because it changes the HTML at the edge.
- The script is loaded only on the domain of the site, and after the page has loaded.
- It is not loaded when the address holds the session of a reader of the comments, because the script can read the whole address. The version read on 2026-12-28 leaves the query out of what it sends, but it is published without a version.
- This is not a general permission: another third-party script needs its own decision.

### Consequences

* Good, because the author sees pages, referrers, countries and real loading times.
* Good, because the tested files are still the published ones.
* Bad, because every page on the domain now runs a script of a third party with full access to it. It is published without a version, so its integrity cannot be pinned. The company is the one that already serves the pages, which limits the new risk.
* Bad, because opening any page now contacts two more hosts, which receive the IP address of the visitor. Cloudflare says that it discards it at the nearest data centre.
* Bad, because ad blockers block it, so the figures are lower than the real ones.
* Neutral, because no legal assessment has been made. There is no consent banner, and a privacy page tells readers about it.

## Pros and Cons of the Options

### The automatic mode

* Good, because it needs no code, and can leave out visitors from the European Union.
* Bad, because Cloudflare changes the HTML after the tests.

### Only the figures of the zone

* Good, because it needs no script and nothing can block it.
* Bad, because it counts requests, including those of crawlers, and does not show loading times.

### A self-hosted service

* Good, because the data stays with the author.
* Bad, because it needs a server and a database, always on and reachable from outside, too much for this site.

### Google Analytics

* Good, because it has the most detailed reports.
* Bad, because it uses cookies and adds a new company that receives data of the readers.

## More Information

Sources, all accessed on 2026-12-27:

- Cloudflare Web Analytics: [get started](https://developers.cloudflare.com/web-analytics/get-started/), [FAQ](https://developers.cloudflare.com/web-analytics/faq/) and [data collection](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/)
- [What the beacon collects](https://developers.cloudflare.com/speed/observatory/rum-beacon/), and [its activation by default](https://blog.cloudflare.com/the-rum-diaries-enabling-web-analytics-by-default)
- The published [`beacon.min.js`](https://static.cloudflareinsights.com/beacon.min.js), version 2026.10.1
- The other options were compared from general knowledge, without checking their documentation.
