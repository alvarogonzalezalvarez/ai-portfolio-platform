@AGENTS.md

## Claude Code specifics
- Claude Code is the primary agent runner for this lab; the rules in AGENTS.md apply to every agent.
- Use Plan Mode only for non-trivial work that has no approved proposal. Implementing an approved change does not need it.
- Keep `/sandbox` enabled; permissions and hooks live in `.claude/settings.json`. Its `Stop` hook runs `pnpm check` and blocks the end of a turn while it fails.
- Start Claude Code from the repository root.
- Models: Opus writes proposals and ADRs, Sonnet implements approved changes, both at medium effort. Suggest Opus for implementation when a spec cannot settle the result, such as visual design, or after Sonnet stops on the same failure twice. Suggest xhigh effort for decisions that are hard to undo.
- Review: the implementing session launches one subagent with `model: opus` as the reviewer of step 4. The author has authorized this, so do not ask. Give it the change id and the branch, not your own conclusions.
