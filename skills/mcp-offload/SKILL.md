---
name: mcp-offload
description: Cut MCP token cost: swap MCP servers for CLIs or scripts, or move them behind micro models. Use when setting up tools or context fills fast.
disable-model-invocation: true
---

# MCP offload

Every connected MCP server puts its tool schemas into context. Many servers means many tokens before any work starts.

## Ladder (cheapest first)

1. **CLI or script (T0).** `gh`, `aws`, `stripe`, `curl` + `jq`. Zero schema cost. Prefer this.
2. **One script per API.** Put it in `scripts/api/<name>.sh`, document the call in one line in `stack.md`.
3. **MCP behind a micro model.** Give the MCP server only to a micro model in `micro-models/`
   (its `tools:` list), so the main thread never loads the schemas. The micro model returns a short result.
4. **MCP in the main thread.** Only for servers used on most prompts.

## Add an API as a lean MCP

1. List the 3 to 5 calls actually needed. Not the whole API.
2. Wrap them as one small MCP server (or use the API's official one, with unused tools disabled).
3. Register it per project in `.mcp.json`, not globally:

   ```json
   { "mcpServers": { "billing": { "command": "node", "args": ["tools/billing-mcp.js"], "env": { "BILLING_KEY": "${BILLING_KEY}" } } } }
   ```

4. Keys come from environment variables. Never from the file.
5. Record it in `.zeus/memory/stack.md` with the micro model that owns it.

A worked example that runs as both a CLI and an MCP server: `examples/api-mcp/`.

## Audit

Run `/context` (Claude Code) to see what tool schemas cost. Disable servers not used this week.
