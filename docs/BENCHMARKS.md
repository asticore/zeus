# Benchmarks

Zeus claims to save tokens. This file holds the numbers, good or bad.

## How to run

```
node bench/run.mjs --model haiku --runs 3 --tag v1
```

Each task in `bench/tasks.json` runs in a fresh copy of `bench/fixture/` twice: plain Claude Code (`base`) and Claude Code with the Zeus plugin and `zeus-init.sh` applied (`zeus`). User settings and other plugins are skipped (`--setting-sources project`), so Zeus is the only difference. Rows go to `bench/results/`. It spends real tokens.

## 2026-12-16, Claude Code 2.1.348, Haiku, 3 runs per task

All 30 runs passed their checks in both rounds. Cost is the mean per task.

| task | base | Zeus v0 | Zeus v1 |
|------|------|---------|---------|
| bugfix | $0.0031 | $0.0055 | $0.0040 |
| feature | $0.0033 | $0.0045 | $0.0046 |
| explain | $0.0016 | $0.0023 | $0.0021 |
| review | $0.0020 | $0.0029 | $0.0026 |
| commit | $0.0017 | $0.0025 | $0.0023 |
| **total vs base** | | **+52%** | **+36%** |

- **v0** (first scaffold): Zeus read every memory file, logged fixed bugs to memory, and wrote long reports. Twice the output tokens on bugfix.
- **v1**: rule 0 "scale to the task" (small tasks skip plan, questions and memory writes), save to memory only what git cannot show, reports in 5 lines or fewer, shorter skill descriptions. Output tokens now close to base, except `feature`.

## What the numbers say

- Zeus adds a fixed **~2,100 tokens per request**: ~1,600 from the plugin (rules, skill and micro model listings) and ~400 from the project block and memory index. Measured with a one-word prompt: base 21,761, Zeus 23,865.
- On small tasks that overhead is most of the cost, so Zeus costs more. These five tasks are small on purpose: they are the worst case.
- Zeus should save tokens where routing matters: long tasks, many files, log reading and review done by micro models instead of the main model. The harness has no such task yet (see `TASKS.md`, v0.3).
- Haiku runs both arms here. On a top-tier main model, moving work to Haiku-class micro models is where savings should show. That still needs measuring.

## Next measurements

1. Add 2 large tasks (multi-file feature, log triage over a 5,000-line log).
2. Run with `--model sonnet` and `--model opus` as the main model.
3. Cut the fixed overhead: fewer always-listed skills, shorter rules.
