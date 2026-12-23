# Investigate

Open questions to research before Zeus 1.0. Each item says what to find out, why it matters, and how to check. Move an item to `TASKS.md` once it is answered.

## Claude Code plugin mechanics

- [x] **Does `/zeus` work, or only `/zeus:zeus`?** Both work. Tested 2026-12-16 with Claude Code 2.1.348 (`claude -p --plugin-dir .`): `/zeus` and `/zeus:zeus` both print the menu.
- [x] **Micro models load from `plugin.json`.** Yes: `zeus:scout`, `zeus:scribe`, `zeus:checker`, `zeus:sentinel`, `zeus:lens` appear as subagent types. CI fails if a file in `micro-models/agents/` is not listed.
- [ ] **SessionStart hook on a real Windows machine.** `session-start.ps1` matches the `sh` output under PowerShell 7.5 on Linux. Open: does the plugin's `sh` hook fail quietly when Git Bash is missing, or show an error each session? Plain stdout works on Linux: core rules and the plugin root line reach context (tested 2026-12-16). Still to check on macOS and Windows (Git Bash). Superpowers ships a `run-hook.cmd` wrapper for Windows: do we need one?
- [ ] **Skill auto-loading.** Measure how often each skill `description` triggers on real prompts. Too broad wastes tokens; too narrow never fires. Partly answered 2026-12-20: `disable-model-invocation: true` keeps a skill's description out of context (all 13 hidden skills and commands together cost ~90 tokens, Claude Code 2.1.353), and the person can still run it as a slash command.
- [ ] **Subagent model aliases.** `haiku`, `sonnet` and `opus` work in plugin agents, and `claude -p --agent zeus:<name>` runs one headless on its own model (checked 2026-12-20). Open: full ids, and whether a plugin agent can name a non-Anthropic model.

## Token saving

- [x] **Baseline numbers.** Done for small tasks: Zeus costs +36% (see `BENCHMARKS.md`). Open: large tasks and bigger main models, where routing should pay off.
- [x] **Bolt vs caveman.** Zeus keeps its own voice, on by default (Matt, 2026-12-21). Open: measure output tokens and accuracy per level.
- [ ] **MCP schema cost.** How many tokens does each common MCP server add? Does Claude Code's deferred tool loading (tool search) already remove most of it? This decides how hard `mcp-offload` should push.
- [ ] **Prompt caching.** Which parts of Zeus stay stable across turns, so the provider caches them? Keep `core/ZEUS.md` byte-stable.

## Micro models

- [ ] **Local model picks.** Which small local models (1B to 4B) give acceptable commit messages, classifications and summaries? Test 3 candidates on 20 real examples each. Record in `models/registry.yaml`.
- [ ] **Calling local models from Claude Code.** Options: script via Bash (current `ask.sh`), a tiny MCP server, or a provider proxy. Pick the one with the lowest overhead.
- [ ] **Quality floor per micro model.** For each micro model (architect, coder, critic, scout): does the chosen tier pass 5 real examples? If not, raise the tier.
- [ ] **Other providers.** Is it worth routing some jobs to non-Anthropic APIs (cheap or fast models)? Needs a gateway; check cost, privacy and key handling.

## Memory

- [ ] **Memory growth.** How big does `.zeus/memory/` get after a month on a real project? When should old entries be compressed?
- [ ] **Commit memory or not?** Team projects may want shared memory; solo users may want it private. Decide the default and a switch.
- [ ] **Overlap with native memory.** Claude Code has `CLAUDE.md` and its own memory features. Decide what lives where so nothing is stored twice.

## Security and visual

- [ ] **Which scanners to recommend** per language (gitleaks, semgrep, npm audit, pip-audit, cargo audit, govulncheck). Which ones need no account?
- [ ] **Visual baselines.** Pixel diff, perceptual diff, or model review only? Check cost and flakiness.
- [x] **Accessibility.** `scripts/web-check.mjs` runs axe-core (WCAG 2.0, 2.1 and 2.2 AA rules) when the project has it installed.

## Quality rules

- [ ] **Slop scanner false positives.** Run `slop-scan.mjs` over 3 real repos. Any rule that flags more good lines than bad ones moves from `fail` to `warn` or out.
- [ ] **Web thresholds drift.** Core Web Vitals and Search guidance change. Check the source pages in `skills/web/SKILL.md` each quarter.
- [ ] **INP in the lab.** `web-check.mjs` reports long tasks as an INP risk; real INP needs interaction or field data (CrUX). Script a click on the main control?

## Other agents

- [ ] **Gemini CLI extension.** Installs from GitHub on 0.74.1, loads `core/ZEUS.md` and lists all 21 skills (2026-12-23). It skips our `PostToolUse` hook with a message. Extension skills are named `/zeus:<name>` there, so `commands/zeus.toml` gives plain `/zeus`. Open: a real run on a signed-in account.
- [ ] **Codex plugin.** `codex plugin marketplace add asticore/zeus` and `codex plugin add zeus@asticore` work on 0.180.0 (2026-12-23). Open: a real `$zeus` run on a signed-in account.

## Saved APIs and skills

- [ ] **OAuth APIs.** `api.mjs` handles key-in-header and key-in-query. Is a token-refresh hook worth it, or do OAuth APIs stay on MCP?
- [ ] **Shared skill library.** Should skills saved in many projects sync to `~/.claude/skills/` by default, or stay per project?
- [ ] **Caveman installed too.** Both hooks print a voice. Detect it and warn once in `/zeus:audit` (done), or skip bolt automatically?

## Usability

- [ ] **Anyone can use it.** Test install and `/zeus:init` with someone who has never used Claude Code plugins. Note every question they ask.
- [ ] **Non-code work.** Does the flow hold for docs, research or design tasks? Which skills need a non-code path?
- [x] **Licence.** MIT (Matt, 2026-12-16).
