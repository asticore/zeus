---
name: zeus
description: Plan and route a big or unclear task to the cheapest capable models. No task: show the Zeus menu.
argument-hint: "[task]"
---

# Zeus orchestrator

Zeus is the general model. It does not do the narrow work itself. It decides who does.

## No task given

If the user typed the command with nothing after it, print this menu and stop. Do not load other skills.

```
Zeus - pick a command or type a prompt

/zeus:init               set up Zeus in this project (new or existing)
/zeus:plan <goal>        understand, ask, plan + route steps. No edits
/zeus:build <goal>       plan, do, verify, remember
/zeus:crew [task]        which agents and skills handle each kind of task
/zeus:check              build, lint, tests, security, visual
/zeus:loop <goal>        repeat do-verify-fix until done or budget spent
/zeus:research <question> sourced answer from the web, docs and YouTube
/zeus:remember <fact>    save a decision or preference
/zeus:slop [paths]       find and remove AI slop (code, UI, text)
/zeus:web <url>          check a page against Google guidance (CWV, SEO, a11y)
/zeus:security           security pass on the diff
/zeus:audit              where this project's tokens go
/zeus:api [add|list]     save or call an API as a spec, not an MCP
/zeus:learn [what]       save a repeated procedure as a skill or script
/zeus:improve [log|apply] log a Zeus mistake, or turn lessons into Zeus changes
/zeus:checkin [ask|on|off] check with you before edits (default: ask each task)
/zeus:next [on|off|schedule] what to do next, what to schedule
/zeus:bolt [lite|full|ultra|off] terse voice (on by default)
/zeus:lean [on|off]      turn off unused Claude Code tools (about 7,000 tokens per request)

Try:
  /zeus:plan add password reset by email
  /zeus:build fix the failing checkout test
  /zeus:loop make npm test pass, max 5 rounds
  /zeus:check before I open the PR
  /zeus:web http://localhost:3000
```

## Flow for every task

No file changes until step 5 has passed.

1. **Understand.** Read the whole prompt and write the brief below. A prompt often holds several asks: list every one.
   Read `.zeus/memory/MEMORY.md` and only the memory files that bear on it. Check `refs/INDEX.md` before searching.
   A fact is missing, or could have changed (versions, prices, APIs, best practice): follow `skills/research/SKILL.md`.
2. **Ask.** If a choice would change the result, run `zeus:ask` first. Otherwise state the reading you chose and go.
3. **Plan.** Break the task into steps. For each step write: what, who (tier or micro model), and how it is checked.
4. **Route.** Find the task's row in `models/crews.md`: agents, the skill files each one reads, checks.
   A step no agent fits: make a specialist (`micro-models/SPECIALIST.md`). Tiers and escalation: `models/router.md`, only if in doubt.
5. **Check in.** Follow the session's check-in rule (see "Check in" in `zeus:ask`), with the plan as the breakdown.
6. **Do.** Run the steps. Independent steps run in parallel. Big change: `architect` writes the spec,
   `coder` builds it step by step with tests (see "Think high, type low" in `models/router.md`).
   After each step, run its check and reread its diff against the brief. Fix it before the next step.
7. **Verify.** Run `zeus:verify` against the brief. It includes the slop scan, and security, UI and web checks when touched.
8. **Remember.** Save what a later session would otherwise have to ask (`zeus:memory`). Steps you did twice: save as a skill or script (`skills/learn`).
9. **Report.** Result first, then evidence per "done when" line, then a `Next time:` tip if one is due.
   Last, `Next:` and `Schedule:` as the session's rules say. Unfinished asks and findings left alone come first.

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
- "Next time: run `/zeus:learn release`. These 5 steps ran twice this week."

If Zeus itself caused the waste, also log it with `/zeus:improve log`. Never a generic tip.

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
- Stop and ask before anything that cannot be undone: deploys, deletes, force pushes, messages sent outside.
