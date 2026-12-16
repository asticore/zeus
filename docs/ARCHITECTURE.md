# Architecture

## Idea

One general model decides. Many micro models do. Scripts do whatever needs no model at all.

```
user prompt
   |
   v
core/ZEUS.md (always on, ~25 lines)  ->  /zeus menu or skill zeus (orchestrator)
   |
   |-- ask     questions with options before choices that matter
   |-- memory  .zeus/memory/ read at start, written as facts are learned
   |
   v
plan: steps, each with a tier and a check
   |
   +--> T0 scripts / CLIs     (tests, lint, grep, visual-check.mjs, API scripts)
   +--> T1 local micro model  (micro-models/local, Ollama)
   +--> T2/T3 micro models    (micro-models/agents: scout, scribe, checker, sentinel, lens)
   +--> T3/T4 main model      (features, plans, decisions)
   |
   v
verify (build, lint, tests) + security + visual  ->  report + next prompt suggestion
```

## Token budget design

| Piece | Loaded when | Cost |
|-------|-------------|------|
| `core/ZEUS.md` + skill and micro model listings | every request | ~1,600 tokens (measured) |
| Memory index | every session start, if present | capped at 60 lines |
| Skill bodies | only when invoked or matched | 300 to 700 tokens each |
| Micro model prompts | only inside their own subagent context | 0 in main thread |
| MCP schemas | only where the project registers them | moved behind micro models where possible |

## Why markdown and plain files

- Works in any agent that reads files: Claude Code, Cursor, Codex, Gemini CLI.
- Memory is diffable, reviewable and committed with the code.
- No server, no database, no install beyond copying files.

## Extension points

- New micro model: `micro-models/TEMPLATE.md`.
- New skill: `skills/<name>/SKILL.md`, one job, specific description.
- New provider or model: `models/registry.yaml`, then a row in `models/router.md`.
