---
name: memory
description: Save, recall or compact short-term and long-term memory, for this project, another one or every project.
allowed-tools: Read
---

# Memory

Plain markdown, so any model and any tool can read it.

## Where to save

| The user says | Place |
|---------------|-------|
| Nothing about where | This project: `.zeus/memory/` |
| Another project, by name or path | `<that project>/.zeus/memory/`. Name only: look beside this project; two or none match, ask |
| "Always", "every project", "about me" | `~/.zeus/memory/` (listed at the start of every session) |
| A file ("add to NOTES.md") | That file: append under the heading that fits, in its style. Change nothing else |

Folder missing: copy it from `<plugin-root>/templates/project/.zeus/memory/`. For another project, that is all you create there.

## Short-term or long-term

| | Short-term | Long-term |
|-|------------|-----------|
| For | The task in hand: done, next, blocked, what was tried | Facts still true next month |
| File | `now.md`, at most 20 lines | `decisions.md`, `preferences.md`, `stack.md`, `gotchas.md`, `<subject>.md` |
| Ends | Task done, or 7 days old | When it is wrong |
| Git | Ignored: it is yours | Committed with the project |

"For now", "today", "I am in the middle of": short-term. "Always", "we decided", "never": long-term. Unclear: long-term, and say so.

- Before stopping with work unfinished, write `now.md`: goal, done, next step, blockers, branch.
- "What was I doing": read `now.md`, then `git status -sb`.
- Task done: move what lasts to a long-term file, delete the rest of `now.md`.
- First use in an older project: add `- now.md: work in hand, short-term` to `MEMORY.md`, and `.zeus/memory/now.md` to `.gitignore`.

## Rules

- `MEMORY.md` is the index: one line per file, never facts. Read it first, then only files that bear on the task.
- One file per subject. Update in place. Keep each file under 4 KB; split when it grows. New file: add its line to `MEMORY.md`.
- Each entry: `- YYYY-MM-DD fact. (source)`. Example: `- 2026-12-16 Use pnpm, not npm. (user)`
- Save only what code and git history cannot tell a later session. A fixed bug is in git: do not log it.
- Never save secrets, tokens, keys or personal data.
- When a fact is wrong, fix the line. Do not append a contradiction.
- Say in one line what was saved and in which file.
- Search before loading: `grep -ril <term> .zeus/memory ~/.zeus/memory`. More than about 40 files, or shared by several people or
  machines: offer a memory database (`skills/database/SKILL.md`).

## Compact

Run `sh <plugin-root>/scripts/memory-check.sh` (T0) after big tasks. It lists files over 4 KB, files missing from
`MEMORY.md`, index lines that point nowhere, duplicates, and `now.md` lines older than 7 days. For each file over 4 KB:

1. Compress it with T1 `micro-models/local/ask.sh -t summarise - < <file>`, or T2 if no local model.
2. Diff old and new. Keep any fact the summary dropped. Never add facts.
3. Still over 4 KB: split it by subject and add the new file to `MEMORY.md`.
