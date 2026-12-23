# Crews: who works on which kind of task, with which skills

Find the row for the task. One model working alone, with the row's skills and checks, is the default: a crew cost about 3 times
as much on a 5-file feature and passed the same checks (`docs/BENCHMARKS.md`, 2026-12-23). Run the crew when it pays:

- more than about 10 files, or parts that can be built at the same time
- a mistake is costly: auth, payments, data migration, a public API
- the user asks for a crew or for agents

- `>` starts the next wave, once the one before it has passed. `+` runs at the same time: start those agents in one message.
- `coder*` means one coder per independent spec step. Two writers never share a file.
- `[a, b]` are the skill files that agent must read: give it the full path. `slop/code` is `skills/slop/code.md`, `web` is `skills/web/SKILL.md`.
- `critic:opus` overrides the model in the agent's own file. `main` is the main thread.
- A specialist saved in the project's `.zeus/agents/` whose `kinds` names the row joins it.
- No agent fits a step: `micro-models/SPECIALIST.md`.

| Kind | Crew | Checks |
|------|------|--------|
| bug | scout > coder[slop/code] > critic:haiku[slop/code] | a test that failed before and passes now |
| feature | architect > coder*[slop/code] > critic[slop/code] | build, lint, tests, slop scan |
| refactor | architect > coder*[slop/code] > critic[slop/code] | the same tests pass before and after |
| ui | architect[web] > coder*[slop/ui, web] > critic[slop/ui, visual] | visual-check.mjs, web-check.mjs, slop scan |
| api | architect[security] > coder*[slop/code] > critic[security] | tests, one bad-input test per endpoint |
| data | architect:opus > coder:sonnet > critic:opus[security] | migration runs forward and back on a copy |
| perf | scout > architect > coder[slop/code] > critic | the same measurement before and after |
| tests | coder*[slop/code] > critic:haiku | new tests pass, and fail when the code is broken |
| security | scout + critic[security] > main | T0 scanners, one proof per finding |
| review | critic[slop/code] | slop scan |
| docs | coder[slop/prose] > critic:haiku[slop/prose] | slop scan, every command in the text runs |
| logs | scout | the decisive lines, with line numbers |
| research | scout* > main | two sources per deciding claim |
