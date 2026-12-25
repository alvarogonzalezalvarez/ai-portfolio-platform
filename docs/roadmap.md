# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Phase 1: replace the current site

The order matters: content, design and texts first, domain last. The new texts reach the public with the domain, so their effect on ranking cannot be measured apart from it.

1. **Search baseline.** **Author:** export queries and pages from Search Console (16 months).
2. **Richer structured data** about the author: `image`, `knowsAbout` (from the skills), `alumniOf` (Universidad de Cádiz), `worksFor` (knowmad mood only: Inditex is its client, not the employer), `publisher` in `WebSite` and the ISO code in `addressCountry`. The domain switch does not wait for it.
3. **Blog comments:** let readers comment on articles with giscus, which stores the comments in GitHub Discussions. Needs an ADR, because it is the first third-party script. The article stays complete without JavaScript, the script loads only near the comments, and both languages of an article share one thread. The domain switch does not wait for it.
   - **Author:** enable Discussions in the repository that will hold the comments, and install the giscus app on it.
4. **Domain switch.** Requires step 1, and no `noindex` in production. Before it, review the Search Console data with the [list in the content migration proposal](../openspec/changes/archive/2026-12-23-content-migration/proposal.md#search-console-data-not-available-yet).
   - **Author:** in Cloudflare, add a 301 from `www` to the apex that keeps the path (GitHub Pages sends it today), and check that the Search, Agent and Training policies are set to allow.
   - **Author:** switch the domain to the Worker. Leave the MX and TXT records as they are, and keep the GitHub Pages repositories as the way back.
   - **Author:** submit the sitemap in Search Console. Enable Cloudflare Web Analytics.

## Later

- A section on the home pages for personal projects, which the author keeps adding to.
- AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.
