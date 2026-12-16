# Investigate

Open questions to research before Zeus 1.0. Each item says what to find out, why it matters, and how to check. Move an item to `TASKS.md` once it is answered.

## Claude Code plugin mechanics

- [ ] **Does `/zeus` work, or only `/zeus:zeus`?** The menu lives in skill `zeus`, so its full name is `zeus:zeus`. Check whether Claude Code accepts the short `/zeus` when nothing else is named `zeus`. Check: install locally, type `/z`.
- [ ] **Micro models load from `plugin.json`.** `agents` lists each file in `micro-models/agents/` (the validator needs `.md` paths, not a folder). Confirm they show in `/agents` after install, and decide whether a new micro model should be auto-listed by a script.
- [ ] **SessionStart hook output.** `hooks/session-start.sh` prints plain text. Confirm plain stdout is added as context for SessionStart, or switch to the JSON `hookSpecificOutput.additionalContext` form. Check on macOS, Linux and Windows (Git Bash). Superpowers ships a `run-hook.cmd` wrapper for Windows: do we need one?
- [ ] **Skill auto-loading.** Measure how often each skill `description` triggers on real prompts. Too broad wastes tokens; too narrow never fires.
- [ ] **Subagent model aliases.** Confirm current `model:` values (`haiku`, `sonnet`, `opus`, `inherit`, full ids) and whether a plugin agent can name a non-Anthropic model.

## Token saving

- [ ] **Baseline numbers.** Measure tokens per task with and without Zeus on 5 fixed tasks (bug fix, feature, refactor, review, docs). Without numbers, "saves tokens" is a claim. Check: `/cost`, `/context`, or provider usage logs.
- [ ] **Bolt vs caveman.** Compare output tokens and answer accuracy. Decide whether to keep our own terse mode, or depend on caveman when it is installed.
- [ ] **MCP schema cost.** How many tokens does each common MCP server add? Does Claude Code's deferred tool loading (tool search) already remove most of it? This decides how hard `mcp-offload` should push.
- [ ] **Prompt caching.** Which parts of Zeus stay stable across turns, so the provider caches them? Keep `core/ZEUS.md` byte-stable.

## Micro models

- [ ] **Local model picks.** Which small local models (1B to 4B) give acceptable commit messages, classifications and summaries? Test 3 candidates on 20 real examples each. Record in `models/registry.yaml`.
- [ ] **Calling local models from Claude Code.** Options: script via Bash (current `ask.sh`), a tiny MCP server, or a provider proxy. Pick the one with the lowest overhead.
- [ ] **Quality floor per micro model.** For each of scout, scribe, checker, sentinel, lens: does the chosen tier pass 5 real examples? If not, raise the tier.
- [ ] **Other providers.** Is it worth routing some jobs to non-Anthropic APIs (cheap or fast models)? Needs a gateway; check cost, privacy and key handling.

## Memory

- [ ] **Memory growth.** How big does `.zeus/memory/` get after a month on a real project? When should old entries be compressed?
- [ ] **Commit memory or not?** Team projects may want shared memory; solo users may want it private. Decide the default and a switch.
- [ ] **Overlap with native memory.** Claude Code has `CLAUDE.md` and its own memory features. Decide what lives where so nothing is stored twice.

## Security and visual

- [ ] **Which scanners to recommend** per language (gitleaks, semgrep, npm audit, pip-audit, cargo audit, govulncheck). Which ones need no account?
- [ ] **Visual baselines.** Pixel diff, perceptual diff, or model review only? Check cost and flakiness.
- [ ] **Accessibility.** Add axe-core to `visual-check.mjs`?

## Usability

- [ ] **Anyone can use it.** Test install and `/zeus:init` with someone who has never used Claude Code plugins. Note every question they ask.
- [ ] **Non-code work.** Does the flow hold for docs, research or design tasks? Which skills need a non-code path?
- [ ] **Licence.** Pick one (MIT, Apache-2.0) and add `LICENSE`.
