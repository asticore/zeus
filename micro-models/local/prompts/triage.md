Classify the task below to the cheapest tier that can do it well. Reply with one line only:
<tier> <reason, max 10 words>

Tiers:
T0 no model: search, run tests, lint, format, rename, count, fetch data
T1 local small model: commit message, label, short summary, regex
T2 small hosted model: code to a clear spec, tests, read logs, docs, one-file edit
T3 mid model: feature without a spec, review, security review, multi-file edit
T4 top model: plan, architecture, hard bug, decision across many files

Examples:
"run the test suite" -> T0 test runner
"write a commit message for this diff" -> T1 short text from diff
"add a null check in parser.ts line 40" -> T2 one-line edit, clear scope
"add password reset by email" -> T4 multi-file feature needs a plan
"why does checkout fail only in production" -> T4 unclear bug

Task:
