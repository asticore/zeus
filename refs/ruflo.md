# Ruflo's features and what Zeus does instead

Checked 2026-12-23 against [ruflo](https://github.com/ruvnet/ruflo) `497369c`. Read this before adding anything from it.

| In Ruflo | Needs | In Zeus |
|----------|-------|---------|
| Vector memory, memory search | Its MCP server and database | `skills/memory`, `skills/database` (`templates/memory.sql`, text search) |
| Goals over many sessions, saved sessions | Database | `now.md` in `skills/memory` |
| Swarms, set teams | MCP server | `models/crews.md` |
| 98 agents | Listed on every request | `micro-models/SPECIALIST.md`: made when needed |
| Consensus voting | MCP server | `skills/panel`: three independent opinions |
| Background workers, loops | Daemon | `skills/next` (schedules), `skills/loop` |
| Model router | MCP server | `/zeus` starts on the cheapest model, then `models/crews.md` |
| Test gaps, test-first, test repair | Skills | `skills/tests` |
| Database migrations | Skills | `skills/database`, step 5 |
| Dependency and security scans, personal data checks | Skills, MCP | `skills/security` |
| Browser tests, screenshot diffs | Playwright, MCP | `skills/visual`, `skills/web` |
| Decision records | Database | `decisions.md` in `skills/memory` |
| Deep research | MCP server | `skills/research` |
| Cost reports | Its own logs | `skills/audit`, and Claude Code's `/usage` |

Left out, because they are products and not skills: federation between machines, the console and terminal apps, trading, market data,
music, device fleets, WASM agents, and neural training.
