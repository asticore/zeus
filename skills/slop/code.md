<!-- zeus-slop-ignore-file -->
# Code slop

Each rule has an id. The scanner prints the id when it can detect the rule. Rules marked
(review) need a reader: `critic` or you.

| Id | Slop | Do instead |
|----|------|------------|
| C1 | Comment that says what the next line does: `// increment i`, `# Function to get user` | Delete it. Comment only on why: a constraint, a trap, a link to the bug. |
| C2 | Placeholder: `TODO: implement`, `pass` as a body, `// ... rest of code`, stub returns, hardcoded sample data shown as real | Finish it, or stop and say what is missing. |
| C3 | Swallowed error: empty `catch {}`, `except: pass`, catch that logs and returns success | Let it fail, or handle one named error and say how. |
| C4 | Defensive noise (review): null checks on values that cannot be null, `try` around code that cannot throw, re-validating typed input | Trust the types and the callers inside your own code. Validate only at the edges: user input, network, files. |
| C5 | Early abstraction (review): interface, factory, base class or "manager" with one user; options nobody asked for; a wrapper that only forwards | Write the direct version. Abstract on the third real use. |
| C6 | Invented API (review): a function, flag, config key or package you did not check | Read the source, the type definitions or the docs first. Name where you checked. |
| C7 | Leftovers: unused imports, variables, parameters, dead branches, `console.log`, `debugger`, `print` used for debugging | Delete them. |
| C8 | Generic names: `data`, `result`, `temp`, `info`, `handleStuff`, `processData`, `utils`, `helper` | Name the thing: `unpaidInvoices`, `parseRetryAfter`. |
| C9 | Duplicate (review): new helper when the repo already has one | Search first (`grep`, `scout`). Reuse. |
| C10 | Scope creep (review): reformatting, renames, refactors or new dependencies outside the task | Touch only what the task needs. List other ideas in the report. |
| C11 | Weak tests: assert on mocks only, `expect(true)`, snapshot of everything, `.only`, `.skip`, `xit`, `@pytest.mark.skip` left in | Test behavior through the public interface. One reason to fail per test. |
| C12 | Type escape hatches: `any`, `as any`, `as unknown as`, `@ts-ignore`, `# type: ignore`, `eslint-disable` with no reason | Fix the type. If you must escape, add the reason on the same line. |
| C13 | Compat shims (review): fallbacks, feature flags or old-path support for code that never shipped | Delete. Keep compat only for released interfaces. |
| C14 | Noise logs: emoji in logs, "Successfully did X!" on every call, logs with no ids | Log state changes and failures, with the id needed to trace them. |
| C15 | Magic values: unexplained numbers or strings used twice or more | Name a constant, or link the source of the number. |

## Before you write code

These follow Andrej Karpathy's notes on LLM coding pitfalls (see `refs/repos.md`).

1. State your assumptions. Two readings of the task? Say which one you chose, or ask.
2. Read the code around the change and copy its style: naming, errors, tests, layout.
3. Check every API you call exists in the installed version.
4. Turn the task into a check first: a failing test, a command, an expected output.
5. Write the smallest change that passes it. Every changed line traces to the task. Stop.
6. Remove what your change made unused. Leave other dead code alone and mention it.
