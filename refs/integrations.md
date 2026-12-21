# Other plugins and how Zeus works with them

Checked 2026-12-21. Zeus never duplicates a job another installed plugin does better. Check
what is installed with `/plugin` or `node <plugin-root>/scripts/zeus-audit.mjs`.

| Plugin | What it does | Overlap with Zeus | Who owns it when both are installed |
|--------|--------------|-------------------|-------------------------------------|
| [caveman](https://github.com/JuliusBrussee/caveman) | Terse voice (`/caveman`, `/ultracave`), shrinks tool output ("Read less"), picks model per ask ("Auto"), keeps written scripts ("Blocks"), cavemem memory, compress, cavecrew subagents | Voice (`bolt`), memory compaction, scripts, routing, scout/coder/critic | Voice: caveman; `bolt` stays off. Output trimming: caveman. Main model pick: caveman Auto; Zeus still routes steps to micro models. Scripts: Blocks keeps them, Zeus lists them in `.zeus/scripts/INDEX.md`. Memory: Zeus `.zeus/memory/` (plain files in the repo); use `/caveman-compress` to shrink a memory file. Subagents: Zeus `architect`/`coder`/`critic` for spec work, `cavecrew-investigator` or `scout` for lookups, not both. |
| [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) | Four rules: think before coding, simplicity first, surgical changes, goal-driven execution | `skills/slop/code.md`, rule 0, `zeus:ask` | Same rules; Zeus adds checks (`slop-scan.mjs`, `critic`). Keep both: the skill costs ~60 tokens of listing. |
| [superpowers](https://github.com/obra/superpowers) | Mandatory workflows: brainstorm, plan, TDD, subagent-driven development, systematic debugging | `zeus:zeus` flow, `zeus:ask`, `zeus:verify`, `loop` | Pick one process owner per project. Superpowers for strict TDD teams; Zeus for cost-first routing. Running both doubles planning. |
| [token-optimizer](https://github.com/alexgreensh/token-optimizer) | Audits context use across sessions, finds waste | `/zeus:audit` | token-optimizer for session history; `/zeus:audit` for this project's always-loaded files. |
| claude-security | Vulnerability scans and patch files | `skills/security`, `sentinel` | claude-security for full scans; Zeus `sentinel` for a quick pass on each diff. |
| Anthropic document skills (docx, pdf, pptx, xlsx) | File formats | none | Them. |

## Rules

- A second tool for the same job costs tokens twice. Turn one off, or hide its skills
  (`disable-model-invocation`) where you control them.
- When an installed plugin's hook already prints a voice or rule, Zeus does not repeat it.
