---
name: learn
description: Save a repeated procedure as a skill, or a script you wrote as a reusable tool, so it is never rebuilt.
argument-hint: "[what to save]"
disable-model-invocation: true
---

# Learn: save skills and scripts

The second time you do the same multi-step job, save it. Next time it costs one line to find
and no tokens to rethink. Zeus rule 3 points here.

## What to save, where

| You did | Save as | Where |
|---------|---------|-------|
| The same steps twice (release, add an endpoint, triage a bug) | Skill | `.claude/skills/<name>/SKILL.md` (this project), `~/.claude/skills/<name>/` (every project) |
| A script you wrote to check, convert or fetch something | Script | `.zeus/scripts/<name>.<ext>`, with a row in `.zeus/scripts/INDEX.md` |
| A call to a web API | API spec | `.zeus/apis/<name>.json` (see `skills/api/SKILL.md`) |
| A fact, decision or trap | Memory | `.zeus/memory/` (see `skills/memory/SKILL.md`) |
| Something every Zeus user needs | Zeus change | log it for `/zeus:improve` |

## Save a skill

1. Check it does not exist: `ls .claude/skills ~/.claude/skills`, and the plugins' skills.
2. Name it for the job, kebab-case: `release-npm`, not `helper`.
3. Write `SKILL.md`: front matter with `name` and a `description` that says when to use it in one
   sentence, then the steps exactly as they worked, with the real commands and checks.
4. Add `disable-model-invocation: true` unless the model should pick it on its own most days.
   Every listed skill costs tokens on every request; a hidden one costs nothing until run.
5. Long reference material goes in a second file next to `SKILL.md`, linked from it.
6. Run it once from the slash command to prove the steps work.

## Save a script

1. Put it in `.zeus/scripts/` with a usage line at the top and no hardcoded secrets.
2. Add a row to `.zeus/scripts/INDEX.md`: `| name | what it does | how to run |`.
3. Before writing a new script, read that index. Reuse beats rewrite.

## Rules

- Save what worked, not what you hoped would work. Run it before saving.
- No secrets, tokens or personal data in a skill, script or spec.
- Caveman's Blocks also keeps scripts. If it is on, let it, and still list them in `INDEX.md`.
