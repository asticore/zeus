---
name: verify
description: Check work before calling it done: build, lint, tests, slop scan, review.
---

# Verify

Nothing is done until it is checked. Show the evidence.

## Order

1. **Detect** the project's commands (T0): read `package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, `go.mod`, CI config. Cache them in `.zeus/memory/stack.md`.
2. **Build / type check.**
3. **Lint / format.**
4. **Tests.** Run the failing ones only while fixing. Run the full suite once at the end.
   Run builds and suites through `node <plugin-root>/scripts/quiet.mjs -- <cmd>`; grep `.zeus/logs/last.log` for more.
5. **Slop** (T0): `node <plugin-root>/scripts/slop-scan.mjs`. Fix `fail` lines. Rules: `skills/slop/`.
6. **Review.** For diffs over about 20 lines, or risky code, hand the diff and the slop scan output to micro model `critic` (`model: haiku` under about 100 lines). Skip it for small, test-covered fixes.
7. **Security** if the diff touches auth, input, secrets, deps, network or files: follow `skills/security/SKILL.md`.
8. **UI and web** if the diff touches UI: follow `skills/visual/SKILL.md`; for pages, also `skills/web/SKILL.md` (`scripts/web-check.mjs`).

9. **Brief.** Reread the whole diff once against the user's prompt. Give each ask and each "done when" line its evidence:
   a test, a command's output, or a `path:line`. No evidence means not done: finish it, or report it as open.
   Remove any change nobody asked for.

## Report

```
brief  3 of 3 asks done
build  ok
lint   ok (2 warnings, unchanged)
tests  148 passed, 0 failed
slop   0 fail
review 1 finding fixed (null check in api/user.ts:31)
```

## Rules

- Never skip, delete or weaken a test to get green.
- A check that cannot run is reported as "not run", with the reason. Never as "ok".
- Same command failing 3 times: stop and ask with options (`zeus:ask`).
