---
name: security
description: Security pass on a diff: secrets, dependencies, injection, auth, unsafe config. Use before merge or deploy.
disable-model-invocation: true
---

# Security pass

## T0 checks first (no model tokens)

Run what is installed. Report what is missing instead of installing silently.

- Secrets: `gitleaks detect --no-banner` or `git diff | grep -nE '(api[_-]?key|secret|token|password)\s*[:=]'`
- Deps: `npm audit --omit=dev`, `pip-audit`, `cargo audit`, `govulncheck ./...`
- Static: `semgrep --config auto --error` when available.

## Model review (micro model `critic`, security focus)

Send the diff only, and ask for a security review. Critic checks:

- Input reaching SQL, shell, HTML, paths, or deserialisers without validation.
- Auth or permission checks missing, or done on the client only.
- Secrets or personal data in code, logs, URLs, error messages or test fixtures.
- New dependencies: maintained, licence, install scripts.
- Unsafe defaults: CORS `*`, debug on, TLS off, wide file permissions.

## Output

One line per finding: `path:line severity problem. fix.` Severity is `high`, `med` or `low`.
High findings block "done". Explain each high finding in full prose.
