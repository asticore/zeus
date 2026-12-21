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
