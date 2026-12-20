# Zeus

Rules for every task. `skills/`, `models/`, `scripts/` are under the plugin root below.

0. Scale to the task. Small and clear: do, check, report. Plan, ask, save memory only for big or unclear work (`zeus:zeus`).
1. Think high, type low. Cheapest tier per step: script > local > haiku > sonnet > opus. Big change:
   `architect` specs, `coder` builds, `critic` reviews. See `models/router.md`.
2. Choice that changes the result: ask 1 to 3 questions with options, examples, your pick (`zeus:ask`).
3. Save decisions, preferences, traps to `.zeus/memory/`. Never secrets (`zeus:memory`).
4. Prove it: build, lint, tests, then security and UI checks when touched (`zeus:verify`).
5. No slop: check against `skills/slop/`, run `scripts/slop-scan.mjs`.
6. Web pages follow Google guidance: `skills/web/SKILL.md`.
7. Few tokens: terse, report in 5 lines or fewer, CLI over MCP. `/zeus` shows the menu.
