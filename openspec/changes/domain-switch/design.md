# Design

## Context

See `proposal.md` for the reasons and for what the domain answers today. Two constraints shape the approach: only the author changes Cloudflare, and the production Worker already serves the site that the domain will show. So the switch is a manual step between two automatic checks, and not a deployment.

## Goals / Non-Goals

**Goals:** a switch that can be checked within minutes and undone within minutes, and a check that later notices if a setting of the zone alters the site.

**Non-Goals:** managing the zone from code, HSTS, analytics, and a staging domain.

## Decisions

### Connect the domain as a custom domain, from the dashboard
A custom domain makes the Worker the origin, so no origin server is needed behind it. A route would need one DNS record that points to nothing.

Declaring it in `wrangler.jsonc` was the alternative. It would keep the domain in Git, but each deployment could then change it, the token of CI would need permissions on the zone, and "Domain is untouched" would have to go.

The Cloudflare documentation says that routes managed only in the dashboard need a configuration without `routes`, which is the case here. It does not say so expressly for custom domains, so the check on the domain after the first deployment is what proves it.

### Redirect `www` with a rule of the zone
`_redirects` only reads paths, not hosts. A rule needs no code: `http*://www.alvarogonzalezalvarez.com/*` to `https://alvarogonzalezalvarez.com/${2}`, 301, keeping the query. The current DNS record of `www` stays as it is: it only has to exist and go through the proxy. The rule gives the same answer as today, so it can be created and checked before the switch.

### Check the domain with the existing HTTP contract
The contract compares every file byte by byte. So it already notices what a zone can add to a site: a changed `robots.txt`, hidden email addresses or injected scripts. The checks that only make sense on the domain go in `tests/http/domain.test.ts` and are skipped on any other host. There is no new command.

### Merge after the switch
The new step of CI fails while the domain serves the previous site. So the branch is prepared first, the author switches the domain, the contract runs from the branch, and only then is the branch merged. `dist/` does not change in it, so the version in production and the build of the branch are the same.

The footer shows the year of the build. If the year changes between the last publication and the switch, both builds differ and the contract fails: publish `main` again first.

## Risks / Trade-offs

- [The apex has a CNAME record, and a custom domain cannot be created over it] → Note the record, delete it and add the domain at once. Between both, resolvers can remember for about half an hour that the domain does not exist. The documentation does not say what happens with A and AAAA records: try first without deleting them.
- [Cloudflare answers with stored files of the previous site] → Purge the cache of the zone after the switch.
- [A rule of the zone stores HTML at the edge] → Cloudflare does not do it by default, but `/` and `/blog/` answered `cf-cache-status: HIT` with an age of more than four days on 2026-12-26. If the rule also applies to the Worker, each publication would stay hidden behind the previous one. Step 5 removes it.
- [The redirect from `http` may come from a rule that does not apply to a Worker] → Cloudflare documents that some page rules are ignored in front of one. Step 5 turns on the setting of the zone instead.
- [Recent visitors keep the previous pages for up to eight days] → It cannot be undone from the server. It ends by itself, and `max-age=0` avoids it from then on.
- [Protection against bots stops the requests of GitHub Actions or of a crawler] → The contract names the address and the status. The author then reviews the security events of the zone. No check is removed.
- [A request that names itself as a crawler is not the real crawler] → The check finds a rule by name, not one by address. The author also reviews the crawler settings in the dashboard.
- [Ranking falls and there is no baseline] → Accepted by the author. Search Console collects data from 2026-12-22 on.

## Migration Plan

All the steps in Cloudflare are for the author. Names of menus can differ a little.

**Before**

1. Search Console, page indexing: export the indexed and the not indexed pages, if there is data. An agent compares them with `tests/contract/legacy-urls.json`. If the report is still empty, continue without it.
2. DNS, Records: export the zone file and keep it outside the repository. Note the type and content of the apex and `www` records.
3. Rules, Redirect Rules: create the rule for `www`. Check that `https://www.alvarogonzalezalvarez.com/blog/` still leads to the apex, and that the answer no longer has the header `x-github-request-id`: GitHub Pages gives the same 301, so without this a missing rule goes unnoticed.
4. Turn off the setting that writes or adds text to `robots.txt`, and check that no setting blocks AI crawlers.
5. Caching and `http`:
   - Caching, Configuration: set the browser cache to respect the existing headers.
   - Rules, Page Rules and Cache Rules: note and turn off any rule that stores HTML ("Cache Everything", "Eligible for cache") or sets a time for the browser or edge cache.
   - SSL/TLS, Edge Certificates: turn on "Always Use HTTPS". Then turn off any page rule that only redirects `http` to `https`.

**Switch**

6. Workers & Pages, `ai-portfolio-platform` (not the one that ends in `-preview`), Settings, Domains & Routes, Add, Custom Domain: `alvarogonzalezalvarez.com`. If it is refused because of an existing record, delete only the A, AAAA or CNAME records of the apex and repeat at once.
7. Caching, Configuration: purge everything.
8. Tell the agent, which runs the contract on the domain and compares the MX and TXT records with the ones from before.

**After**

9. Send an email to the contact address and check that it arrives.
10. Merge the branch and approve production.
11. Search Console: submit `https://alvarogonzalezalvarez.com/sitemap.xml`, and ask for the indexing of `/` and `/es/`.

**Way back:** remove the custom domain from the Worker, create the apex records again as noted in step 2, with the proxy on, and purge the cache. The rule for `www` and the settings of step 5 can stay. Keep the GitHub Pages repositories and their domain setting. This is quick during the first weeks. Later, the certificate that GitHub holds for the domain may have expired, and an encrypted connection to it could fail.
