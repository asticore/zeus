---
name: visual
description: Screenshot and check UI changes with Playwright: layout, console errors, phone and desktop.
disable-model-invocation: true
---

# Visual check

## Steps

1. Start the app (command from `.zeus/memory/stack.md`, or detect it).
2. Run `scripts/visual-check.mjs <url> [out-dir]` (T0). It saves screenshots at desktop and phone
   sizes and prints console errors and failed requests.
3. Hand the screenshots to micro model `critic` with the intent of the change.
4. Critic answers: matches intent yes/no, broken layout, overflow, contrast, missing states.

## Rules

- Compare against a baseline when `.zeus/visual/baseline/` exists. Report changed pages only.
- Console errors and failed requests count as failures.
- Never update the baseline without the user's yes.
