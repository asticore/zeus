# Zeus

One command for everything you do with an AI coding agent. Type `/zeus`, say what you want, and Zeus picks the right skill and the cheapest model that can do it.

```
/zeus add password reset by email
```

[Install](#install) · [Use](#use) · [Features](#features) · [Speed and cost](#speed-and-cost)

## Install

Pick your platform. You do this once, and Zeus then works in every project.

| Platform | Go to |
|----------|-------|
| Mac or Linux, terminal | [Claude Code in a terminal](#claude-code-in-a-terminal-mac-linux-windows) |
| Windows, terminal | [Claude Code in a terminal](#claude-code-in-a-terminal-mac-linux-windows), after [Git for Windows](https://git-scm.com) |
| VS Code | [VS Code](#vs-code) |
| Claude desktop app or claude.ai | [Claude app](#claude-app-desktop-and-web) |
| Gemini CLI | [Gemini CLI](#gemini-cli) |
| Codex | [Codex](#codex) |
| Cursor and others | [Cursor and other agents](#cursor-and-other-agents) |

### Claude Code in a terminal (Mac, Linux, Windows)

On Windows, install [Git for Windows](https://git-scm.com) first. Then paste this in your terminal:

```
claude plugin marketplace add asticore/zeus
claude plugin install zeus@asticore
```

Start Claude Code and type `/zeus`. If it was already open, type `/reload-plugins` first.

### VS Code

1. In the Claude Code panel, type `/plugins`.
2. Open the **Marketplaces** tab and add `asticore/zeus`.
3. Open the **Plugins** tab, find **zeus** and click **Install**, then **Install for you**.
4. Type `/zeus`.

### Claude app (desktop and web)

1. Open **Customize** in the left sidebar, then the **Plugins** tab.
2. Click **Add**, **Add marketplace**, then **Add from a repository**.
3. Enter `asticore/zeus`, click **Done**, then install **zeus**.
4. Start a new session and type `/zeus`.

In plain chat only the skills work. Agents and hooks need Claude Code.

### Gemini CLI

```
gemini extensions install https://github.com/asticore/zeus
```

Restart Gemini CLI and type `/zeus`.

### Codex

```
codex plugin marketplace add asticore/zeus
codex plugin add zeus@asticore
```

Restart Codex and type `$zeus`. Codex starts skills with `$`, not `/`.

### Cursor and other agents

This adds the Zeus rules to your project's `AGENTS.md`, which Cursor and most agents read. There is no `/zeus` command here: ask for what you want as normal.

```
git clone https://github.com/asticore/zeus ~/zeus
sh ~/zeus/scripts/zeus-init.sh /path/to/project
```

### What has been tested

| Platform | Status |
|----------|--------|
| Claude Code on Linux | Installed and used |
| Gemini CLI, Codex | Installs and lists the skills. Not yet used on a signed-in account. |
| Mac, Windows, VS Code, Claude app | Steps are from the official docs. Not yet run by us. |

Picking a cheaper model and running agents work in Claude Code only. Elsewhere Zeus uses the model you chose.

Updating, removing and other options are in [INSTALL.md](INSTALL.md).

## Use

Type `/zeus` and say what you want, in your own words. That is all there is to learn.

| You want to | Type |
|-------------|------|
| Ask | `/zeus which file handles login` |
| Build | `/zeus add password reset by email` |
| Fix | `/zeus the checkout test fails` |
| Check your work | `/zeus check this before I open the PR` |
| Research | `/zeus compare Stripe and Paddle for Australia` |
| Remember | `/zeus remember we use pnpm` |
| Set up a project | `/zeus set up this project` |
| See more examples | `/zeus` |

What happens next in Claude Code:

1. Zeus starts on the cheapest model, Haiku. It does simple work and clearly described bigger work right there.
2. Unclear, risky or very large work goes to a stronger model with the right skills, or to a crew of agents when that pays.
3. Zeus asks when something important is unclear, checks the result, and suggests what to do next.
4. Your next prompt without `/zeus` runs on the model you picked for the session.

## Features

### Does the work

- **Right skill for each task.** One table covers 13 kinds of task, with the agents, skills and checks each one gets ([models/crews.md](models/crews.md)).
- **Agents when they pay.** An architect plans, a coder builds, a critic reviews and a scout searches. If none fits, Zeus writes a specialist for your project and reuses it.
- **Loops.** Do, check, fix, repeat until your goal passes or the budget runs out.
- **Tests.** Finds code with no tests and writes the ones that matter.

### Asks and advises

- **Good questions.** When a prompt is unclear, you get 1 to 3 questions with options and a recommendation.
- **Check-ins.** Choose to approve the steps first, or let it run to the end.
- **Second opinions.** Three independent views before a choice that is costly to undo.
- **You approve new work.** Zeus finishes the task you gave it, then stops. It never starts or schedules another until you approve that one.
- **Next steps.** Finished tasks end with up to 3 prompts to run next, and a schedule when the work will recur.

### Remembers

- **Short-term memory** for the work in hand, and **long-term memory** for decisions, preferences and traps. All plain markdown files.
- **Anywhere you like:** this project, another project, every project, or a file you name.
- **Memory database.** In a new project with no database, Zeus asks if you want one and compares files, SQLite, Cloudflare D1, Supabase and Neon.
- **Reusable skills.** Work you repeat can be saved as a skill or script.

### Checks quality

- **Before it says done:** build, lint, tests and a reread of its own changes against your prompt.
- **Security:** secrets, dependencies, injection, login and unsafe settings.
- **Web pages:** Core Web Vitals, search and accessibility, plus screenshots on phone and desktop.
- **No AI slop:** rules and a scanner for code, UI and text.

### Saves tokens

- **Cheapest model first,** and scripts instead of a model where one will do.
- **Short answers.** No filler, with code and errors kept exact.
- **Shorter logs.** A 120-test run goes from 10,464 characters to 158. Failures stay.
- **APIs without MCP.** Saved API calls cost no tokens until you use them.
- **Lean mode.** Optional. Turns off unused Claude Code tools, about 7,000 tokens per request.

### Looks things up

- **Research** from the web, docs and YouTube, with sources and dates, saved for next time.

## Speed and cost

**In short: `/zeus` costs 84 to 94% less than plain Claude Code, passes the same checks, and is usually a little slower.** Measured on 23 December 2026 with v0.14.0, against plain Claude Code on Sonnet. Every run passed all its checks.

| Task | Plain | `/zeus` | Cost | Time |
|------|-------|---------|------|------|
| Fix a bug | $0.042, 7.2 s | $0.004, 8.9 s | -90% | +1.7 s |
| Add a small function and test | $0.057, 11.1 s | $0.005, 12.1 s | -92% | +1.0 s |
| Explain a file | $0.027, 2.8 s | $0.002, 3.5 s | -91% | +0.7 s |
| Review a file | $0.032, 6.1 s | $0.003, 7.6 s | -91% | +1.5 s |
| Write a commit message | $0.026, 2.8 s | $0.003, 5.9 s | -90% | +3.1 s |
| Find the cause in large logs | $0.159, 27 s | $0.010, 31 s | -94% | +4 s |
| Feature across several files | $0.171, 49 s | $0.016, 61 s | -90% | +12 s |
| Session of 22 prompts | $0.545, 182 s | $0.088, 192 s | -84% | +10 s |

The first five rows are means of 3 runs. The rest are means of 2 to 4 runs. Costs are list prices for the tokens used.

Good to know:

- **Why it is cheaper:** the work runs on Haiku. When a task is unclear or a mistake would be costly, Zeus asks you or moves to a stronger model, and that costs more.
- **Why it is slower:** Haiku thinks longer before it answers. If speed matters more than cost, type your prompt without `/zeus`.
- **Without `/zeus`,** Zeus still loads its rules. In older runs that cut the cost of bigger work by 8 to 27%, but made five small tasks 15.8% dearer.
- **First `/zeus` in a long session** has to read the conversation again, so it saves less.
- **Times vary between runs.** Treat small gaps as a tie.

Method, older runs and limits: [docs/BENCHMARKS.md](docs/BENCHMARKS.md). Run it yourself: `node bench/run.mjs --model sonnet --runs 3 --slash`.

## Shortcuts

You never need these. They call one skill by name and run on your session's model.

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
commands/             thin slash commands that call skills, and `/zeus` for Gemini CLI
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

## Credits

Zeus borrows ideas from [caveman](https://github.com/JuliusBrussee/caveman), [superpowers](https://github.com/obra/superpowers), [ruflo](https://github.com/ruvnet/ruflo) and others, and needs none of them installed. See [refs/integrations.md](refs/integrations.md) and [refs/repos.md](refs/repos.md).

## Status

v0.14.1, MIT licence. [Changes](CHANGELOG.md) · [To do](docs/TASKS.md) · [Open questions](docs/INVESTIGATE.md)
