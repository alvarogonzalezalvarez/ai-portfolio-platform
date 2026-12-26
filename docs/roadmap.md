# Roadmap

Pending work only, in order. Remove an entry when its change is archived; Git and `openspec/changes/archive/` keep the history. The state of a change in progress lives in its `tasks.md`, not here.

Steps marked **Author** are done by hand by the author, never by an agent.

## Next

1. **Blog redesign:** a header like the one of the home page, a list ready for many articles, a filter by tag, lighter images, and tables, code and diagrams in the articles. Proposed in `openspec/changes/blog-redesign/`.
   - **Author:** approve the pending tags and texts of the proposal, and later the screenshots.
2. **Article on how this repository was built:** a long technical article in both languages, with diagrams, tables and code. It uses the elements that the redesign prepares.
3. **Blog comments:** let readers comment on articles with giscus, which stores the comments in GitHub Discussions. Needs an ADR, because it is the first third-party script. The article stays complete without JavaScript, the script loads only near the comments, and both languages of an article share one thread.
   - **Author:** enable Discussions in the repository that will hold the comments, and install the giscus app on it.
4. **Cloudflare Web Analytics.** Its automatic mode adds a script to the HTML at the edge, so the published files would no longer be the tested ones, and the HTTP contract would fail. Add the script in the build instead, and leave the automatic mode off.
   - **Author:** create the site in Web Analytics with the automatic mode off, and give its token to the agent.

## Later

- A section on the home pages for personal projects, which the author keeps adding to.
- AI and MCP demos, each deployed on its own subdomain and linked from the portfolio. They need an ADR first, covering provider-independent LLM access and spending limits.
- Pagination of the blog, when its index has about 20 articles. The filter by tag only sees the articles of its page, so decide at the same time whether each tag gets a page of its own.
