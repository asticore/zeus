---
name: next
description: Suggest next tasks and tasks worth scheduling, or turn the suggestions after each task on or off.
argument-hint: "[on|off|schedule] [--project]"
disable-model-invocation: true
---

# Next

The session's rules already end each finished task with `Next:` and, when it fits, `Schedule:`.
This skill gives a fuller list on request, sets up a schedule, and changes the mode.

## The user reviews each one

A suggestion is not permission. Start a task or create a schedule only after the user approves that item: its number,
or words that name it. "Thanks", "looks good" or no answer approve nothing. Do the approved item, then stop again.
"Do all": do them in order, but show each one and wait for a go before it starts.
This also holds when suggestions are off, and in "run to the end", which ends with the task it was asked for.

## No argument: what to do next

1. Read only what is cheap: `git status -sb`, `git log --oneline -10`, open boxes in the project's task file,
   `.zeus/memory/MEMORY.md`, and open pull requests if `gh` works.
2. Print up to 5 prompts, best first, then up to 2 schedules. Name the evidence for each. Start nothing.

```
Next:
1. Fix the null check in `src/cart.js:40` (the discount test skips it)
2. /zeus:security (the diff touched login)
Schedule:
/schedule weekly on Monday at 9am, run npm audit and open a PR with safe fixes
```

Good suggestions: a gap seen while working, an untested path, an ask left open, a `Next` line in the task file.
Not suggestions: "add more tests", "improve docs", or anything true of every project.

## `schedule`: pick and set up

Schedule work only if it repeats, a prompt alone can do it, and someone will read the result. Examples:

| Seen in the task | Schedule |
|------------------|----------|
| Updated a dependency, fixed an advisory | Weekly: audit, open a PR with safe updates |
| Fixed a flaky or failing CI job | Daily on weekdays: check CI on main, report new failures |
| Wrote a report or changelog by hand | Weekly: draft it from merged pull requests |
| Checked a page with `/zeus:web` | Weekly: check it again, report only what got worse |
| Waiting on a deploy or a review | This session: `/loop 10m` until it is done |

Pick where it runs (checked 2026-12-23, code.claude.com/docs/en/scheduled-tasks and /routines):

| Way | Use when | Limits |
|-----|----------|--------|
| `/schedule <when>, <prompt>` | It must run with the computer off | Cloud, fresh clone of the GitHub repo, no local files. Once an hour at most. Needs a Claude subscription login. |
| Desktop app: Code, Scheduled, New task, "Only on this computer" | It needs local files or tools | Computer awake and the app open. |
| `/loop <interval> <prompt>` | Watching something for hours | This session only, while it is open. Ends after 30 days. Off in lean mode. |
| GitHub Actions `schedule:` | The team should own it, or no Claude login | Runs from the default branch. Needs a key or token secret. |

Before creating one, show the prompt, the time with its time zone, where it runs, and that every run uses tokens.
Create it only after the user says yes. The prompt must stand alone: the goal, the check, a stop rule, and
"nothing changed: say so in one line". A scheduled prompt never merges, deploys, deletes or sends messages
unless the user asked for that. New work it finds is reported for review, never started.

## `on` or `off`

Write the mode to `~/.zeus/next`, or `.zeus/next` with `--project` (`mkdir -p` the folder first).
The project file wins; `ZEUS_NEXT` in the environment wins over both. Follow it at once and confirm in one line.
