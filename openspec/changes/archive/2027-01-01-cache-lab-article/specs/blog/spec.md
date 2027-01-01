# Spec Delta

## ADDED Requirements

### Requirement: Article on governed cache invalidation
The site SHALL serve an article on how far to trust an AI agent that invalidates caches, at `/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/` in English and at `/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/` in Spanish.

#### Scenario: Place in the list
- **WHEN** a client requests `/blog/` or `/es/blog/`
- **THEN** its list has the article in that language before the one on how the site was built, with a link to its URL

#### Scenario: Search result
- **WHEN** either version of the article is built
- **THEN** its title has 65 characters or fewer, and its description has 160 or fewer

#### Scenario: Links to the code do not change
- **WHEN** the links of the article to files or folders of the repository of the demo on GitHub are collected
- **THEN** there is at least one, and each one names a full commit identifier instead of a branch
