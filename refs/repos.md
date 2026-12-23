# Repos and people worth learning from

Checked 2026-12-21. What each shows, and where Zeus uses it. Add a row when you find a better source.

| Source | Idea | In Zeus |
|--------|------|---------|
| Andrej Karpathy, [LLM coding pitfalls](https://x.com/karpathy/status/2015883857489522876), packaged as [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) | Surface assumptions; minimum code; touch only what the task needs; turn tasks into checks | `skills/slop/code.md`, rule 0, `coder` rules |
| Andrej Karpathy, [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) (2026-04) | Knowledge is "compiled once and kept current, not re-derived on every query": an index with one line per page, an append-only log with `## [date] kind \| title` lines, periodic lint for stale or contradicting pages | `refs/INDEX.md`, `.zeus/memory/MEMORY.md`, `~/.zeus/feedback.md` log format, `memory-check.sh` |
| [caveman](https://github.com/JuliusBrussee/caveman) (Julius Brussee) | Say less (terse voice), read less (shrink tool output), keep written scripts, measure every claim | `bolt`, `--pick` in `api.mjs`, `skills/learn` scripts, `bench/` |
| [superpowers](https://github.com/obra/superpowers) (Jesse Vincent) | Skills as mandatory workflows; brainstorm, plan, test first, verify before "done" | `zeus:zeus` flow, `zeus:verify` |
| [anthropics/skills](https://github.com/anthropics/skills) and the [Agent Skills spec](https://agentskills.io) | A skill is a folder: `SKILL.md` plus scripts and references, loaded only when needed | Every `skills/` folder, progressive disclosure |
| Simon Willison, [too many MCPs](https://simonwillison.net/2025/Aug/22/too-many-mcps/) (2025-08) | A CLI the model already knows costs "close to zero" tokens; irrelevant context makes models worse | `skills/mcp-offload`, `skills/api` |
| Stefan Judis, [MCP vs CLI token efficiency](https://www.checklyhq.com/blog/mcp-vs-cli-token-efficiency/) (2026-07) | A skill description costs 30 to 50 tokens; write big output to disk and grep it | `disable-model-invocation`, `refs/costs.md` |
| Samir Amzani, [MCP eating your context](https://www.apideck.com/blog/mcp-server-eating-context-window-cli-alternative.md) (2026-03) | ~80-token prompt, then `--help` on demand; permissions built into the tool (read free, write asks, delete forced) | `api.mjs` `--help`, `--yes`, `--force` |
| Mario Zechner, [pi](https://github.com/badlogic/pi-mono) | A minimal agent harness: few built-in tools, extend with skills and scripts | Small core, scripts first |
| [ruflo](https://github.com/ruvnet/ruflo) (ruvnet), checked 2026-12-23 | A fixed team per kind of task, work in dependency waves, one owner per file. Left out: 98 always-available agents, MCP server, daemon, vector database, swarm consensus | `models/crews.md`, `micro-models/SPECIALIST.md` |
| [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Curated list of skills, hooks, commands and plugins | Where to look before building a new skill |
