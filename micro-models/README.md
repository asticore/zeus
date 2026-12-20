# Micro models

Small, single-job models. Each one does one narrow task, returns a compact result, and keeps the main thread's context small.

Two kinds:

- `agents/`: hosted micro models, as Claude Code subagents. Each file pins a cheap model (`model: haiku`) and a short tool list. Zeus loads them through the plugin.
- `local/`: zero-paid-token micro models run on the user's machine (Ollama or similar). Called by script from T0/T1 steps.

## Starter set

| Name | Job | Model | Tools |
|------|-----|-------|-------|
| `architect` | Read code, write a build spec for coder | opus | read-only |
| `coder` | Build one spec step with its tests, run its check | haiku | edit |
| `critic` | Review a diff: bugs, spec, slop and web rules | sonnet (haiku for small diffs) | read-only |
| `scout` | Find code, read logs, return `path:line` table | haiku | read-only |
| `scribe` | Commit messages, changelogs, PR text, docs | haiku (T1 local option) | read-only |
| `sentinel` | Security review of a diff | sonnet | read-only |
| `lens` | Review screenshots against intent | haiku | read-only |

Evals: `node micro-models/evals/run.mjs <name>` runs 5 cases headless and prints pass/fail and cost.
Results are in `docs/BENCHMARKS.md`.

## Add one

1. Copy `TEMPLATE.md` to `agents/<name>.md`.
2. One job only. If the description needs "and", make two.
3. Write 5 cases in `evals/<name>.json`. Pick the lowest model that passes them.
4. Give the fewest tools that do the job. Read-only unless it must write.
5. Define the output format in the file. Compact, machine-readable when possible.
6. Add a row to `models/router.md`.
