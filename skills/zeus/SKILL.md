---
name: zeus
description: Plan and route a big or unclear task to the cheapest capable models. No task: show the Zeus menu.
argument-hint: "[anything]"
model: haiku
allowed-tools: Read
---

# Zeus

Task: $ARGUMENTS

One command for everything. Typed by the user, this turn runs on the cheapest model. Pick the first row that fits, then stop reading.
Paths are relative to the plugin root (two folders above this file).

| The task | Do |
|----------|----|
| Empty | Print `skills/zeus/menu.md` as it is and stop |
| Simple: a question, a lookup, a command, or an edit whose place and content are clear | Do it yourself now. Check it. No plan, no agents |
| Remember, note, recall or forget something; add to a file; what was I doing | `skills/memory/SKILL.md` |
| Set up Zeus, start a new project | `skills/init/SKILL.md` |
| Database, migration, where to store data or memory | `skills/database/SKILL.md` |
| Only a plan | `skills/zeus/flow.md`, steps 0 to 4, no edits |
| Is it right, check it, before a PR | `skills/verify/SKILL.md` |
| Missing tests, coverage, test first | `skills/tests/SKILL.md` |
| Hard to undo, or "second opinion" | `skills/panel/SKILL.md` |
| Repeat until a check passes | `skills/loop/SKILL.md` |
| Research, compare, latest, YouTube | `skills/research/SKILL.md` |
| Security / AI slop / web page / screenshot | `skills/` `security`, `slop`, `web` or `visual`, `SKILL.md` |
| Token use / MCP costs | `skills/audit/SKILL.md` / `skills/mcp-offload/SKILL.md` |
| Call or save an API / save steps as a skill | `skills/api/SKILL.md` / `skills/learn/SKILL.md` |
| What next, schedule it / Zeus got it wrong | `skills/next/SKILL.md` / `skills/improve/SKILL.md` |
| Zeus settings: voice, check-in, lean mode, who does what | `skills/bolt/SKILL.md`, "Check in" in `skills/ask/SKILL.md`, `scripts/lean.mjs on\|off\|status`, `models/crews.md` |
| Anything else: several files, a new feature, an unclear bug, a design choice | `skills/zeus/flow.md` |

Read the file named and follow it for the task. Two rows fit: do both, in the order the user said.
A "simple" task fails its check twice, or turns out to need judgement: switch to `skills/zeus/flow.md`.
