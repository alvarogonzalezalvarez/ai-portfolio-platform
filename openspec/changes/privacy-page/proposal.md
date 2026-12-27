# Proposal

## Why

The articles already load comments from giscus and GitHub, and the approved analytics will send data of every visit to Cloudflare, but no page tells readers so. The privacy page has to be published before the analytics, or together with them.

## What Changes

- **A privacy page in each language**, at `/privacy/` and `/es/privacidad/`. It says who is responsible, what the hosting, the analytics and the comments collect, who receives it, what for and on what legal basis, how long it is kept, and what rights readers have. The full texts, for the author to approve, are in `texts.md`.
- **A link to it in the footer of every page**, home pages included, whose footer has no link today.
- **Links to it on the error page**, one in each language. That page has no footer, but its visits will be counted too.
- **A check that keeps it true**: verification fails if a script of the site names a service that the page does not.
- Like every other page, it is in the sitemap and in `llms.txt`, has a Markdown version, and can be indexed.

Not included: a consent banner, which the author ruled out on 2026-12-27; the analytics, which are the change `web-analytics`; a notice next to the comments; a legal notice (*aviso legal*); and any change to how the comments load.

## Capabilities

### New Capabilities

- `privacy`: what the privacy page says, where it is linked from, and how it stays in step with the services that the site uses.

### Modified Capabilities

- `home-page`: the footer of a home page gains one link, the one to the privacy page.

## Impact

- **Visitors:** two new pages and one more link at the foot of every page.
- **URLs and search:** two new addresses. None changes or goes away. The address without the final slash and the one with `index.html` redirect with a 301, as on the other pages.
- **Code:** `src/domain/routes.ts`, a new view with its two pages, a new content collection, `SiteFooter.astro`, `404.astro`, `src/i18n/ui.ts`, `src/pages/llms.txt.ts`, the rules of both hosts (`public/_redirects`, `public/_headers`, `Caddyfile`) and tests.
- **Existing tests:** the ones that expect no link in the footer of the home pages, and only two links on the error page, change to expect the new ones exactly.
- **Dependencies:** none.

## To approve by the author

The texts state facts and make promises in the author's name. No legal assessment has been made: a lawyer has not read them, and neither the agent nor the checks can replace one.

1. **The texts** in `texts.md`, in both languages, with their titles and descriptions.
2. **Who is responsible:** "Álvaro González Álvarez", with `contact@alvarogonzalezalvarez.com` as the only contact. No postal address or tax number is published.
3. **Legal basis:** legitimate interest, article 6(1)(f) of the GDPR, for the hosting, the analytics and the comments. It is a legal position of the author. It goes with the decision of having no banner.
4. **Promises:** the data is not used for advertising, to make profiles or to find out who a visitor is, and is not sold.
5. **Supervisory authority:** the Spanish one (AEPD), assumed because the site says that the author lives in Spain.
6. **Hosting is included**, although the roadmap names only the analytics and the comments. Cloudflare receives the IP address of every visitor to serve the page, and leaving it out would make the page incomplete.
7. **Addresses:** `/privacy/` and `/es/privacidad/`. Changing them later needs a 301.
8. **The error page links to it too**, which the roadmap does not ask for.

### Questions

- **Emails.** The page does not say what happens to the messages that people send to the contact address, because it depends on facts that only the author knows: which provider keeps them and for how long. Should it have a section on that? If so, the author gives those facts. If there is no answer, it is left out.

## Publishing

The page describes the analytics as already working. If it reaches production before them, it announces for a while something that does not happen yet, which hurts nobody. The best option is to approve both production deployments one after the other, this one first.
