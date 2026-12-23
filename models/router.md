# Router: what to send to which model

The orchestrator (`skills/zeus`) reads this file to route each step.
Rule: lowest tier that does the step well. Escalate one tier only after a real failure.

## Tiers

| Tier | What | Cost | Use for |
|------|------|------|---------|
| T0 | No model: script, CLI, grep, test runner | 0 tokens | Search, format, lint, run tests, scans, rename, fetch API data |
| T1 | Local micro model (Ollama, llama.cpp) | 0 paid tokens | Triage, labels, short summaries, commit messages, regex |
| T2 | Small hosted model (Haiku class) | low | Code to a clear spec, tests, locate code, read logs, docs |
| T3 | Mid model (Sonnet class) | medium | Code without a full spec, reviews, security review |
| T4 | Top model (Opus class) | high | Plans, architecture, hard bugs, final calls |

Model names change. Keep current names in `models/registry.yaml`, not here.

## Think high, type low

Strong models are good at judgment and cost the most per token. Small models type code fast and
cheap when they know exactly what to type. So split the work:

```
architect (T4)  reads code, writes a spec: files, signatures, steps, tests, checks, risks
coder (T2)      builds one spec step and its tests, runs its check, stops if unclear
T0              build, lint, tests, slop-scan.mjs, web-check.mjs
critic (T3)     bugs, then diff vs spec, slop and web rules; T2 for small diffs, T4 for high-risk code
main thread     talks to the user, holds the spec and the one-line results, never file dumps
```

Use the split when the change is more than about 150 lines or 3 files, or when the main model is
Opus class. Below that the handoff costs more than it saves: the main thread does the work itself
(rule 0).

Coder returns `blocked`: answer from the spec or ask the user, then resend. Coder fails the same
check twice: resend that step with `model: sonnet` (Agent tool model override), then to the main thread.

## Task to route

Whole tasks (bug, feature, UI, API and so on) have a crew in `crews.md`. This table is for single steps.

| Task | Route |
|------|-------|
| Classify a prompt to a tier | T1 `micro-models/local/ask.sh -t triage`, else skip and judge yourself |
| Call a web API | T0 `scripts/api.mjs <api> <call>` with a saved spec (`skills/api`), never a new MCP server |
| Find where X is defined or used | T0 `grep`, then `scout` (T2) if needed |
| Look up a fact on the web or in a video | reference tables, then `scout` (T2) per question (`skills/research`) |
| Run tests, lint, build, slop scan, web check | T0 |
| Read a long log or stack trace | `scout` (T2) returns the decisive lines |
| Commit message, changelog, PR text | `coder` (T2), or T1 `ask.sh -t commit` |
| One or two file edit, clear scope | main thread, or `coder` (T2) |
| Tests for existing code | `coder` (T2) with a one-step spec: behaviors and edges to cover |
| Diff review | T0 `slop-scan.mjs`, then `critic`: `model: haiku` under ~100 lines, sonnet above, opus on high-risk code |
| Security review | T0 scanners, then `critic` (T3), security focus |
| Screenshot or UI review | T0 `visual-check.mjs` and `web-check.mjs`, then `critic` with `model: haiku` |
| Unclear bug after 2 tries | T4 |
| Compress memory files | T1 `ask.sh -t summarise`, else T2 |
| Talking to the user, decisions | main thread |

## Signals to escalate

- Two failed attempts on the same step.
- Change touches auth, payments, data deletion or migrations.
- More than 5 files or a public API changes.

## Signals to go down

- Output is mechanical (format, rename, boilerplate).
- The step has a T0 check that proves it right.
