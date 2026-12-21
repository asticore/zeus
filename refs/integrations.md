# Other plugins and how Zeus works with them

Checked 2026-12-21. Zeus has its own version of each job below, so it works alone. When another
plugin does the same job, run only one of them: two voice rules or two planners cost tokens twice
and can conflict. Check what is installed with `/plugin` or `node <plugin-root>/scripts/zeus-audit.mjs`.

| Plugin | What it does | Zeus's own version | If both are installed |
|--------|--------------|-------------------|-------------------------------------|
| [caveman](https://github.com/JuliusBrussee/caveman) | Terse voice, shrinks tool output ("Read less"), picks a model per ask ("Auto"), keeps written scripts ("Blocks"), memory, compress, subagents | Voice: `bolt`, always on (`core/BOLT.md`). Read less: `scripts/quiet.mjs`, `api.mjs --pick`. Model per step: `models/router.md`, `ask.sh -t triage`. Scripts: `skills/learn`, `.zeus/scripts/`. Memory: `.zeus/memory/`, `memory-check.sh`, `ask.sh -t summarise`. Subagents: `architect`, `coder`, `critic`, `scout` | Turn caveman's voice off (`caveman off say`), or set `/zeus:bolt off`. Keep one subagent set for lookups. |
| [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) | Four rules: think before coding, simplicity first, surgical changes, goal-driven execution | `skills/slop/code.md`, rule 0, `zeus:ask` | Zeus has the same rules in `skills/slop/code.md`, plus checks (`slop-scan.mjs`, `critic`). The plugin is safe to remove. |
| [superpowers](https://github.com/obra/superpowers) | Mandatory workflows: brainstorm, plan, TDD, subagent-driven development, systematic debugging | `zeus:zeus` flow, `zeus:ask`, `zeus:verify`, `loop` | Pick one process owner per project. Superpowers for strict TDD teams; Zeus for cost-first routing. Running both doubles planning. |
| [token-optimizer](https://github.com/alexgreensh/token-optimizer) | Audits context use across sessions, finds waste | `/zeus:audit` | token-optimizer for session history; `/zeus:audit` for this project's always-loaded files. |
| claude-security | Vulnerability scans and patch files | `skills/security`, `sentinel` | claude-security for full scans; Zeus `sentinel` for a quick pass on each diff. |
| Anthropic document skills (docx, pdf, pptx, xlsx) | File formats | none | Them. |

## Rules

- A second tool for the same job costs tokens twice. Turn one off, or hide its skills
  (`disable-model-invocation`) where you control them.
- Zeus is the default. Other plugins are optional extras, never required.
