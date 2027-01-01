# Proposal

## Why

The first demo of the author, governed cache invalidation, is live and listed on the home pages, but nothing on the site explains what it shows: how to limit what an AI agent can do, and how to measure how often it fails. The author has written that article in both languages.

## What Changes

- **A new article**, `cache-lab`, in English and Spanish, with its cover and a diagram in each language. It becomes the newest one, so the home pages show it as the latest article.
- **Two new tags**, "MCP" and "Evals", which the filter of the blog also offers.
- **A link to the article** from the project "Governed cache invalidation" of the home pages.
- **The capital letter of an article** may have an opening question mark before it, as the Spanish text has. See "Approved by the author".

Not included: changes in the texts of the article, in its pictures or in the design of the site.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: new requirement for this article.
- `home-page`: the scenario "First projects" of "Personal projects" gives the project a link to the article.
- `visual-design`: "Capital letter of an article" says what happens with an opening question mark.

## Impact

- **URLs:** two pages are added, with their Markdown versions, and none is moved or removed. They are permanent once published.
- **Content:** `content/articles/cache-lab/`, `content/tags.json`, `content/personal-projects.json`, the pictures in `public/blog/img/` with two WebP copies of the cover, and `design/cache-lab-cover.svg`.
- **Code:** `src/domain/routes.ts` and `src/pages/llms.txt.ts`.
- **Hosting:** 4 redirects and 2 header rules, repeated in `Caddyfile`, which serves the local container.
- **Tests:** `blog.test.ts`, `home.test.ts` and `redirect-cases.ts` in `tests/contract/`, and `tests/browser/capital.spec.ts`.
- **Header drawing on phones:** `swell-code-phone.webp` goes from 17 to 13 kB, with no visible change. With a third cover in the list, the blog page took 1201 ms to show its largest element, over the limit of 1200 of `page-quality`, because that drawing needed one more round trip.
- **Dependencies and decision records:** none.

## Decided by the author

| | English | Spanish |
|---|---|---|
| Address | `/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/` | `/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/` |
| Title | How Far Do You Trust an AI Agent? MCP, Policies and Evals | ¿Cuánto te fías de un agente de IA? MCP, políticas y evals |
| Tags, in this order | AI Agents, MCP, Evals, Web Architecture | Agentes de IA, MCP, Evals, Arquitectura Web |

The author has reviewed both texts. They are published as they are, and with them the facts that they state about the author. A mistake found later is reported, not fixed.

## Approved by the author

The author approved the proposal, with everything below, on 2027-01-01, and corrected both texts after the review of their figures.

### 1. Capital letter after an opening question mark

The Spanish text starts with "¿Cuánta". Browsers draw the sign together with the capital letter, and its tail goes down to a fourth line, so four lines start at the right of it. It looks right, but the specification allows only three, and its browser test fails. `pnpm verify` does not run that test; CI does.

**Approved:** the specification accepts four lines only when the text starts with "¿", and the test checks exactly that. Every other article keeps three. The alternatives were another first sentence in Spanish, or new styles for the sign.

### 2. Assumptions

1. The new tags go right after "Spec-Driven Development" in `content/tags.json`, which is the order of the filter: first MCP, then Evals.
2. "Its repository", in the requirement about links to files, is the one of the demo, `governed-cache-invalidation`. The links to its main page name no commit.
3. The specification places the article before the one on how the site was built, and not first, so that it stays true when a newer one is published.
4. The files have 1 January 2027 as publication date. The author gives the final one before the pull request.
