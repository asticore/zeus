---
name: security
description: Security pass on a diff or project - secrets, dependencies, injection, auth, unsafe config. Use before merge, before deploy, and when a change touches input, auth, secrets, network or files.
---

# Security pass

## T0 checks first (no model tokens)

Run what is installed. Report what is missing instead of installing silently.

- Secrets: `gitleaks detect --no-banner` or `git diff | grep -nE '(api[_-]?key|secret|token|password)\s*[:=]'`
- Deps: `npm audit --omit=dev`, `pip-audit`, `cargo audit`, `govulncheck ./...`
- Static: `semgrep --config auto --error` when available.

## Model review (micro model `sentinel`)

Send the diff only. Sentinel checks:

- Input reaching SQL, shell, HTML, paths, or deserialisers without validation.
- Auth or permission checks missing, or done on the client only.
- Secrets in code, logs, URLs or error messages.
- New dependencies: maintained, licence, install scripts.
- Unsafe defaults: CORS `*`, debug on, TLS off, wide file permissions.

## Output

One line per finding: `path:line severity problem. fix.` Severity is `high`, `med` or `low`.
High findings block "done". Explain each high finding in full prose.
