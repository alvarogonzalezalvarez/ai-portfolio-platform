# Pull request: site-foundation

Home page in English and Spanish, bilingual 404, redirects, legacy URL inventory, and canonical,
`hreflang`, Open Graph, JSON-LD, `sitemap.xml` and `robots.txt`. Nothing is deployed.

## Each check broken once (task 6.1)

Each row is one deliberate break in a temporary clone. The unbroken clone passed.

| Break | Result |
|---|---|
| Page that exists in one language only | tests fail and name it |
| Missing page text field, page file, or person field | build fails |
| Missing interface translation | type check fails |
| Wrong `lang`, changed title | tests fail |
| No canonical, no `x-default`, alternates not reciprocal, wrong `og:url` | tests fail |
| No language switch, internal link without slash, broken link, client script | tests fail |
| `noindex` on a home page, 404 without `noindex` | tests fail |
| 404 with one link or the Spanish marking missing | tests fail |
| JSON-LD dangling reference, identity that differs by language | tests fail |
| URL missing from the sitemap, `Disallow` in `robots.txt` | tests fail |
| `/en/*` or `index.html` rule removed, rule with a condition | tests fail |
| Unaccounted legacy URL, outdated pending mark | tests fail |
| `content="none"` or a `googlebot` noindex, hidden language switch, `/es` rule removed | tests fail |

🤖 Generated with [Claude Code](https://claude.com/claude-code)
