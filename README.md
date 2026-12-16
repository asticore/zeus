# Zeus

Asticore's central AI skill. One small plugin that makes every prompt cheaper, safer and better informed.

Zeus is a **general model** (the orchestrator) that decides what to send to which model, plus a folder of **micro models** that each do one narrow job well and cheaply. It sits in the same space as [caveman](https://github.com/JuliusBrussee/caveman) (fewer tokens) and [superpowers](https://github.com/obra/superpowers) (better process), and combines both ideas in one lightweight package.

## What it does

| Goal | How |
|------|-----|
| Save tokens | Routes each step to the cheapest tier: script, local model, small, mid, top. Terse voice (`bolt`). MCP offload. |
| Long-term memory | Plain markdown in `.zeus/memory/` inside each project. Any model or tool can read it. |
| Informed decisions | Every ambiguous prompt gets 1 to 3 specific questions, with options, examples and a recommendation. |
| Quality | Nothing is done until build, lint and tests pass. Security and visual checks when the change needs them. |
| Speed | Narrow jobs go to micro models in parallel, so the main model keeps a small context. |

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

Type `/zeus:zeus` (or `/zeus` where your client allows it) for a menu of commands and example prompts. Every skill is also a slash command.

| Command | Does |
|---------|------|
| `/zeus:zeus <task>` | Run the task through the orchestrator |
| `/zeus:init` | Set up Zeus in this project |
| `/zeus:plan <goal>` | Ask what matters, then plan and route. No file changes. |
| `/zeus:build <goal>` | Plan, do, verify, remember |
| `/zeus:check` | Build, lint, tests, security, visual |
| `/zeus:loop <goal>` | Do, verify, fix, repeat until done or out of budget |
| `/zeus:remember <fact>` | Save to project memory |
| `/zeus:bolt [lite\|full\|off]` | Terse voice level |

## Layout

```
core/ZEUS.md          always-on rules (loaded once per session, 22 lines)
skills/               zeus (orchestrator), bolt, ask, memory, verify, security, visual, mcp-offload, loop, init
commands/             thin slash commands (plan, build, check, remember) that call skills
models/router.md      the general model's routing table: task to tier
models/registry.yaml  current model names per tier
micro-models/agents/  hosted micro models (scout, scribe, checker, sentinel, lens)
micro-models/local/   zero-paid-token local micro models (Ollama)
templates/project/    what /zeus:init adds to a project
scripts/              zeus-init.sh, visual-check.mjs
bench/                token benchmark: with vs without Zeus
docs/                 ARCHITECTURE, BENCHMARKS, INVESTIGATE (open questions), TASKS (roadmap)
```

## Does it save tokens?

Not yet on small tasks: Zeus adds about 2,100 tokens per request and costs 36% more on five small benchmark tasks. Savings should come on large tasks, where micro models take work off the main model. That is still being measured. See [docs/BENCHMARKS.md](docs/BENCHMARKS.md).

## Status

Early scaffold (v0.1.0). Open questions are in [docs/INVESTIGATE.md](docs/INVESTIGATE.md). Work still to do is in [docs/TASKS.md](docs/TASKS.md).
