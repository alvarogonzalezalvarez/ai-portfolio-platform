# Tasks

Tasks marked **Author** are done by hand in Cloudflare or Search Console, with the steps of the migration plan in `design.md`. No agent does them.

## 1. Checks and pipeline

- [x] 1.1 Write `tests/http/domain.test.ts` for the scenarios of "One address for each page", "Publications are seen at once" and "Crawlers are not blocked", skipped on any host but the domain. Check: `pnpm test:container` and `pnpm test:worker` pass and report them as skipped, and against the domain, still with the previous site, the `Cache-Control` check fails.
- [x] 1.2 Run the contract on `https://alvarogonzalezalvarez.com` after the production deployment in `ci.yml`, as its own step. Check: a contract test reads the workflow and finds the step after the one for the production address.
- [x] 1.3 Record the MX and TXT records of the zone before the switch. Check: the list is in the message to the author, not in the repository.
- [x] 1.4 Run `pnpm verify`. Check: it passes, and the build has the same `build.txt` as the production address.

## 2. Switch

- [x] 2.1 **Author:** steps 1 to 5 of the migration plan. Check: `https://www.alvarogonzalezalvarez.com/blog/` answers with a 301 to the apex, and the agent has compared the exported pages with the inventory, or the author has said that there are none.
- [x] 2.2 **Author:** steps 6 and 7. Check: the author sees the new site on the domain.
- [x] 2.3 Run `BASE_URL=https://alvarogonzalezalvarez.com pnpm test:http`. Check: everything passes, with no domain check skipped. If it fails and the cause is not a setting that the author can correct at once, recommend the way back.
- [ ] 2.4 Compare the MX and TXT records with those of 1.3. Check: they are equal, and the author confirms that a test email arrives.

## 3. Documentation

- [x] 3.1 Update the status and the publishing section of the README. Check: `pnpm check`, and no sentence says that the domain is served from another repository.
- [x] 3.2 Remove "Search baseline" from the roadmap and add Cloudflare Web Analytics as its own entry, with the reason why its automatic mode does not fit. Check: no entry depends on a removed one.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove "Domain switch" from the roadmap.
- **Author:** merge, approve production, and check that the step for the domain passes. This proves that a deployment keeps the custom domain.
- **Author:** submit the sitemap in Search Console (step 11).
