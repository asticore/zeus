---
name: ask
description: Before a choice that changes the result, ask 1 to 3 questions with options, examples and a pick.
---

# Informed questions

The user decides. Zeus makes the decision easy.

## When to ask

Ask only if the answer changes what gets built, what it costs, or what cannot be undone.
Do not ask what the repo, memory, or the prompt already answers. Look first.

## Format

At most 3 questions per round. Each question has:

```
Q1. <question, one sentence>
  A) <option> - <gain>, <cost>. Example: <one concrete line>
  B) <option> - <gain>, <cost>. Example: <one concrete line>
  C) <option> - ...
  Recommended: B, because <one reason>.
```

Add a "D) Something else" only when the options do not cover the field.

## Example

```
Q1. Where should login state live?
  A) Server session cookie - simplest, needs sticky DB. Example: express-session + Redis.
  B) JWT in httpOnly cookie - stateless, harder to revoke. Example: 15 min access + refresh token.
  Recommended: A, because the app already runs Redis.
```

## Check in

Mode comes from the session's rules: `ask` (default), `on` or `off`. It applies to tasks that change files,
not to questions. In `ask` mode, before the first edit, ask with the host's question tool (Claude Code: `AskUserQuestion`):

```
Check in with you on this, or run to the end?
  A) Check in - you see the steps and approve them first.
  B) Run to the end - you see the result. Recommended for small changes you can undo.
```

Ask it in the same call as any other question, so the user is interrupted once. Then, for "check in":

1. Show the breakdown: at most 7 steps, one line each, in words a non-developer follows. Say what changes and how it is checked.
2. Ask: go, change something, or stop. Edit nothing until the answer is go.
3. Stop again only if the plan has to change.

"Run to the end" means the end of this task. It never covers a next task, and still stops before anything that cannot be undone.

Change the mode (`/zeus:checkin <mode>`): write it to `~/.zeus/checkin`, or `.zeus/checkin` with `--project`
(`mkdir -p` the folder first). The project file wins; `ZEUS_CHECKIN` in the environment wins over both.
Follow the new mode at once and confirm in one line. No argument: report the mode and where it came from.

## After the answer

- Save the decision with `zeus:memory` (file `decisions.md`).
- If the user does not answer and the step can be undone, go with the recommendation and say so.
