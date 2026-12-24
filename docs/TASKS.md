# Tasks

Roadmap to Zeus 1.0. `[x]` done, `[ ]` to do. Keep each task small enough for one PR.

## v0.1 Scaffold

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
- [x] CI: markdown lint (`markdownlint-cli2`, config in `.markdownlint.jsonc`)
- [x] `LICENSE` (MIT)

## v0.3 Prove it saves tokens

- [x] Benchmark harness: 5 fixed tasks, with and without Zeus, record tokens and pass/fail (`bench/run.mjs`)
- [x] Publish numbers (`docs/BENCHMARKS.md`): small tasks cost +36% with Zeus after tuning (was +52%)
- [x] Rule 0 "scale to the task", stricter memory writes, short reports
- [x] Add large tasks to the bench (multi-file feature, log triage)
- [ ] Big-work bench on Opus
- [x] Shorten test output, big JSON and data-file reads (0.10.0)
- [ ] Bench caveman's proxy and headroom (both shrink what the model reads)
- [ ] Lower session output below caveman's
- [x] Bench with Sonnet and Opus as the main model (1 run each: Sonnet -16.7%, Opus +13%)
- [x] Re-run Sonnet and Opus with 3 runs per task: Sonnet +18.3%, Opus +13.2% on small tasks; fixed overhead dominates
- [x] Cut fixed overhead below +1,000 tokens: +987 in v0.7.0 (sentinel into critic, scribe into coder, shorter text)
- [x] Re-run Sonnet with 3 runs per task on v0.7.0: +15.8% (was +18.3%); the gap is the first-turn cache write
- [x] Bench a long session (22 prompts) against plain Claude Code and caveman: 0.9.0 costs 8% less than plain
- [x] Cut fixed overhead below 1,000 tokens: 989 plugin only, ~1,060 in a project with `CLAUDE.md` (was ~2,100)
- [x] Tune skill descriptions so they fire only when needed: 4 listed skills, the rest `disable-model-invocation`
- [x] Decide bolt vs caveman: Zeus keeps its own voice, always on (Matt, 2026-12-21)

## v0.4 Micro models

- [ ] Pick and document 1 to 2 local models; add them to `registry.yaml`
- [x] Eval set of 5 examples per micro model in `micro-models/evals/` (30/30 pass)
- [x] Micro models: `architect`, `coder` (builds and tests, replaces the planned `tester`), `critic` (replaces `checker`); local prompts `triage`, `commit`, `summarise`
- [x] Router can call T1 `triage` first (`ask.sh -t triage`)

## v0.5 Memory and MCP

- [x] Memory compaction: steps in `skills/memory`, `scripts/memory-check.sh`
- [x] Example lean API bridge in `examples/api-mcp/` (3 calls, env keys, CLI or MCP, owner micro model)
- [x] `/zeus:audit`: estimates rules, memory, MCP, skill and agent cost (`scripts/zeus-audit.mjs`)

## v0.5.0 Quality rules (done)

- [x] Anti-slop rules for code, UI and prose, and `scripts/slop-scan.mjs` (CI dogfoods it on Zeus's docs)
- [x] Google web guidance skill and `scripts/web-check.mjs` (Core Web Vitals, Search Essentials, WCAG 2.2, axe-core)
- [x] "Think high, type low" routing: architect (opus) specs, coder (haiku) builds, critic (sonnet) reviews
- [x] `lens` folded into `critic` (saves ~70 tokens per request)
- [ ] Critic screenshot evals with fixtures
- [ ] Bench a large feature with the architect/coder/critic split vs the main model alone

## v0.6.0 Save and look up (done)

- [x] Saved API specs and `scripts/api.mjs` (CLI, `--pick`, write guards, index, `--mcp`), skill `api`
- [x] `skills/learn`: save repeated procedures as skills, scripts in `.zeus/scripts/` with an index
- [x] Reference tables in `refs/` with checked dates; core rule "look up first"
- [x] Caveman and other plugins: `refs/integrations.md`, overlap check in `/zeus:audit`
- [x] Research best repos and people: `refs/repos.md`
- [x] Zeus's own memory in `.zeus/memory/`; `/zeus:improve log|apply`
- [ ] Evals for `api` add flow: give docs, check the spec has only the needed calls and no key
- [x] Own versions of caveman's features: always-on `bolt` with levels, `quiet.mjs` output trimming
- [x] Measure bolt on Haiku: output back to base level (+2%, was +24%), total cost +5.8% vs base (was +36%). See `BENCHMARKS.md`.
- [x] Cut `review` output: compact findings line in `core/BOLT.md`. Haiku review output now 2% under base.

## v0.7 Beyond Claude Code

- [x] Codex and Gemini CLI manifests; Cursor reads `AGENTS.md`
- [x] Install Zeus on Codex and Gemini CLI from GitHub
- [ ] Run a real task with Zeus on signed-in Codex and Gemini CLI
- [ ] Non-code flows: docs, research, design

## v0.8 Understand, check in, research (done)

- [x] Brief before edits: goal, every ask, done when, missing (`skills/zeus`, core rule 0)
- [x] Check-in question before each task's first edit, `/zeus:checkin ask|on|off`; tested in live sessions on Sonnet and Haiku
- [x] `/zeus:research` and `scripts/youtube.mjs`; `scout` reads the web (evals 7/7)
- [x] Self-check: diff reread per step, `zeus:verify` ends with evidence per ask
- [x] `Next time:` efficiency tip
- [x] `scripts/youtube.mjs search` works against live YouTube (2026-12-22)
- [ ] Read a live transcript from a home computer: YouTube refuses transcripts to the cloud machine (bot check)
- [ ] Re-run the 3-run Sonnet benchmark on v0.8.0

## v0.11 Next tasks (done)

- [x] `Next:` prompts after each finished task, `Schedule:` for work that recurs, `/zeus:next` (Sonnet 6/6, Haiku 5/6; questions stay clean)
- [ ] Bring fixed overhead back under 1,000 tokens (+1,124 in v0.11.0)
- [ ] Create a real schedule from a `Schedule:` line on a signed-in computer

## v0.12 Crews (done)

- [x] Overview of agents, skills and checks per kind of task (`models/crews.md`, `/zeus:crew`)
- [x] Project specialists made on demand (`micro-models/SPECIALIST.md`)
- [ ] Bench crews against the main model alone on a large feature

## v0.13 One command and memory (done)

- [x] `/zeus <anything>` on the cheapest model, stepping up through the crews
- [x] Short-term, long-term, cross-project and all-project memory
- [x] Database question and memory table; `tests` and `panel` skills
- [ ] Create a real D1 memory database end to end
- [x] 3-run benchmark of `/zeus` against plain Claude Code: 91% cheaper, 38% slower on 5 small tasks
- [x] README: install per platform, `/zeus` as the one way to use it, features, measured speed
- [x] Make `/zeus` faster and cheaper (0.14.0): bigger work 84 to 94% cheaper, small-task gap cut by a third
- [ ] Get `/zeus` level with plain Claude Code on time: Haiku's thinking before the first edit is what is left
- [ ] Run the install steps on a Mac, in VS Code and in the Claude app

## v0.14.1 Stop after the task (done)

- [x] New work is listed for review and never started without approval, also with suggestions off
- [ ] Live test: "looks good" after a finished task must start nothing, with suggestions on and off (Sonnet, Haiku, `/zeus`)

## 1.0

- [ ] Fresh-user install test passes with no help
- [ ] Every `INVESTIGATE.md` item answered or moved out of scope
- [ ] Version bump, release notes, tag
