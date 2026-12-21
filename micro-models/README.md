# Micro models

Small, single-job models. Each one does one narrow task, returns a compact result, and keeps the main thread's context small.

Two kinds:

- `agents/`: hosted micro models, as Claude Code subagents. Each file pins a cheap model (`model: haiku`) and a short tool list. Zeus loads them through the plugin.
- `local/`: zero-paid-token micro models run on the user's machine (Ollama or similar). Called by script from T0/T1 steps.

## Starter set

| Name | Job | Tier | Tools |
|------|-----|------|-------|
| `scout` | Find code, read logs, return `path:line` table | T2 | read-only |
| `scribe` | Commit messages, changelogs, PR text, docs | T2 (T1 local option) | read-only |
| `checker` | Review a diff for bugs, one line per finding | T2 | read-only |
| `sentinel` | Security review of a diff | T3 | read-only |
| `lens` | Review screenshots against intent | T2 | read-only |

## Add one

1. Copy `TEMPLATE.md` to `agents/<name>.md`.
2. One job only. If the description needs "and", make two.
3. Pick the lowest model that passes 5 real examples.
4. Give the fewest tools that do the job. Read-only unless it must write.
5. Define the output format in the file. Compact, machine-readable when possible.
6. Add a row to `models/router.md`.
