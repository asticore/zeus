# Token costs

Measured with Claude Code 2.1.353 on 2026-12-20 unless a source is given. Use these numbers
instead of measuring again. Re-measure with `sh bench/overhead.sh` after a Claude Code minor release.

| Item | Tokens per request | Source |
|------|--------------------|--------|
| Plain Claude Code, prompt "hi" | 21,767 | `bench/overhead.sh` |
| Zeus plugin, total (v0.8.0, bolt voice and check-in on) | +1,000 | `bench/overhead.sh`, 2026-12-22 |
| Zeus plugin, total (v0.11.0, next-task rule on) | +1,124 | `bench/overhead.sh`, 2026-12-23 |
| Next-task rule (`core/NEXT.md` via the hook) | ~100 | v0.11.0 with and without it |
| Bolt voice rules (`core/BOLT.md` via the hook) | ~190 | v0.6 with and without bolt |
| SessionStart hook printing `core/ZEUS.md` | ~400 | removed-part test |
| One listed subagent (name, description, tools) | ~70 | removed-part test |
| One listed skill description | 30 to 50 | Checkly, 2026-07 |
| A skill with `disable-model-invocation: true` | ~5 | 13 hidden skills cost ~90 together |
| `AGENTS.md` when the project has no `CLAUDE.md` | its size + ~160 | Claude Code reads it as a fallback |
| Playwright MCP, 48 tools | ~5,900 | Checkly, 2026-07 |
| GitHub MCP | 17,800 to 55,000 | Checkly 2026-07; Huntley via Willison 2025-08 |
| A CLI the model already knows (`gh`, `curl`) | ~0 until called | Willison 2025-08 |
| A saved API spec run by `api.mjs` | 0 until called | by design |
