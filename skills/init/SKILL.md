---
name: init
description: Set up Zeus in a new or existing project: memory folder, rules block, stack detection. Once per project.
disable-model-invocation: true
---

# Init

## Existing project

1. Detect stack and commands (T0): manifests, lockfiles, CI. Do not change any code.
2. Run `scripts/zeus-init.sh` from the plugin, or do its steps by hand:
   - create `.zeus/memory/` from `templates/project/.zeus/memory/`
   - append the block in `templates/project/AGENTS.md` to `AGENTS.md` (create if missing), between `<!-- zeus:start -->` and `<!-- zeus:end -->`, so other agents follow it
   - add it to `CLAUDE.md` too (`--claude-md`) only if teammates use Claude Code without the plugin: every line there costs tokens on every request
3. Fill `stack.md` with the detected commands.
4. No database found: read `skills/database/SKILL.md` and ask its question with its four options. Write the answer to `stack.md`.
5. Ask (`zeus:ask`) only what detection could not answer: deploy target, test policy, review rules.

## New project

1. Ask (`zeus:ask`): what it is, who uses it, language/framework, hosting. Give options with examples.
   In the same round, read `skills/database/SKILL.md` and ask its question with its four options.
2. Scaffold the smallest working project, with one passing test and a CI file.
3. Then run the existing-project steps.

## Rules

- Never overwrite an existing `CLAUDE.md` or `AGENTS.md`. Append the Zeus block, or replace only between the markers.
- Add `.zeus/visual/` output folders to `.gitignore`. Keep `.zeus/memory/` committed unless the user says otherwise.
