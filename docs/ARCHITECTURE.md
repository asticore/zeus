# Architecture

## Idea

One general model decides. Many micro models do. Scripts do whatever needs no model at all.

```
user prompt
   |
   v
core/ZEUS.md + CHECKIN.md + NEXT.md + BOLT.md (always on)  ->  /zeus (cheapest model): does it, or picks a skill or flow.md
   |
   |-- brief   goal, every ask, done when, missing: before any edit
   |-- ask     questions with options before choices that matter, and the check-in question
   |-- research  web, docs, YouTube for missing or stale facts, saved in .zeus/refs/
   |-- memory  .zeus/memory/ read at start, written as facts are learned
   |
   v
plan: steps, each with a tier and a check
   |
   +--> T0 scripts / CLIs     (tests, lint, grep, slop-scan.mjs, web-check.mjs, visual-check.mjs, API scripts)
   +--> T1 local micro model  (micro-models/local, Ollama)
   +--> T2/T3 micro models    (micro-models/agents: architect, coder, critic, scout)
   +--> T3/T4 main model      (features, plans, decisions)
   |
   v
verify (build, lint, tests, slop scan, diff vs brief) + security + visual + web  ->  report + "Next time:" tip
```

## Think high, type low

On changes where a crew pays (`models/crews.md`), the strong model plans and judges and the cheap model types:

```
architect (opus)  ->  spec: files, signatures, steps, tests, checks, risks
coder (haiku)     ->  one step at a time, runs its check, returns "blocked" instead of guessing
T0                ->  tests, lint, slop-scan.mjs, web-check.mjs
critic (sonnet)   ->  bugs, then diff vs spec, slop and web rules
```

The main thread keeps the spec and one-line results, never file dumps. Below the threshold the handoff costs more than it saves, so the main thread does the work itself.

## Token budget design

| Piece | Loaded when | Cost |
|-------|-------------|------|
| `core/ZEUS.md`, `core/CHECKIN.md`, `core/NEXT.md`, `core/BOLT.md`, 4 listed skills, 4 micro model listings | every request | about 1,100 tokens (measured, `bench/overhead.sh`) |
| Other skills (`disable-model-invocation: true`) | only when a slash command or rule opens them | ~90 tokens for all of them |
| Memory index | every session start, if present | capped at 60 lines |
| Skill bodies | only when invoked or matched | 300 to 700 tokens each |
| Micro model prompts | only inside their own subagent context | 0 in main thread |
| MCP schemas | only where the project registers them | moved behind micro models where possible |

## Look up, save, improve

```
refs/ + .zeus/ indexes   facts with checked dates: read first, re-check only stale rows
.zeus/apis/*.json        saved APIs, run by scripts/api.mjs (0 tokens until called)
.zeus/scripts/, skills   procedures done twice, saved once
~/.zeus/feedback.md      lessons from use  ->  /zeus:improve apply  ->  PR to Zeus  ->  Zeus .zeus/memory/
```

## Why markdown and plain files

- Works in any agent that reads files: Claude Code, Cursor, Codex, Gemini CLI.
- Memory is diffable, reviewable and committed with the code.
- No server, no database, no install beyond copying files.

## Extension points

- New micro model: `micro-models/TEMPLATE.md`.
- New skill: `skills/<name>/SKILL.md`, one job, specific description.
- New provider or model: `models/registry.yaml`, then a row in `models/router.md`.
