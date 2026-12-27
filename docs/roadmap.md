# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Next

1. **Privacy page.** In English and Spanish, linked from the footer of every page. It says what the analytics and the comments (giscus) collect, who receives it and what for. It has to be published before the analytics, or together with them. There is no consent banner: the author decided it on 2026-12-27.
   - Its contact is `contact@alvarogonzalezalvarez.com`, the one of the contact section.
   - **Author:** approve its texts.
2. **Cloudflare Web Analytics.** Approved in `openspec/changes/web-analytics/`, and waits for the privacy page. Its automatic mode adds a script to the HTML at the edge, so the published files would no longer be the tested ones, and the HTTP contract would fail. Add the script in the build instead, and leave the automatic mode off.

## Later

- A section on the home pages for personal projects, which the author keeps adding to.
- AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.
- Pagination of the blog, when its index has about 20 articles. The filter by tag only sees the articles of its page, so decide at the same time whether each tag gets a page of its own.
