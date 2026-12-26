# Proposal

## Why

The new site is finished and published, but only on `workers.dev`. Visitors of `alvarogonzalezalvarez.com` still get the previous site, which is years out of date. The author wants to replace it now.

The roadmap asked for 16 months of Search Console data first. That data does not exist: on 2026-12-25 Search Console shows nothing before 2026-12-22. The author chose not to wait for a shorter baseline.

## What Changes

- `alvarogonzalezalvarez.com` serves the production Worker instead of GitHub Pages. The author connects it by hand in Cloudflare.
- `www` leads to the same path on the apex with a 301 made by a Cloudflare rule. GitHub Pages does it today.
- Two settings of the zone that would alter the new site are corrected: the `robots.txt` text that Cloudflare seems to add, and the eight days that browsers keep each page.
- The HTTP contract also runs on the domain, once before merging and then after each production deployment. It gains checks for `www`, `http`, caching and AI crawlers.
- README and roadmap describe the new situation.

Not included:

- Any change to content, URLs or design. The texts of the CV are updated before the switch, in the change `cv-update`.
- Cloudflare Web Analytics. Its automatic mode adds a script to the HTML, so the published files would no longer be the tested ones. It becomes its own roadmap entry.
- MX and TXT records, and the GitHub Pages repositories, which stay as the way back.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deployment`: the domain serves production, `www` and `http` lead to it, publications are seen at once, crawlers are not blocked, and the check after each publication includes the domain. "Domain is untouched" stays as it is: deployments still change no route and no DNS record.
- `url-contract`: the domain is one of the hosts that must give the same answers.

## Impact

- **Cloudflare, by the author:** one custom domain, one redirect rule, two settings and one cache purge. The steps and the way back are in `design.md`.
- **Repository:** `tests/http/`, the `production` job in `.github/workflows/ci.yml`, `README.md` and `docs/roadmap.md`. `dist/` does not change.
- **Visitors:** the domain may fail for some minutes, or up to about half an hour for some of them, if the current DNS record has to be deleted first. Recent visitors may see stored pages of the previous site for up to eight days.

## For the author to approve

### Decisions

1. Switch without a search baseline. If traffic falls later, there will be little to compare it with. The risk for ranking itself does not change: the 39 URLs of the inventory are served or redirected.
2. Connect the domain in the Cloudflare dashboard and not in `wrangler.jsonc`, so that no deployment can touch the domain, and the token of CI needs no permission on the zone.
3. Keep the production copy on `workers.dev`, with `noindex`. CI checks it before the domain.
4. Update the texts before the switch, in the change `cv-update`. Without a search baseline there is no effect to measure separately, and visitors get the new design and the current CV at once.

### Assumptions

1. The author can edit the zone `alvarogonzalezalvarez.com` in the same Cloudflare account that holds the Worker. A custom domain requires it.
2. Email works through Cloudflare Email Routing, as the public MX records show. The switch does not touch it.
3. Search Console is verified with the TXT records of the zone, so the verification survives.
4. No other service uses the apex or `www`.

### Observed on 2026-12-25

| Fact | Value |
|---|---|
| Apex and `www` | Behind the Cloudflare proxy, with GitHub Pages as origin |
| `https://www` | 301 to the apex with the same path |
| `http://` on the apex | 301 to `https`, answered by Cloudflare |
| `http://www` | 301 to `http://` on the apex, and from there to `https` |
| `robots.txt` | Only comments, with the text of the content signals policy of Cloudflare |
| `Cache-Control` of the home page | `max-age=691200`, eight days |
| Requests that name GPTBot, ClaudeBot, PerplexityBot, CCBot or Googlebot | 200 |

There are no facts about the author's career or life in this change.
