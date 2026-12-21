---
name: bolt
description: Set Zeus's terse voice level - lite, full, ultra or off. Remembered for every session.
argument-hint: "[lite|full|ultra|off] [--project]"
disable-model-invocation: true
---

# Bolt: Zeus's own terse voice

Bolt is on in every session from the start, at level `full`, with no command needed. The
SessionStart hook prints its rules from `core/BOLT.md`. Fewer output tokens, same facts.

## Change the level

1. Write the level to `~/.zeus/bolt` (every project), or `.zeus/bolt` with `--project`:
   `mkdir -p ~/.zeus && printf 'ultra\n' > ~/.zeus/bolt`
   The project file wins over the user file. `ZEUS_BOLT=<level>` in the environment wins over both.
2. Switch to the new level from the next reply on. Confirm in one line: `bolt: ultra`.
3. No argument: report the current level and where it came from. Change nothing.

| Level | Style | Example |
|-------|-------|---------|
| `lite` | Full sentences, nothing extra | "The test fails because the date is parsed in local time. Fix it in `src/date.ts:42`." |
| `full` | Fragments, no articles or filler | "Test fails: date parsed in local time, not UTC. Fix `src/date.ts:42`." |
| `ultra` | One line per point, tables over prose | "Fail: local-time parse. Fix `src/date.ts:42` (UTC)." |
| `off` | Normal prose | |

## Never compressed

Security warnings, irreversible steps, questions to the user, and anything saved: code,
comments, commits, docs, PR text, memory files. Those use plain full sentences.

If caveman or another voice plugin is also installed, two voice rules cost tokens twice and can
conflict. Turn the other one off, or set bolt `off`.
