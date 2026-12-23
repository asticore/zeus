---
name: tests
description: Find code with no tests, write the ones that matter, or fix a failing test at its cause.
disable-model-invocation: true
---

# Tests

## Find the gaps

1. T0: run the project's own coverage command if it has one (`node --test --experimental-test-coverage`, `vitest --coverage`,
   `pytest --cov`, `go test -cover`). None: list source files that no test file imports.
2. Rank by harm, not by percent: money, auth, data loss, then code changed most often (`git log --format= --name-only | sort | uniq -c | sort -rn`).
3. Show at most 10 rows: `path:function | what breaks if it is wrong | test to add`. Ask which to write, or take the top 3 if told to run on.

## Write them

- `tests` row in `models/crews.md`: one `coder` per file, then `critic`.
- Test behavior through the public interface: happy path, the edges, one bad input.
- Prove each test can fail: break the code in a copy, see red. A test that stays green is worthless.

## Test first

For a bug or a clear new behavior: write the test, see it fail for the right reason, write the least code that passes, then tidy up.

## A test fails

Read the first failure, not the last. Decide which is wrong, the code or the test, and say why before editing either.
Never skip, loosen or delete a test to get green. Same failure twice: stop and ask.
