# Decisions

- 2026-12-16 Claude Code plugin, markdown first, scripts in POSIX sh or single-file Node. (Matt)
- 2026-12-16 MIT licence. (Matt)
- 2026-12-20 Efficiency first: every always-on line must pay for itself. Fixed overhead target under 1,000 tokens. (Matt)
- 2026-12-20 Strong model plans and reviews, cheap model writes code: architect (opus), coder (haiku), critic (sonnet). (Matt)
- 2026-12-20 Explicit anti-slop rules with a scanner, and Google web guidance for any HTML. (Matt)
- 2026-12-20 Only zeus, ask, memory, verify are model-listed; other skills use disable-model-invocation. (overhead test)
- 2026-12-20 Fold roles instead of adding agents: checker into critic, tester into coder. Each listed agent costs ~70 tokens. (overhead test)
- 2026-12-20 zeus-init.sh writes AGENTS.md only; CLAUDE.md with --claude-md. (overhead test)
- 2026-12-21 Zeus has its own version of caveman's features, always on: bolt voice via the hook, quiet.mjs output trimming, saved scripts, model routing. No dependency on caveman. (Matt)
- 2026-12-21 APIs are saved as JSON specs run by scripts/api.mjs, not MCP servers; the same spec can be served as MCP. (Matt)
- 2026-12-21 Facts live in reference tables (refs/, .zeus/) with checked dates, so they are not re-checked every prompt. (Matt)
- 2026-12-21 Lessons from use go to ~/.zeus/feedback.md; /zeus:improve apply turns them into PRs and logs them here. (Matt)
- 2026-12-22 Understand the prompt first, then allocate. Ask "check in or run to the end" before every task's first edit, small ones too; `/zeus:checkin off` turns it off. (Matt)
- 2026-12-22 Every task that changed files ends with one `Next time:` efficiency tip, and rereads its own diff against the prompt. (Matt)
- 2026-12-22 v0.9: tip only when a task wasted 3+ calls, to save output tokens. Matt not yet asked; restore if they want it on every edit.
- 2026-12-22 Web research folded into `scout` instead of a new agent. Check-in is skipped when the host has no question tool, so `claude -p` never stalls. (overhead test, benchmark)
- 2026-12-23 Zeus is a skill overview that can run a task, not a platform. From ruflo: a crew table and on-demand specialists, both plain markdown. No router script, result logs or learning. (Matt)
