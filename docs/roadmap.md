# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Next

1. **Cloudflare Web Analytics.** Its automatic mode adds a script to the HTML at the edge, so the published files would no longer be the tested ones, and the HTTP contract would fail. Add the script in the build instead, and leave the automatic mode off.
   - **Author:** create the site in Web Analytics with the automatic mode off, and give its token to the agent.

## Later

- A section on the home pages for personal projects, which the author keeps adding to.
- AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.
- Pagination of the blog, when its index has about 20 articles. The filter by tag only sees the articles of its page, so decide at the same time whether each tag gets a page of its own.
