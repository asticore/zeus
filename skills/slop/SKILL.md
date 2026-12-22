---
name: slop
description: Find and remove AI slop in code, UI and text before work is called done.
argument-hint: "[paths]"
disable-model-invocation: true
---
<!-- zeus-slop-ignore-file -->

# No slop

Slop is output that looks finished but adds noise, hides failure or reads as machine-made.
Core rule 4 sends every non-trivial change through this check.

## Steps

1. Run the scanner (T0). It reads only the lines you added, or the paths you give:

   ```
   node <plugin-root>/scripts/slop-scan.mjs            # added lines vs HEAD
   node <plugin-root>/scripts/slop-scan.mjs src/ docs/  # whole files
   ```

   Exit 1 means a `fail` finding. `warn` findings need a look, not always a change.
2. Read the rule file for what you changed. Load only the ones that apply:
   - code: [code.md](code.md)
   - UI, CSS, markup, UI copy: [ui.md](ui.md)
   - docs, README, PR text, commits, comments: [prose.md](prose.md)
3. Fix each finding, or keep it and say why in one line. The scanner skips a line that
   contains `zeus-slop-ignore`. Use that only with a reason on the same line.
4. On diffs over about 100 lines, hand the diff to micro model `critic`. It checks the rules
   a regex cannot see: needless abstraction, invented APIs, scope creep, template layouts.

## The short list

Never ship these, in any language:

- Placeholder or stub code presented as done.
- Errors caught and dropped.
- APIs, flags, packages or facts you did not check exist.
- Comments that repeat the code.
- Changes outside the task: reformatting, renames, new dependencies nobody asked for.
- Fake content: lorem ipsum, made-up stats, testimonials or logos.
- Default AI look: purple gradients, emoji icons, glass cards, "Unlock the power of".
- Inflated prose: delve, seamless, robust, leverage, "it's worth noting".

## Report

```
slop   0 fail, 2 warn kept (generic name `data` in parser.ts:14 matches API field)
```
