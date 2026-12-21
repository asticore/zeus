---
name: improve
description: Turn logged Zeus mistakes and lessons into changes to Zeus itself - rules, slop patterns, evals, reference tables.
argument-hint: "[log <lesson> | apply]"
disable-model-invocation: true
---

# Improve Zeus

Zeus learns from use. Lessons go to one log; `apply` turns them into tested changes to the Zeus repo.

## Log a lesson (`/zeus:improve log <lesson>`)

When Zeus routed badly, missed slop, asked a needless question, or a reference table was wrong,
append one line to `~/.zeus/feedback.md` (create it if missing):

```
## [2026-12-21] route | critic on haiku missed a race in a 40-line diff (project: shop-api)
```

Kinds: `route`, `slop`, `web`, `ask`, `memory`, `ref`, `api`, `skill`, `cost`, `other`.
One line each. No code, no secrets, no customer data. `grep "^## \[" ~/.zeus/feedback.md` lists them.

## Apply (`/zeus:improve apply`)

Run this in a clone of the Zeus repo (`git clone https://github.com/asticore/zeus`).

1. Read `~/.zeus/feedback.md` and the repo's `.zeus/memory/` (decisions Zeus already made).
2. Group lessons by kind. For each group pick the smallest fix:
   - slop missed: a regex in `scripts/slop-scan.mjs` plus a fixture line in `tests/fixtures/slop/`
   - route or quality: a rule in `models/router.md` or the micro model's file, plus an eval case
   - stale fact: the row in `refs/` with a new `checked` date
   - always-on rule: `core/ZEUS.md`, only if it pays for its tokens on every request
3. Run the tests and `sh bench/overhead.sh` when a listed file changed. Overhead must not grow
   without a reason in the PR.
4. Move applied lines from `feedback.md` to `.zeus/memory/decisions.md` in the Zeus repo, with the PR link.
5. Open a PR. Never push to `main`.
