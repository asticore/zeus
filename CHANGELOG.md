# Changelog

## 0.14.1 (2026-12-24)

- **Finish the task, then stop.** Zeus completes every part of the task it was given. New work it finds is only listed. It never starts, fixes or schedules any of it until you approve that item.
- The rule is now always on. Before, `/zeus:next off` removed it together with the suggestions.
- "Run to the end", loops and agents stay inside the task. An unfinished part is finished or reported as open, not listed under `Next:`.

## 0.14.0 (2026-12-23)

- **Cheaper bigger work.** `/zeus` now does clearly described work itself on Haiku, up to about 10 files, instead of handing it to a Sonnet agent. A 5-file feature went from $0.18 to $0.016 and passed the same 12 checks in all 4 runs.
- **Faster small tasks.** The skill runs at low effort and acts straight away. The gap to plain Claude Code went from 2.4 to 1.6 seconds per task.
- **Still steps up.** Unclear goals, work over 10 files, and auth, payments or data go through the full flow. So does a clear task that fails its check twice.
- **22-prompt session with `/zeus` on every prompt:** 84% cheaper than plain Claude Code, 5% slower, 14 of 14 checks in both runs.
- `bench/big.mjs --slash` and `bench/run.mjs --arms` repeat these runs.

## 0.13.1 (2026-12-23)

- **New README:** install steps per platform, one way to use it, every feature, and measured speed and cost.
- **Gemini CLI:** `/zeus` now works as a command there (`commands/zeus.toml`).
- **Install tested** on Gemini CLI 0.74.1 and Codex 0.180.0. Both install Zeus from GitHub and list it.
- **`/zeus` benchmark:** 5 small tasks, 3 runs each, Sonnet session. 91% cheaper than plain Claude Code, 2.4 seconds slower on average, all checks passed. `bench/run.mjs --slash` repeats it.

## 0.13.0 (2026-12-23)

- **One command.** `/zeus <anything>` picks the skill. The `/zeus:<name>` commands still work as shortcuts.
- **Starts on the cheapest model.** A typed `/zeus` runs on Haiku and does simple work itself. Bigger work goes to one Sonnet agent. The session's model returns with the next prompt.
- **Crews only when they pay.** A full crew cost 3 times as much as one agent on a 5-file feature, for the same result. It now runs for many files, parallel parts, costly mistakes, or when asked for.
- **Short-term memory.** `now.md` holds the work in hand: git-ignored, 20 lines, checked after 7 days.
- **Memory anywhere.** This project, another project, every project (`~/.zeus/memory/`, listed at session start) or a file you name.
- **`/zeus:database`.** Asks once in a new project, compares files, SQLite, Cloudflare D1, Supabase and Neon, and has a searchable memory table (`templates/memory.sql`).
- **From Ruflo, as skills:** `/zeus:tests` (find gaps) and `/zeus:panel` (three opinions). `refs/ruflo.md` maps the rest.

## 0.12.0 (2026-12-23)

