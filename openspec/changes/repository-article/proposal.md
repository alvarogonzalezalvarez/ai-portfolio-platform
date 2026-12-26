# Proposal

## Why

The blog says that it covers AI-assisted software engineering, but its only article is from 2016. This repository is the best example the author has of that way of working, and nothing on the site explains it.

LinkedIn, where the article will be shared, also reports "No author found" for the articles, because they only name their author in the structured data.

## What Changes

- **A new article**, in English and Spanish, on how this site was built with AI agents: the workflow, the approval gates, the automatic checks, what they caught and what they missed. It has diagrams, tables and real code of the repository. Its content is planned section by section in `outline.md`, which is part of what the author approves.
- **Two new tags**, "AI Agents" and "Spec-Driven Development", which the filter of the blog also offers.
- **`<meta name="author">`** in every article, the 2016 one included.
- **A rule for all articles:** both languages have the same structure. Until now only the 2016 article had it.

Not included: comments, analytics, a series of articles, changes in the design of the blog, and changes in the text of the 2016 article.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog`: the new article, the equivalence of both languages for every article, and a feed whose rule about the previous identifiers covers only the article that had one.
- `seo-metadata`: every article names its author in its metadata.

## Impact

- **URLs:** two pages are added, with their Markdown versions, and none is moved or removed. They are permanent once published.
- **Content:** `content/articles/repository/`, `content/tags.json`, and the images of the article in `public/blog/img/`.
- **Code:** `src/domain/routes.ts`, `src/pages/llms.txt.ts` and `src/layouts/Base.astro`.
- **Hosting:** 4 more redirects and 2 more header rules (from 13 to 15), repeated in `Caddyfile`.
- **Tests:** several contract tests assume that the blog has one article. They are extended to several without losing any check.
- **Dependencies and decision records:** none.

## Approved by the author

The author approved everything below on 2026-12-27, without changes. The author has not said whether the repository is already public, so assumption 1 is confirmed before the merge.

### 1. Addresses, titles and tags

| | English | Spanish |
|---|---|---|
| Address | `/blog/building-a-website-with-ai-agents-and-spec-driven-development/` | `/es/blog/crear-una-web-con-agentes-de-ia-y-spec-driven-development/` |
| Title | Building a Website with AI Agents and Spec-Driven Development | Crear una web con agentes de IA y Spec-Driven Development |
| Description | How I built this site with coding agents: specs approved before the code, checks that run on their own, and a reviewer that starts from zero. | Cómo construí esta web con agentes de IA: specs aprobadas antes del código, comprobaciones automáticas y un revisor que empieza de cero. |
| Tags, in this order | AI Agents, Spec-Driven Development, Web Technologies, Cloudflare | Agentes de IA, Spec-Driven Development, Tecnologías Web, Cloudflare |

### 2. Facts about the author

They come from the site and from this repository. The article states no other.

1. The author approves every proposal, merge and production deployment, and makes the DNS and Cloudflare changes by hand (ADR-0002).
2. The agents wrote the code, the tests and the documents. All 141 commits up to `9b835c9` name Claude as co-author.
3. The first commit is from 21 December 2026, and the domain switched to the new site on 26 December.
4. The site is a personal project, made on the author's own account, as the home page says. The article does not mention clients or the employer.

### 3. Opinions that the article signs as the author

The article is written in the first person, so the author approved them:

1. The specification is worth its cost because it is where the author decides. Reading a proposal takes less than reading its code.
2. A rule that a script can check should not be left to the instructions of the agent.
3. A reviewer that has not seen the implementation finds what the author of the code does not.
4. The method has a price: more documents than code in some changes, and it is too much for a throwaway prototype.

### 4. Assumptions

1. The GitHub repository is public, or will be before the article is published. The article links to its files. If it stays private, those links are left out.
2. The article names the tools: Claude Code, the Opus and Sonnet models, and OpenSpec. It says that the method does not depend on them.
3. It does not mention the previous lab repository.
4. It gives no hours, tokens or money, because the repository does not record them. If the author has those figures and wants to publish them, they are the most useful addition.
5. The cover is a drawing without text, the same in both languages, in the colours of the site.
6. The author reads both texts on the preview of the pull request. Merging it approves them.
7. The publication date is the day of the merge.
