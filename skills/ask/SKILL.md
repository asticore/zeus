---
name: ask
description: Ask informed clarifying questions with options, examples and a recommendation before a choice that changes the result. Use when a prompt is ambiguous, or when picking between designs, tools, scopes or trade-offs.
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

## After the answer

- Save the decision with `zeus:memory` (file `decisions.md`).
- If the user does not answer and the step can be undone, go with the recommendation and say so.