- **Crews.** `models/crews.md` lists 13 kinds of task with the agents, skill files, order and checks for each. `/zeus:crew` shows it, or runs a task with it.
- **Specialists.** When no agent fits a step, Zeus writes one for the project in `.zeus/agents/` and reuses it. It costs no tokens until it runs.
- The always-on rules did not change. Idea from [ruflo](https://github.com/ruvnet/ruflo).

## 0.11.0 (2026-12-23)

- **Next tasks.** Every finished task ends with `Next:` and 1 to 3 numbered prompts based on what Zeus saw. Reply with a number to run one. Plain questions get none.
- **Schedules.** When the work will come round again, Zeus adds a `Schedule:` line with a ready `/schedule` command. It never creates one unasked.
- **`/zeus:next`** lists what to do next from git, the task file and memory. `/zeus:next schedule` helps pick where a schedule runs. `/zeus:next off` turns the suggestions off.
- Costs about 100 tokens per request (`bench/overhead.sh`: +1,124, or +1,021 with it off).

## 0.10.0 (2026-12-22)

- **Test output:** passing tests are counted, not listed. Failures and summaries stay. A 120-test `node --test` run goes from 10,464 characters to 158.
- **Big JSON lists:** the first 3 and last 1 items of any list over 20.
- **Data files read with `Read`** (`.log`, `.json`, `.jsonl`, `.csv`, `.tsv`, `.out`) are shortened too. Source code and ranged reads are never changed.

## 0.9.0 (2026-12-22)

- **Long command output is folded.** A `PostToolUse` hook (`scripts/trim-hook.mjs`) folds lines repeated 8 or more times before the model reads them. The full output stays on disk. `ZEUS_TRIM=off` turns it off.
- **Lean mode.** `/zeus:lean on|off` turns off Claude Code tools that coding rarely uses. About 7,000 tokens less per request (Haiku, one-word prompt). Opt-in.
- **Shorter answers, fewer calls.** After an edit: what changed and the check result, in 2 lines. New rule to batch reads. No text between tool calls.
- **`Next time:` only when earned.** The tip now appears when a task wasted 3 or more tool calls, not after every edit.
- **Empty memory files are not listed**, so they are not read.
- **Big-work benchmark** (`bench/big.mjs`): a multi-file feature, a 5,000-line log, a 22-prompt session.

## 0.8.0 (2026-12-22)

- **Understand first.** Before any edit Zeus works out the goal, every ask in the prompt, what done looks like and what is missing. Big tasks get a written brief (`skills/zeus`), then steps are allocated to models from it.
- **Check-in.** Before the first edit of each task Zeus asks "Check in with you, or run to the end?". Check in shows at most 7 plain steps and waits for go. `/zeus:checkin ask|on|off` changes it (`core/CHECKIN.md`, printed by the hook). Without a question tool, such as `claude -p`, Zeus runs on.
- **Research.** `/zeus:research` answers from the web, docs and YouTube with sources and dates, and saves the answer in `.zeus/refs/`. `scripts/youtube.mjs` searches videos and greps transcripts (needs `yt-dlp`). `scout` can now search and open web pages.
- **Checks its own work.** Each step's diff is reread against the brief before the next step, `coder` rereads its own diff, and `zeus:verify` ends with evidence for every ask.
- **`Next time:` tip.** Every task that changed files ends with one specific way to make it cheaper.
- Core rules shortened to make room: overhead is about +1,000 tokens per request (was +987).

## 0.7.0 (2026-12-21)

- **Fixed overhead under 1,000 tokens.** Zeus now adds +987 tokens per request (was +1,203). The 3-run Sonnet and Opus benchmark showed this fixed cost decides the total on small tasks.
- **4 micro models instead of 6.** `sentinel` folded into `critic`, which now checks security on every diff and goes deeper when asked for a security review. `scribe` folded into `coder`, which also writes commit, PR and changelog text. Each listed agent costs about 55 tokens per request. Evals merged: coder 10/10, critic 10/10.
- Shorter core rules, voice rules and descriptions. The hook prints a resolved plugin root.

## 0.6.1 (2026-12-21)

- **Shorter reviews.** The bolt voice now writes reviews and findings one per line as `path:line problem. fix.`, worst first, with no intro or summary. Haiku review output went from 13% over plain Claude Code to 2% under; on Sonnet and Opus it was 28 to 29% under.
- First Sonnet and Opus benchmark runs, 1 run per task, in `docs/BENCHMARKS.md`.

## 0.6.0 (2026-12-21)

- **Saved APIs instead of MCP servers.** One JSON spec per API in `.zeus/apis/` or `~/.zeus/apis/`, run by `scripts/api.mjs`: `list`, `--help`, calls with `--pick` to keep only needed fields, `--yes`/`--force` guards on writes, `index` for the reference table, and `--mcp` to serve the same spec when a host needs MCP. Replaces `examples/api-mcp/`. Skill `/zeus:api`.
- **Saved skills and scripts.** `/zeus:learn` saves a procedure done twice as a skill (`.claude/skills/` or `~/.claude/skills/`) and scripts in `.zeus/scripts/` with an index.
- **Reference tables.** `refs/` holds looked-up facts with checked dates and refresh periods: other plugins (`integrations.md`), best repos and people (`repos.md`), measured token costs (`costs.md`). Core rule 2: look up first, re-check only stale rows.
- **Own terse mode, always on.** `bolt` loads from the SessionStart hook at level `full` (`core/BOLT.md`); `/zeus:bolt lite|full|ultra|off` changes it and is remembered in `~/.zeus/bolt` or `.zeus/bolt`.
- **Read less.** `scripts/quiet.mjs` runs noisy commands, shows failure lines and the tail, keeps the full log in `.zeus/logs/`.
- **Other plugins.** `refs/integrations.md` maps caveman, Karpathy's guidelines, superpowers and others to Zeus's own version of each; `/zeus:audit` reports overlaps.
- **Zeus improves itself.** The Zeus repo keeps its own `.zeus/memory/`. `/zeus:improve log` records a lesson in `~/.zeus/feedback.md`; `/zeus:improve apply` turns lessons into tested PRs.
- Karpathy's coding rules folded into `skills/slop/code.md`.
- `lens` folded into `critic`. Overhead 1,165 tokens per request: 974 without the voice, about 190 for the always-on `bolt` rules.

## 0.5.0 (2026-12-20)

- **No slop.** Rules for code (C1 to C15), UI (U1 to U11) and prose (P1 to P9) in `skills/slop/`. `scripts/slop-scan.mjs` checks added lines or whole paths and fails on the detectable ones. Zeus runs it on its own docs in CI.
- **Google web guidance.** `skills/web/` covers Core Web Vitals (LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile), Search Essentials, spam policies, AI content guidance and WCAG 2.2 AA. `scripts/web-check.mjs` measures lab LCP and CLS, long tasks, SEO basics, tap targets, console errors, and runs axe-core when installed.
- **Think high, type low.** New micro models `architect` (opus, writes the spec), `coder` (haiku, builds one step with tests, stops when unclear) and `critic` (sonnet, reviews bugs, spec, slop and web rules). `checker` is folded into `critic`.
- **Overhead cut from ~1,600 to 989 tokens per request.** Only 4 skills are listed for the model; the rest start from a command or a rule. Shorter core rules and descriptions. `zeus-init.sh` writes `AGENTS.md` and leaves `CLAUDE.md` alone unless `--claude-md` is given.
- **Evals.** 5 cases per micro model in `micro-models/evals/`, with a runner. 30 of 30 pass.
- **Local micro models.** `ask.sh -t triage|commit|summarise` with tested prompts, and stdin input.
- **Memory.** `scripts/memory-check.sh` finds big, unlisted, dangling and duplicate entries. Compaction steps in `skills/memory`.
- **Audit.** `/zeus:audit` and `scripts/zeus-audit.mjs` estimate where a project's context tokens go.
- **Lean API example.** `examples/api-mcp/server.mjs`: three calls, no dependencies, runs as a CLI or an MCP server.
- **Other agents.** `gemini-extension.json` and `.codex-plugin/plugin.json` (untested on those tools).
- **CI.** Markdown lint, slop scan, slop, web check, API bridge and memory tests.

## 0.1.0 (2026-12-16)

- Scaffold: plugin manifest, core rules and SessionStart hook (sh and PowerShell), orchestrator and router, skills, commands, micro models, local model script, project templates, visual check, benchmark harness, CI.
