# Make a specialist

For a step no crew member fits. A specialist is a prompt file, not a listed agent, so it costs no tokens until it runs.

## Make one only when all three hold

1. The step needs know-how that `scout`, `architect`, `coder` and `critic` lack even with a skill file (a payment provider, a game engine, a legacy format).
2. It would read or write enough to crowd the main thread: about 5 files or more.
3. Its result has a check.

Otherwise give an existing agent the right skill file. At most 3 specialists per task.

## Write it

Save as `.zeus/agents/<name>.md` in the project:

```
---
name: stripe-webhooks
description: Checks Stripe webhook handlers for signature, replay and ordering faults.
kinds: api, security
type: Explore
model: sonnet
---

One job: <job>.
Know: <the 3 to 8 facts that make it a specialist, each with a source or path>
Return: <exact compact format, max 15 rows>
Refuse: anything outside the job.
```

- `type`: `Explore` when it only reads, `general-purpose` when it must edit.
- `model`: the lowest that can do it. Start at haiku for finding, sonnet for judging or writing.
- `kinds`: the rows of `models/crews.md` it joins next time.
- No secrets. Facts must be checked (`skills/research/SKILL.md`), not remembered.

## Run it

Agent tool with that `type` and `model`. Prompt: `Read .zeus/agents/<name>.md and follow it. Task: <task>. Files: <paths>.`

A specialist does not start agents of its own. If it needs more help it returns what is missing, and the main thread decides.

## Keep or drop

Its check passed: keep the file. It added nothing over an existing agent: delete it.
