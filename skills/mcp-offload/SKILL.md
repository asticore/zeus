---
name: mcp-offload
description: Cut MCP token cost: swap MCP servers for CLIs or saved API specs, or move them behind micro models.
disable-model-invocation: true
---

# MCP offload

Every connected MCP server puts its tool schemas into context. Many servers means many tokens
before any work starts: the GitHub MCP server alone is reported at 17,000 to 55,000 tokens.
A CLI costs close to nothing, because the model already knows how to call it.

## Ladder (cheapest first)

1. **Known CLI (T0).** `gh`, `aws`, `stripe`, `curl` + `jq`. Zero schema cost. Prefer this.
2. **Saved API spec (T0).** One JSON file per API, run by `scripts/api.mjs`. See `skills/api/SKILL.md`.
3. **MCP behind a micro model.** Give the MCP server only to a micro model (its `tools:` list),
   so the main thread never loads the schemas. The micro model returns a short result.
4. **MCP in the main thread.** Only for servers used on most prompts.

## Serve a saved spec as MCP

When a host needs MCP, serve the spec instead of writing a server. Register it per project in
`.mcp.json`, not globally. Keys come from the environment:

```json
{ "mcpServers": { "shop": { "command": "node", "args": ["<plugin-root>/scripts/api.mjs", "--mcp", "shop"], "env": { "SHOP_API_KEY": "${SHOP_API_KEY}" } } } }
```

## Audit

Run `/zeus:audit` or `/context` to see what tool schemas cost. Disable servers not used this week.
