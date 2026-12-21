# Router: what to send to which model

The general model (the orchestrator, `skills/zeus`) reads this table to route each step.
Rule: lowest tier that does the step well. Escalate one tier only after a real failure.

## Tiers

| Tier | What | Cost | Use for |
|------|------|------|---------|
| T0 | No model: script, CLI, grep, test runner | 0 tokens | Search, format, lint, run tests, count, rename, fetch API data |
| T1 | Local micro model (Ollama, llama.cpp) | 0 paid tokens | Classify, label, short summaries, commit messages, regex, simple extraction |
| T2 | Small hosted model (e.g. Haiku class) | low | Locate code, read logs, simple edits, screenshot review, docs |
| T3 | Mid model (e.g. Sonnet class) | medium | Features, refactors, tests, security review, most coding |
| T4 | Top model (e.g. Opus class) | high | Architecture, hard bugs, plans across many files, final decisions |

Model names change. Keep current names and prices in `models/registry.yaml`, not here.

## Task to route

| Task | Route |
|------|-------|
| Find where X is defined / used | T0 `grep`, then micro `scout` (T2) if needed |
| Run tests, lint, build | T0 |
| Read a long log or stack trace | micro `scout` (T2) returns the decisive lines |
| Commit message, changelog, PR text | micro `scribe` (T1 or T2) |
| One or two file edit, clear scope | T2 or T3 |
| New feature, multi-file change | T3 |
| Diff review for bugs | micro `checker` (T2), escalate to T3 on high-risk code |
| Security review | T0 scanners, then micro `sentinel` (T3) |
| Screenshot / UI review | T0 `visual-check.mjs`, then micro `lens` (T2) |
| Plan, architecture, unclear bug after 2 tries | T4 |
| Talking to the user, decisions | main thread (whatever model runs it) |

## Signals to escalate

- Two failed attempts on the same step.
- Change touches auth, payments, data deletion or migrations.
- More than 5 files or a public API changes.

## Signals to go down

- Output is mechanical (format, rename, boilerplate).
- The step has a T0 check that proves it right.
