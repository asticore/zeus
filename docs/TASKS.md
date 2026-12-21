# Tasks

Roadmap to Zeus 1.0. `[x]` done, `[ ]` to do. Keep each task small enough for one PR.

## v0.1 Scaffold (this PR)

- [x] Plugin manifest and marketplace file (`.claude-plugin/`)
- [x] Always-on rules (`core/ZEUS.md`) and SessionStart hook
- [x] Orchestrator skill and router table (`skills/zeus`, `models/router.md`, `models/registry.yaml`)
- [x] Skills: bolt, ask, memory, verify, security, visual, mcp-offload, loop, init
- [x] Slash commands with a `/zeus:zeus` menu of suggested prompts
- [x] Micro models: scout, scribe, checker, sentinel, lens, plus template
- [x] Local micro model script (`micro-models/local/ask.sh`)
- [x] Project templates and `scripts/zeus-init.sh` for new or existing projects
- [x] `scripts/visual-check.mjs` (screenshots, console errors, failed requests)
- [x] Docs: README, INSTALL, ARCHITECTURE, INVESTIGATE, TASKS

## v0.2 Make it real

- [x] Install the plugin locally and answer the "plugin mechanics" items in `INVESTIGATE.md` (Linux done; macOS and Windows open)
- [x] Check the `/zeus` command name (both `/zeus` and `/zeus:zeus` work)
- [x] Plugin icon (`.claude-plugin/icon.png`, 1024 px)
- [x] Windows support: Git Bash runs the `sh` hook; `hooks/session-start.ps1` + settings snippet for PowerShell-only (output matches, checked in CI)
- [ ] Test on a real Windows machine, with and without Git Bash
- [x] CI: JSON/YAML parse, shellcheck, micro model listing, core size limit, `tests/init-test.sh`, `claude plugin validate`
- [ ] CI: markdown lint
- [x] `LICENSE` (MIT)

## v0.3 Prove it saves tokens

- [x] Benchmark harness: 5 fixed tasks, with and without Zeus, record tokens and pass/fail (`bench/run.mjs`)
- [x] Publish numbers (`docs/BENCHMARKS.md`): small tasks cost +36% with Zeus after tuning (was +52%)
- [x] Rule 0 "scale to the task", stricter memory writes, short reports
- [ ] Add large tasks to the bench (multi-file feature, log triage) where routing should pay off
- [ ] Bench with Sonnet and Opus as the main model
- [ ] Cut fixed overhead below 1,000 tokens (now ~2,100)
- [ ] Tune skill descriptions so they fire only when needed
- [ ] Decide bolt vs caveman

## v0.4 Micro models

- [ ] Pick and document 1 to 2 local models; add them to `registry.yaml`
- [ ] Eval set of 5 examples per micro model in `micro-models/evals/`
- [ ] Add micro models: `tester` (write unit tests for one function), `triage` (classify a prompt to a tier, T1), `summariser` (compress long files for memory)
- [ ] Let the router call `triage` first, so routing itself costs near zero

## v0.5 Memory and MCP

- [ ] Memory compaction skill (merge old entries, keep files under 4 KB)
- [ ] Example lean API MCP in `examples/api-mcp/` (3 calls, env keys, owned by a micro model)
- [ ] `/zeus:audit` command: report MCP schema cost, unused servers, skill load counts

## v0.6 Beyond Claude Code

- [ ] Cursor, Codex and Gemini CLI manifests (see how caveman ships `.cursor-plugin`, `.codex-plugin`, `gemini-extension.json`)
- [ ] Non-code flows: docs, research, design

## 1.0

- [ ] Fresh-user install test passes with no help
- [ ] Every `INVESTIGATE.md` item answered or moved out of scope
- [ ] Version bump, release notes, tag
