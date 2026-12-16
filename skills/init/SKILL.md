---
name: init
description: Set up Zeus in a project - new or existing. Creates .zeus/memory, adds the Zeus block to CLAUDE.md and AGENTS.md, detects the stack. Use once per project.
---

# Init

## Existing project

1. Detect stack and commands (T0): manifests, lockfiles, CI. Do not change any code.
2. Run `scripts/zeus-init.sh` from the plugin, or do its steps by hand:
   - create `.zeus/memory/` from `templates/project/.zeus/memory/`
   - append the block in `templates/project/CLAUDE.md` to `CLAUDE.md` (create if missing), between `<!-- zeus:start -->` and `<!-- zeus:end -->`
   - same block into `AGENTS.md` so other agents follow it
3. Fill `stack.md` with the detected commands.
4. Ask (`zeus:ask`) only what detection could not answer: deploy target, test policy, review rules.

## New project

1. Ask (`zeus:ask`): what it is, who uses it, language/framework, hosting. Give options with examples.
2. Scaffold the smallest working project, with one passing test and a CI file.
3. Then run the existing-project steps.

## Rules

- Never overwrite an existing `CLAUDE.md` or `AGENTS.md`. Append the Zeus block, or replace only between the markers.
- Add `.zeus/visual/` output folders to `.gitignore`. Keep `.zeus/memory/` committed unless the user says otherwise.
