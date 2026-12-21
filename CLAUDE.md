@AGENTS.md

## Claude Code specifics
- Claude Code is the primary agent runner for this lab; the rules in AGENTS.md apply to every agent.
- Use Plan Mode for non-trivial work.
- Keep `/sandbox` enabled; permissions and hooks live in `.claude/settings.json`. Its `Stop` hook runs `pnpm check` and blocks the end of a turn while it fails.
- Start Claude Code from the repository root.