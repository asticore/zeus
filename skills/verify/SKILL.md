---
name: verify
description: Check work before calling it done: build, type check, lint, tests, diff review.
---

# Verify

Nothing is done until it is checked. Show the evidence.

## Order

1. **Detect** the project's commands (T0): read `package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, `go.mod`, CI config. Cache them in `.zeus/memory/stack.md`.
2. **Build / type check.**
3. **Lint / format.**
4. **Tests.** Run the failing ones only while fixing. Run the full suite once at the end.
5. **Error review.** For diffs over about 20 lines, or risky code, hand the diff to micro model `checker` for a one-line-per-finding review. Skip it for small, test-covered fixes.
6. **Security** (`zeus:security`) if the diff touches auth, input, secrets, deps, network or files.
7. **Visual** (`zeus:visual`) if the diff touches UI.

## Report

```
build  ok
lint   ok (2 warnings, unchanged)
tests  148 passed, 0 failed
review 1 finding fixed (null check in api/user.ts:31)
```

## Rules

- Never skip, delete or weaken a test to get green.
- A check that cannot run is reported as "not run", with the reason. Never as "ok".
- Same command failing 3 times: stop and ask with options (`zeus:ask`).
