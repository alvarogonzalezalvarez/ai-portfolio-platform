# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Later

- A section on the home pages for personal projects, which the author keeps adding to.
- More AI and MCP demos, each in its own repository, deployed on its own subdomain and listed in the personal projects of the home pages. The first one, governed cache invalidation, is live. Each demo that calls a model needs an ADR in its repository first, covering provider-independent LLM access and spending limits; the [one of the first demo](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation/blob/main/docs/adr/0002-llm-access-and-spending-limits.md) is the starting point.
- Pagination of the blog, when its index has about 20 articles. The filter by tag only sees the articles of its page, so decide at the same time whether each tag gets a page of its own.
- A page with all the personal projects, at `/projects/` in English and `/es/proyectos/` in Spanish, when there are four or more worth showing. The home pages then show only the first three or four and a link to it.
