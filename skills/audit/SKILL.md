---
name: audit
description: Report where this project's context tokens go - rules files, memory, MCP servers, skills, agents.
disable-model-invocation: true
---

# Token audit

1. Run `node <plugin-root>/scripts/zeus-audit.mjs` (T0). It estimates the tokens each source adds
   to every request (about 4 characters per token) and lists the biggest first.
2. For each of the top 3 sinks, suggest one cut:
   - Long `CLAUDE.md` or `AGENTS.md`: move rarely needed sections into a skill or a linked file.
   - Memory file over 4 KB: compact it (see `skills/memory/SKILL.md`, "Compact").
   - MCP servers: replace with a CLI or move behind a micro model (see `skills/mcp-offload/SKILL.md`).
   - Many listed skills: add `disable-model-invocation: true` to skills only a person starts.
3. Run `/context` in Claude Code for exact numbers, including built-in tools.
4. Change nothing without the user's yes.
