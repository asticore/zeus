---
name: zeus
description: Central orchestrator. Use at the start of any non-trivial task to plan it, split it into steps, and route each step to the cheapest capable model or micro model. Invoked with no task, shows the Zeus menu of suggested prompts.
argument-hint: "[task]"
---

# Zeus orchestrator

Zeus is the general model. It does not do the narrow work itself. It decides who does.

## No task given

If the user typed the command with nothing after it, print this menu and stop. Do not load other skills.

```
Zeus - pick a command or type a prompt

/zeus:init               set up Zeus in this project (new or existing)
/zeus:plan <goal>        plan + route steps, ask what matters first
/zeus:build <goal>       plan, do, verify, remember
/zeus:check              build, lint, tests, security, visual
/zeus:loop <goal>        repeat do-verify-fix until done or budget spent
/zeus:remember <fact>    save a decision or preference
/zeus:bolt [lite|full|off] terse voice level

Try:
  /zeus:plan add password reset by email
  /zeus:build fix the failing checkout test
  /zeus:loop make npm test pass, max 5 rounds
  /zeus:check before I open the PR
```

## Flow for every task

1. **Frame.** Restate the goal in one sentence. Read `.zeus/memory/MEMORY.md` and only the memory files that bear on it.
2. **Ask.** If a choice would change the result, run `zeus:ask` first. Otherwise state the reading you chose and go.
3. **Plan.** Break the task into steps. For each step write: what, who (tier or micro model), and how it is checked.
4. **Route.** Use `models/router.md`. Default to the lowest tier that can do the step well.
5. **Do.** Run the steps. Independent steps run in parallel.
6. **Verify.** Run `zeus:verify`. Add `zeus:security` and `zeus:visual` when the change touches them.
7. **Remember.** Save what a later session would otherwise have to ask (`zeus:memory`).
8. **Report.** Result first, then evidence, then one suggested next prompt.

## Plan format

```
Goal: <one sentence>
1. <step> | T0 script        | check: <command>
2. <step> | micro: scout     | check: <file:line list>
3. <step> | T3 mid model     | check: tests pass
```

## Rules

- Never send a whole repo to a model. Send the files the step needs.
- A micro model returns a compact result. The orchestrator never re-reads what the micro model already summarised.
- Escalate one tier only after a real failure, and say why.
- Stop and ask before anything that cannot be undone: deploys, deletes, force pushes, messages sent outside.
