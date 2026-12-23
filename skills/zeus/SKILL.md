---
name: zeus
description: Plan and route a big or unclear task to the cheapest capable models. No task: show the Zeus menu.
argument-hint: "[anything]"
model: haiku
effort: low
allowed-tools: Read
---

# Zeus

Task: $ARGUMENTS

**Clear task? Do it now, yourself.** A question, a message, a command, a bug with a failing test, or an edit or feature whose
result is spelled out, up to about 10 files. No Zeus file to read, no plan, no agents. The session's check-in question still comes before the first edit.

1. One shell command that prints every file you need and runs the tests.
2. Write straight away. Do not draft code or go through cases in your head: running the tests finds a mistake faster.
   Small: all edits and the test run in one reply. Several files: write the main file now from the user's words, then wire it in,
   then the tests, one short test per rule, and run them.
3. Fix what fails. Then answer in as few words as fit.

Anything else: pick the first row that fits, read the file it names and follow it. Two rows fit: do both, in the order the user said.
Paths are relative to the plugin root (two folders above this file).

| The task | Do |
|----------|----|
| Empty | Print `skills/zeus/menu.md` as it is and stop |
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
| Unclear what is wanted, an unclear bug, a design choice, over 10 files, or a mistake is costly (auth, payments, data) | `skills/zeus/flow.md` |

A clear task fails its check twice, or turns out to need judgement: switch to `skills/zeus/flow.md`.
