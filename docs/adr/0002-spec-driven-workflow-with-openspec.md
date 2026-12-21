---
status: accepted
date: 2026-12-21
decision-makers: Álvaro González Álvarez
---

# Use OpenSpec for spec-driven development, with human approval gates

## Context and Problem Statement

Coding agents write most of this repository, and requirements that live only in a chat are lost between sessions. How do we keep the current behaviour contract separate from proposed changes, check both automatically, and keep a person in control of every decision that matters?

## Considered Options

* OpenSpec
* GitHub Spec Kit
* A format of our own

## Decision Outcome

Chosen option: "OpenSpec", because it separates the current contract (`openspec/specs/`) from proposals (`openspec/changes/`), validates the format from the command line, and merges approved deltas into the contract when a change is archived. Everything is Markdown, so leaving it is cheap.

OpenSpec 2.4.2 was released on 2026-12-21 (2.0: 2026-11-11). Telemetry is disabled.

### Workflow

1. **Propose:** write the proposal, spec deltas and tasks. Commit as `docs(spec):`.
2. **Approve:** the author approves the proposal. No implementation is written before this.
3. **Implement:** a new session reads only the change folder and commits `feat:` and `test:` work.
4. **Verify:** `pnpm verify` passes, then a clean context reviews the change against its spec.
5. **Archive:** merge the deltas into `openspec/specs/`. Commit as `docs(spec):`.

No spec is needed for fixes that restore documented behaviour, refactors that keep it, tooling, or text edits.

### Human approval gates

| Gate | The author approves |
|---|---|
| G1 | The proposal, before any implementation |
| G2 | The merge to `main` |
| G3 | The production deployment, through a protected GitHub Environment |
| G4 | DNS and Cloudflare dashboard changes, always made by hand |
| G5 | Facts about the author in the CV and other content |

### Roles

Roles are separated by context and permissions, not by custom agent definitions. Multi-agent systems used about 15 times more tokens than chat in Anthropic's data, which also notes that most coding tasks offer little parallel work.

- **Spec author:** the main session, in planning mode.
- **Implementer:** a new session, once the proposal is approved.
- **Reviewer:** a clean context, once per change, after the automated checks pass.
- **Accessibility, SEO, link and performance audits:** scripts, not agents.

### Consequences

* Good, because contract and implementation changes are always in separate commits.
* Good, because `openspec validate --all --strict` can run in CI.
* Good, because its skills use the open `.agents/skills/` layout, so the workflow is not tied to one agent.
* Bad, because OpenSpec releases often. The version is pinned and upgraded on purpose.
* Bad, because OpenSpec has no approval phases by design. The gates depend on `AGENTS.md`, branch protection and the protected environment.

## Pros and Cons of the Options

### GitHub Spec Kit

Version 1.5.1, released on 2026-12-15.

* Good, because it is widely adopted and maintained by GitHub.
* Bad, because it needs Python and `uv`, which this project does not otherwise use.
* Bad, because its constitution, extensions, presets and workflows exceed what a single author needs.

### A format of our own

* Good, because it has no dependency and full control of what agents load.
* Bad, because the validator and the merging of deltas would have to be written and maintained here.

## More Information

Sources, all accessed on 2026-12-21:

- [OpenSpec](https://github.com/Fission-AI/OpenSpec) and its [concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md)
- [GitHub Spec Kit](https://github.com/github/spec-kit)
- [Token use in multi-agent systems, Anthropic](https://www.anthropic.com/engineering/multi-agent-research-system)
- [Required reviewers in GitHub Environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
