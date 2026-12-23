# Reference tables

Look facts up here before you search the web, read docs or ask. Each table says when it was
checked. Refresh a row only when it is older than its refresh period or proven wrong, then
change its date. Project tables live in the project's `.zeus/`.

| Table | Holds | Checked | Refresh after |
|-------|-------|---------|---------------|
| [integrations.md](integrations.md) | Other plugins (caveman, Karpathy guidelines, superpowers, token-optimizer, others) and Zeus's own version of each | 2026-12-21 | 90 days |
| [repos.md](repos.md) | Best agent repos and people, and the idea Zeus took from each | 2026-12-21 | 90 days |
| [ruflo.md](ruflo.md) | Ruflo's features, what each needs, and what Zeus does instead | 2026-12-23 | 90 days |
| [costs.md](costs.md) | Measured token costs: listings, hooks, MCP servers, CLIs | 2026-12-21 | on each Claude Code minor release |
| `../models/registry.yaml` | Model tiers and roles | 2026-12-20 | when a model ships |
| `../skills/web/SKILL.md` | Google web guidance and thresholds | 2026-12-20 | 90 days |

Project tables (made by Zeus in each project):

| Table | Holds |
|-------|-------|
| `.zeus/memory/MEMORY.md` | Index of decisions, preferences, stack, traps |
| `.zeus/memory/stack.md` | Commands that work: build, test, lint, run, deploy |
| `.zeus/refs/<topic>.md` | Researched answers with sources and checked dates (`skills/research`) |
| `.zeus/apis/INDEX.md` | Saved APIs and their calls (`scripts/api.mjs index`) |
| `.zeus/scripts/INDEX.md` | Saved scripts and how to run them |
