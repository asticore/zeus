---
name: memory
description: Save or recall project memory in .zeus/memory/: decisions, preferences, traps that code and git do not show.
---

# Long-term memory

Memory lives in the project, in plain markdown, so any model and any tool can read it.

## Layout

```
.zeus/memory/
  MEMORY.md        index: one line per file, never facts
  decisions.md     what was decided, when, why
  preferences.md   how the user wants work done
  stack.md         tools, versions, commands that work
  gotchas.md       things that broke and why
  <subject>.md     one file per further subject
```

## Rules

- Read `MEMORY.md` first, then only files that bear on the task.
- One file per subject. Update in place. Keep each file under 4 KB; split when it grows.
- Each entry: date, fact, source. Example: `2026-12-16 Use pnpm, not npm. (user)`
- Save only what code and git history cannot tell a later session. A fixed bug is in git: do not log it.
- Never save secrets, tokens, keys, personal data, or anything the repo already records.
- When a fact is wrong, fix the line. Do not append a contradiction.
- Add a pointer line to `MEMORY.md` for every new file.

## Cheap recall

Use `grep -ril <term> .zeus/memory` (T0) before loading files into context.
