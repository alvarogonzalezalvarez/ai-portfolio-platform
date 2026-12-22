# Pull request: preview-deployment

A Caddy container for local use, two Cloudflare Workers on `workers.dev` (preview and production,
the latter after approval), `noindex` on those addresses, one HTTP contract for every host, and
axe, width and Lighthouse checks in CI. The domain and the current site are not touched.

## Checks broken on purpose

Each row is one deliberate break. The unbroken build passed.

| Break | Result |
|---|---|
| Redirect removed from `_redirects` or from the `Caddyfile` | HTTP contract fails and names the URL |
| `X-Robots-Tag` rule changed to `/*` | contract tests fail |
| Low-contrast text | axe fails and names page, rule and element |
| Home page without description | Lighthouse fails and names page, category and score |
| Host still serving the previous build | HTTP contract fails on `/build.txt` |

## To check after pushing

- The preview is published and sends `X-Robots-Tag: noindex`.
- After the merge, production waits for approval, and its address passes the HTTP contract.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
