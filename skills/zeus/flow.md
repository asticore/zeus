# Zeus flow for a big or unclear task

No file changes until step 5 has passed.

0. **Small model?** If the user typed `/zeus`, this turn runs on the cheapest model: do not judge hard things yourself.
   Ask the check-in question, then hand the whole task to **one** `general-purpose` agent on sonnet. Run it in the foreground
   (`run_in_background: false`): a background answer wakes the costlier session model. Tell it: the user's own words in full, the
   paths, the skill files from the crew row, "write the tests, run the checks, reread your diff, return at most 15 lines: result,
   choices made, problems seen, questions. Do only this task; report other work, do not start it". Do not redo or reread its work: run the tests once and report. Skip steps 1 to 6.
   Use the crew (steps 1 to 9) only when `models/crews.md` says it pays. Then the first agent gets the user's own words, and its
   open questions go to the user. One agent failed twice: opus.
1. **Understand.** Read the whole prompt and write the brief below. A prompt often holds several asks: list every one.
   Read `.zeus/memory/MEMORY.md` and only the memory files that bear on it. Check `refs/INDEX.md` before searching.
   A fact is missing, or could have changed (versions, prices, APIs, best practice): follow `skills/research/SKILL.md`.
2. **Ask.** If a choice would change the result, run `zeus:ask` first. Otherwise state the reading you chose and go.
3. **Plan.** Break the task into steps. For each step write: what, who (tier or micro model), and how it is checked.
   New project, or work that must store data and no `Database:` line in `stack.md`: follow `skills/database/SKILL.md`.
4. **Route.** Find the task's row in `models/crews.md`: agents, the skill files each one reads, checks.
   A step no agent fits: make a specialist (`micro-models/SPECIALIST.md`). Tiers and escalation: `models/router.md`, only if in doubt.
5. **Check in.** Follow the session's check-in rule (see "Check in" in `zeus:ask`), with the plan as the breakdown.
6. **Do.** Run the steps. Independent steps run in parallel. Big change: `architect` writes the spec,
   `coder` builds it step by step with tests (see "Think high, type low" in `models/router.md`).
   After each step, run its check and reread its diff against the brief. Fix it before the next step.
7. **Verify.** Run `zeus:verify` against the brief. It includes the slop scan, and security, UI and web checks when touched.
8. **Remember.** Save what a later session would otherwise have to ask (`zeus:memory`). Steps you did twice: save as a skill or script (`skills/learn`).
9. **Report.** Result first, then evidence per "done when" line, then a `Next time:` tip if one is due.
   Last, `Next:` and `Schedule:` as the session's rules say. These are only for new work the user has not asked for.
   An unfinished ask is not a `Next:` item: finish it, or report it as open with the reason. Then stop.

## Brief

```
Goal: <one sentence>
Asks: 1. <ask> 2. <ask>
Done when: <checks that can run, or things the user can see>
Assumed: <the reading chosen where the prompt was open, or "nothing">
Missing: <fact to research or question to ask, or "nothing">
```

## Next time tip

Only when the task wasted 3 or more tool calls: name what cost them and the one change that avoids it. Otherwise no tip. Examples:

- "Next time: name the file (`src/cart.js`) in the prompt. Finding it took 6 of 9 tool calls."
- "Next time: run `/zeus save release as a skill`. These 5 steps ran twice this week."

If Zeus itself caused the waste, also log it (`skills/improve`). Never a generic tip.

## Plan format

```
Goal: <one sentence>
1. <step> | T0 script        | check: <command>
2. <step> | architect (T4)   | check: spec names real files
3. <step> | coder (T2)       | check: tests pass
4. <step> | critic (T3)      | check: verdict ship
```

## Rules

- Never send a whole repo to a model. Send the files the step needs.
- A micro model returns a compact result. The orchestrator never re-reads what the micro model already summarised.
- Escalate one tier only after a real failure, and say why.
- The brief's asks are the whole job. New work found on the way goes in the report, not in the plan. This holds for every agent too.
- Stop and ask before anything that cannot be undone: deploys, deletes, force pushes, messages sent outside.
