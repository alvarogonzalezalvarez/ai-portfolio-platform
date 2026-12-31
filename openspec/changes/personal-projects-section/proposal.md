# Proposal

## Why

The site shows the work that the author did for clients, but not their own projects, although the first demo is already live on its own subdomain. The author wants a place to keep adding them, and nobody should confuse it with the work for clients, which is what the menu in Spanish calls "Proyectos" today.

## What Changes

- **New section, "Personal Projects" / "Proyectos personales":** right after the about section and before the latest article. Each project has a name, one or two sentences, a few technologies and a link to its repository, and links to a demo and to an article only if they exist. It has no images.
- **One content file:** both languages of every project are in it, and the page follows its order. Adding a project needs no change of code.
- **Two projects to start:** governed cache invalidation, and this website.
- **Section of work for clients:** "Works" / "Trabajos" in the menu, with a new heading. Its content, its place before the contact section and its identifier `#portfolio` stay the same.
- **Menu:** a link to the new section, "Projects" / "Proyectos", between "About" and "Resume", and a smaller gap between the links on narrow windows, so that they fit.
- **Markdown versions:** those of the home pages get the section too, because they have all the content of their page.
- **Roadmap:** this proposal already adds an entry for a page with all the projects. The entry about AI and MCP demos waits for the approval of the text below.

Not included: the page with all the projects, images, structured data for each project, and changes to `llms.txt`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: new requirement "Personal projects"; "Home page sections" has six sections and its own names for the menu; "Projects" becomes "Works", with its new heading.
- `visual-design`: "Coloured areas" and "Layout adapts to the width" include the new section, and a new requirement, "Compact menu", limits the lines of the menu.

## Impact

- **Visitors:** the latest article and the resume start lower. In Spanish, "Proyectos" now leads to the personal projects, and "Trabajos" to the work for clients.
- **URLs and search:** no address, title, description or structured data changes. Every old `#` link still works.
- **Phones:** the menu keeps two lines at 412 pixels in both languages. At 320 pixels the one in English goes from two lines to three, and the one in Spanish stays at three.
- **Code:** `Home.astro`, the styles of the menu, the content schema and loader, the interface texts, the two files of `content/pages/home/`, a new content file, the tests of the home pages and `README.md`.
- **Dependencies and decision records:** none.

## For the author to approve

### 1. Texts of the sections and the menu

The first four rows are the author's own words. The last one is new.

| Text | English | Spanish |
|---|---|---|
| Heading of the new section | Personal Projects | Proyectos personales |
| Its link in the menu | Projects | Proyectos |
| Link to the work for clients | Works | Trabajos |
| Heading of the work for clients | Check out some of the websites I've worked on | Echa un vistazo a algunas de las webs en las que he trabajado |
| Links of a project | Repository, Demo, Article | Repositorio, Demo, Artículo |

"Proyectos personales" is written as requested, although other headings in Spanish have capital letters in each word ("Sobre Mí", "Último Artículo").

### 2. Project: governed cache invalidation

| | English | Spanish |
|---|---|---|
| Name | Governed cache invalidation | Invalidación de caché gobernada *(new, to approve)* |
| Text *(the author's)* | An AI agent proposes what to purge from the caches of a simulated shop, a policy limits its reach and a person approves it. With a live model, evals and spending limits. | Un agente de IA propone qué purgar en las cachés de una tienda simulada, una política limita el alcance y una persona lo aprueba. Con un modelo real, evaluaciones y límites de gasto. |

- **Links:** repository `https://github.com/alvarogonzalezalvarez/governed-cache-invalidation` and demo `https://cache-lab.alvarogonzalezalvarez.com/`. No article.
- **Check of the text against its repository:** it is right today. Two details for the author: the demo starts with a planner that uses no model, and the live one runs only if the visitor chooses it; and if the author turns the live model off for good, "With a live model" stops being true.
- The page of the demo is only in English, also for a visitor who comes from the page in Spanish. The section does not say so.

### 3. Project: this website

| | English | Spanish |
|---|---|---|
| Name *(new)* | This website | Esta web |
| Text *(new)* | My portfolio, online CV and lab. AI agents write the code, scripts check it, and I approve the specifications and every release to production. | Mi portfolio, CV online y laboratorio de pruebas. Los agentes de IA escriben el código, unos scripts lo comprueban y yo apruebo las especificaciones y cada paso a producción. |

- **Links:** repository `https://github.com/alvarogonzalezalvarez/ai-portfolio-platform`, and the article with the id `repository`. No demo.
- **Facts it states about the author, and their source:** the site is their portfolio, online CV and lab; agents write its code; the author approves the specifications and the deployment to production. All of them are in the article, and the README says the same of the lab and of production.

### 4. Technologies

Recommendation, the same in both languages:

| Project | Technologies | Where the repository shows them |
|---|---|---|
| Governed cache invalidation | TypeScript, MCP, Claude API, Cloudflare Workers | `package.json` (TypeScript and the MCP client and server), `src/worker/providers/anthropic.ts`, `wrangler.jsonc` |
| This website | Astro, TypeScript, OpenSpec, Cloudflare Workers | `package.json`, `openspec/`, `wrangler.jsonc` |

**Reason:** four for each project, and only what explains what it is or how it is made. Tools that any project has, such as Vite, Vitest, Playwright or Oxlint, say little to a visitor. "Claude API" and not the name of the model, because the model can change without anybody editing this site.

### 5. `llms.txt` does not list the projects

**Recommendation: leave it as it is.** Its specification says that it links to the Markdown version of every page, each once, and to nothing else. The projects are in the Markdown versions of the home pages, which it already lists, so an AI client finds them there, with their links. Listing repositories and demos would mix pages of this site with other websites and repeat texts. The future page of projects will enter the index by itself, because it is a page.

### 6. Entry of the roadmap about AI and MCP demos

It is out of date: the first demo is deployed, and the decision record that the entry asks for exists in the repository of that demo (`docs/adr/0002-llm-access-and-spending-limits.md`). It covers a provider-independent proxy, a daily cap, ceilings for each request, a kill switch and a fallback. Today's entry:

> AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.

Proposed entry, **not applied until the author approves it**:

> More AI and MCP demos, each in its own repository, deployed on its own subdomain and listed in the personal projects of the home pages. The first one, governed cache invalidation, is live. Each demo that calls a model needs an ADR in its repository first, covering provider-independent LLM access and spending limits; the [one of the first demo](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation/blob/main/docs/adr/0002-llm-access-and-spending-limits.md) is the starting point.

Nothing that is still pending is lost: the subdomain, the link and the decision record remain as conditions for each new demo.

### 7. Assumptions

- The identifier of the section is `#personal-projects` in both languages, like the other sections, whose identifiers are in English.
- The new section has the plain background of the page and one column. The work for clients keeps its tinted background and its two columns of pictures, which helps to tell them apart.
- A screen reader hears the name of the project in each link ("Repository: This website"), because several links have the same visible text.
