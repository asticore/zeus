---
name: panel
description: Get three independent opinions before a decision that is costly to undo.
disable-model-invocation: true
---

# Panel

For a choice that is hard to undo: a schema, a public API, auth design, deleting data, a rewrite. It costs three model runs,
so say that first, and do not use it for anything a test can settle.

1. Write the question in one sentence, the options, the facts, and the files to read. Leave out your own view.
2. Start three read-only agents in one message (`Explore`, sonnet; opus for auth, money or data loss). Same facts, different job:
   - **Best option:** pick one, with the strongest reason.
   - **What breaks:** the way each option fails, and how likely.
   - **Cheapest:** the smallest thing that would do, "do nothing" included.
3. Each returns at most 10 lines: pick, reasons with `path:line`, what would change its mind.
4. Compare. All agree: say so. They differ: name the fact they differ on, and check it (T0 or `skills/research`). Do not count votes.
5. Give the user the choice in the `zeus:ask` format, with the losing side's best point. Save the answer in `decisions.md`.
