---
name: loop
description: Run a task in a bounded loop - do, verify, fix, repeat until a stop condition. Use for "keep going until tests pass", batch work over many files, or recurring checks.
---

# Loop

## Required before starting

- **Goal:** what done looks like, as a check that can run. Example: `npm test` exits 0.
- **Budget:** max rounds (default 5) and max files touched.
- **Stop:** goal met, budget spent, same failure twice, or anything that needs the user's decision.

## Each round

1. Do the smallest step toward the goal (cheapest tier).
2. Run the check.
3. Log one line: `round 2/5: 3 tests fail -> 1 fail (fixed null in parser.ts:88)`.
4. Same failure twice: stop and ask with options (`zeus:ask`).

## End

Report rounds used, final check output, what is left. Save gotchas to memory.

## Recurring

For timed loops in Claude Code use the built-in `/loop <interval> <prompt>`. Zeus supplies the prompt and the stop rule.
