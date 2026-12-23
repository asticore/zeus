# Zeus

Asticore's central AI skill. One small plugin that makes every prompt cheaper, safer and better informed.

Zeus is a **general model** (the orchestrator) that decides what to send to which model, plus a folder of **micro models** that each do one narrow job well and cheaply. It sits in the same space as [caveman](https://github.com/JuliusBrussee/caveman) (fewer tokens) and [superpowers](https://github.com/obra/superpowers) (better process), and combines both ideas in one lightweight package.

## What it does

| Goal | How |
|------|-----|
| Understands first | Reads the whole prompt before editing: goal, every ask, what done looks like, what is missing. Then allocates steps to models. |
| Checks in with you | Asks "Check in with you, or run to the end?" before each task's first edit. Check in shows plain steps and waits for your go (`/zeus:checkin`). |
| Researches | Web, docs and YouTube transcripts, with sources and dates, saved for next time (`/zeus:research`, `scripts/youtube.mjs`). |
| Gets cheaper with use | A task that wasted calls ends with `Next time:` and one specific way to spend less. |
| Suggests what is next | Every finished task ends with up to 3 numbered next prompts, and a ready `/schedule` line when the work will recur (`/zeus:next`). |
| Right crew per task | One table says which agents, skills and checks each kind of task gets (`models/crews.md`). No agent fits: Zeus writes a specialist for the project and reuses it. |
| Save tokens | Routes each step to the cheapest tier: script, local model, Haiku, Sonnet, Opus. Own terse voice (`bolt`), always on. A hook shortens logs, test output and big JSON. Opt-in lean mode (`/zeus:lean`). Output trimming (`quiet.mjs`). Saved APIs instead of MCP. |
| Think high, type low | On big changes Opus (`architect`) writes the spec, Haiku (`coder`) builds it with tests, Sonnet (`critic`) reviews. |
| No AI slop | Explicit rules for code, UI and prose (`skills/slop/`), and a scanner that fails on them (`scripts/slop-scan.mjs`). |
| Web done right | Pages are built and checked against Google's guidance: Core Web Vitals, Search Essentials, WCAG 2.2 (`skills/web/`, `scripts/web-check.mjs`). |
| Short-term and long-term memory | Plain markdown: work in hand in `now.md`, lasting facts in `.zeus/memory/`. For this project, another one, every project (`~/.zeus/memory/`) or any file you name. |
| Memory database | New project with no database: Zeus asks, and compares files, SQLite, Cloudflare D1, Supabase and Neon (`/zeus:database`). |
| APIs without MCP | Save an API as a small JSON spec; `scripts/api.mjs` calls it, trims the response, guards writes. 0 tokens until used. Can still serve it as MCP. |
| Saved skills | A procedure done twice becomes a skill or script (`/zeus:learn`), so it is never rebuilt. |
| Reference tables | Facts live in `refs/` and `.zeus/` tables with checked dates, so they are looked up, not re-checked every prompt. |
| Improves itself | Lessons from use go to `~/.zeus/feedback.md`; `/zeus:improve apply` turns them into Zeus changes. The repo keeps its own memory. |
| Informed decisions | Every ambiguous prompt gets 1 to 3 specific questions, with options, examples and a recommendation. |
| Quality | Rereads its own diff against your prompt after each step. Nothing is done until build, lint, tests and the slop scan pass. Security, visual and web checks when the change needs them. |

## Install

See [INSTALL.md](INSTALL.md). Short version for Claude Code:

```
/plugin marketplace add asticore/zeus
/plugin install zeus@asticore
```

Then, in any project, new or existing:

```
/zeus set up this project
```

## Use

You only need one command. Type `/zeus` and say what you want:

```
/zeus which file handles login
/zeus add password reset by email
/zeus remember we use pnpm
/zeus for now: halfway through the login page
/zeus add to ../shop: prices include GST
/zeus add a memory database
```

`/zeus` starts on the cheapest model (Haiku). Simple work is done right there. Bigger work goes to a stronger model with the right skills, or to a crew of agents when that pays.
`/zeus` alone prints more examples. Your session's own model comes back with your next prompt.

Shortcuts, if you want to name the skill yourself. These run on the session's model:

| Command | Does |
|---------|------|
| `/zeus:init` | Set up Zeus in this project |
| `/zeus:plan <goal>` | Understand, ask what matters, then plan and route. No file changes. |
| `/zeus:build <goal>` | Plan, do, verify, remember |
| `/zeus:crew [task]` | Show who handles each kind of task, or run one |
| `/zeus:check` | Build, lint, tests, slop scan, security, visual, web |
| `/zeus:loop <goal>` | Do, verify, fix, repeat until done or out of budget |
| `/zeus:lean [on\|off]` | Turn off unused Claude Code tools to save tokens |
| `/zeus:checkin [ask\|on\|off]` | Choose if Zeus checks its steps with you before edits |
| `/zeus:next [on\|off\|schedule]` | What to do next, and what to schedule. Turn the suggestions on or off. |
| `/zeus:research <question>` | Sourced answer from the web, docs and YouTube |
| `/zeus:remember <fact>` | Save to short-term or long-term memory, here, in another project or in a file |
| `/zeus:slop [paths]` | Find and remove AI slop in code, UI and text |
| `/zeus:web <url>` | Check a page against Google's guidance |
| `/zeus:database` | Pick and set up a database for data or memory, change a schema safely |
| `/zeus:tests` | Find untested code, write the tests that matter |
| `/zeus:panel <question>` | Three independent opinions before a choice that is costly to undo |
| `/zeus:security` | Security pass on the diff |
| `/zeus:audit` | Show where this project's context tokens go, and overlapping plugins |
| `/zeus:api [add\|list]` | Save or call an API as a spec, not an MCP |
| `/zeus:learn [what]` | Save a repeated procedure as a skill or script |
| `/zeus:improve [log\|apply]` | Log a Zeus mistake, or turn lessons into Zeus changes |
| `/zeus:bolt [lite\|full\|ultra\|off]` | Terse voice level (on at `full` by default, remembered) |

## Layout

```
core/                 ZEUS.md, CHECKIN.md, NEXT.md, BOLT.md: always-on rules, check-in, next tasks and voice (loaded once per session)
skills/               zeus (orchestrator), ask, memory, verify, database, tests, panel, slop, web, research, next, api, learn, improve, security, visual, audit, mcp-offload, loop, init, bolt
commands/             thin slash commands (plan, build, crew, check, checkin, lean, remember) that call skills
models/router.md      routing table: task to tier, "think high, type low"
models/crews.md       overview: kind of task to agents, skills and checks
models/registry.yaml  current model names per tier and role
micro-models/agents/  hosted micro models: architect, coder, critic, scout
micro-models/local/   zero-paid-token local micro models (Ollama) with triage, commit and summarise prompts
micro-models/evals/   5 test cases per micro model and a runner
scripts/              zeus-init.sh, api.mjs, quiet.mjs, youtube.mjs, slop-scan.mjs, web-check.mjs, visual-check.mjs, memory-check.sh, zeus-audit.mjs
refs/                 reference tables: other plugins, Ruflo's features, best repos, token costs (with checked dates)
templates/            what /zeus:init adds to a project, and an API spec example, and the memory table (`memory.sql`)
.zeus/memory/         Zeus's own memory: decisions and traps from building it
bench/                token benchmark and overhead measurement
docs/                 ARCHITECTURE, BENCHMARKS, INVESTIGATE (open questions), TASKS (roadmap)
```

Only `zeus`, `ask`, `memory` and `verify` are listed for the model to pick on its own. The other skills start from a slash command or a rule in `core/ZEUS.md`, so they cost no tokens until used.

## Does it save tokens?

The fixed cost is about 1,100 tokens per request (plugin only), down from about 2,100. On five small benchmark tasks v0.7.0 cost 15.8% more than plain Claude Code on Sonnet; the bugfix task cost the same. Savings should come on large tasks, where micro models take work off the main model. That is still being measured. See [docs/BENCHMARKS.md](docs/BENCHMARKS.md).

## Its own terse mode, no other plugin needed

Zeus's voice, `bolt`, is on from the first reply of every session: answer first, no filler, code and errors exact. `/zeus:bolt lite|full|ultra|off` changes it and is remembered. Noisy commands run through `scripts/quiet.mjs`, which shows only failure lines and the tail and keeps the full log on disk. Zeus covers what caveman, Karpathy's guidelines and similar plugins do; [refs/integrations.md](refs/integrations.md) maps each one. Ideas taken from the best repos: [refs/repos.md](refs/repos.md).

## Other agents

`gemini-extension.json` (Gemini CLI) and `.codex-plugin/plugin.json` (Codex) load the same rules and skills. `scripts/zeus-init.sh` writes the rules into `AGENTS.md`, which Cursor, Codex, Gemini CLI and others read.

## Status

v0.13.0. Open questions are in [docs/INVESTIGATE.md](docs/INVESTIGATE.md). Work still to do is in [docs/TASKS.md](docs/TASKS.md). Changes are in [CHANGELOG.md](CHANGELOG.md).
