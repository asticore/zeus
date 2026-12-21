# Zeus

Asticore's central AI skill. One small plugin that makes every prompt cheaper, safer and better informed.

Zeus is a **general model** (the orchestrator) that decides what to send to which model, plus a folder of **micro models** that each do one narrow job well and cheaply. It sits in the same space as [caveman](https://github.com/JuliusBrussee/caveman) (fewer tokens) and [superpowers](https://github.com/obra/superpowers) (better process), and combines both ideas in one lightweight package.

## What it does

| Goal | How |
|------|-----|
| Save tokens | Routes each step to the cheapest tier: script, local model, Haiku, Sonnet, Opus. Terse voice (`bolt`). MCP offload. Fixed cost under 1,000 tokens per request. |
| Think high, type low | On big changes Opus (`architect`) writes the spec, Haiku (`coder`) builds it with tests, Sonnet (`critic`) reviews. |
| No AI slop | Explicit rules for code, UI and prose (`skills/slop/`), and a scanner that fails on them (`scripts/slop-scan.mjs`). |
| Web done right | Pages are built and checked against Google's guidance: Core Web Vitals, Search Essentials, WCAG 2.2 (`skills/web/`, `scripts/web-check.mjs`). |
| Long-term memory | Plain markdown in `.zeus/memory/` inside each project, with a health check. Any model or tool can read it. |
| APIs without MCP | Save an API as a small JSON spec; `scripts/api.mjs` calls it, trims the response, guards writes. 0 tokens until used. Can still serve it as MCP. |
| Saved skills | A procedure done twice becomes a skill or script (`/zeus:learn`), so it is never rebuilt. |
| Reference tables | Facts live in `refs/` and `.zeus/` tables with checked dates, so they are looked up, not re-checked every prompt. |
| Improves itself | Lessons from use go to `~/.zeus/feedback.md`; `/zeus:improve apply` turns them into Zeus changes. The repo keeps its own memory. |
| Informed decisions | Every ambiguous prompt gets 1 to 3 specific questions, with options, examples and a recommendation. |
| Quality | Nothing is done until build, lint, tests and the slop scan pass. Security, visual and web checks when the change needs them. |

## Install

See [INSTALL.md](INSTALL.md). Short version for Claude Code:

```
/plugin marketplace add asticore/zeus
/plugin install zeus@asticore
```

Then, in any project, new or existing:

```
/zeus:init
```

## Use

Type `/zeus` for a menu of commands and example prompts.

| Command | Does |
|---------|------|
| `/zeus:zeus <task>` | Run the task through the orchestrator |
| `/zeus:init` | Set up Zeus in this project |
| `/zeus:plan <goal>` | Ask what matters, then plan and route. No file changes. |
| `/zeus:build <goal>` | Plan, do, verify, remember |
| `/zeus:check` | Build, lint, tests, slop scan, security, visual, web |
| `/zeus:loop <goal>` | Do, verify, fix, repeat until done or out of budget |
| `/zeus:remember <fact>` | Save to project memory |
| `/zeus:slop [paths]` | Find and remove AI slop in code, UI and text |
| `/zeus:web <url>` | Check a page against Google's guidance |
| `/zeus:security` | Security pass on the diff |
| `/zeus:audit` | Show where this project's context tokens go, and overlapping plugins |
| `/zeus:api [add\|list]` | Save or call an API as a spec, not an MCP |
| `/zeus:learn [what]` | Save a repeated procedure as a skill or script |
| `/zeus:improve [log\|apply]` | Log a Zeus mistake, or turn lessons into Zeus changes |
| `/zeus:bolt [lite\|full\|off]` | Terse voice level |

## Layout

```
core/ZEUS.md          always-on rules (loaded once per session, 12 lines)
skills/               zeus (orchestrator), ask, memory, verify, slop, web, api, learn, improve, security, visual, audit, mcp-offload, loop, init, bolt
commands/             thin slash commands (plan, build, check, remember) that call skills
models/router.md      routing table: task to tier, "think high, type low"
models/registry.yaml  current model names per tier and role
micro-models/agents/  hosted micro models: architect, coder, critic, scout, scribe, sentinel, lens
micro-models/local/   zero-paid-token local micro models (Ollama) with triage, commit and summarise prompts
micro-models/evals/   5 test cases per micro model and a runner
scripts/              zeus-init.sh, api.mjs, slop-scan.mjs, web-check.mjs, visual-check.mjs, memory-check.sh, zeus-audit.mjs
refs/                 reference tables: other plugins, best repos, token costs (with checked dates)
templates/            what /zeus:init adds to a project, and an API spec example
.zeus/memory/         Zeus's own memory: decisions and traps from building it
bench/                token benchmark and overhead measurement
docs/                 ARCHITECTURE, BENCHMARKS, INVESTIGATE (open questions), TASKS (roadmap)
```

Only `zeus`, `ask`, `memory` and `verify` are listed for the model to pick on its own. The other skills start from a slash command or a rule in `core/ZEUS.md`, so they cost no tokens until used.

## Does it save tokens?

The fixed cost is now 974 tokens per request (plugin only), down from about 2,100. On five small benchmark tasks the first version cost 36% more than plain Claude Code. Savings should come on large tasks, where micro models take work off the main model. That is still being measured. See [docs/BENCHMARKS.md](docs/BENCHMARKS.md).

## Works with caveman and others

When [caveman](https://github.com/JuliusBrussee/caveman) is installed it owns the voice and output trimming; Zeus adds routing, memory, checks and saved APIs. Who owns what for caveman, Karpathy's guidelines, superpowers, token-optimizer and others: [refs/integrations.md](refs/integrations.md). Ideas taken from the best repos: [refs/repos.md](refs/repos.md).

## Other agents

`gemini-extension.json` (Gemini CLI) and `.codex-plugin/plugin.json` (Codex) load the same rules and skills. `scripts/zeus-init.sh` writes the rules into `AGENTS.md`, which Cursor, Codex, Gemini CLI and others read.

## Status

v0.6.0. Open questions are in [docs/INVESTIGATE.md](docs/INVESTIGATE.md). Work still to do is in [docs/TASKS.md](docs/TASKS.md). Changes are in [CHANGELOG.md](CHANGELOG.md).
