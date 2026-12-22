# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Phase 0: foundation

The production domain is not touched in this phase.

1. **Container and preview deployment** (needs a proposal): Caddy container for local use, and a Worker on `workers.dev` that sends `X-Robots-Tag: noindex` from its first deployment. The same contract tests run against both, over HTTP. Playwright with axe and Lighthouse run in CI. Production deployment waits for approval in a GitHub Environment.
   - **Author:** create a Cloudflare API token with minimum permissions, store it as a GitHub secret, and create the protected environment.

## Phase 1: replace the current site

The order matters: content first, domain second, new texts last, so that the effect of each step on ranking can be measured.

1. **Search baseline.** **Author:** export queries and pages from Search Console (16 months).
2. **Content migration:** the rest of the current home page, the 2016 article, `/blog/`, `feed.xml` and the images, with the current titles and main texts. Blog category pages get a 301. No URL is left pending in the legacy inventory. Keep `og:image`, the Twitter card tags and the favicon link of the current site. Redirect `/blog/index.html` to `/blog/` with a 301.
3. **AI-friendly output:** a Markdown version of each page and `llms.txt`.
4. **Domain switch.** Requires steps 1 and 2, and no `noindex` in production.
   - **Author:** in Cloudflare, add a 301 from `www` to the apex that keeps the path (GitHub Pages sends it today), and check that the Search, Agent and Training policies are set to allow.
   - **Author:** switch the domain to the Worker. Leave the MX and TXT records as they are, and keep the GitHub Pages repositories as the way back.
   - **Author:** submit the sitemap in Search Console. Enable Cloudflare Web Analytics.
5. **CV and text update:** new title, description, introduction and work history, with facts supplied by the author.

## Later

- AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.
