# Lean API bridge example

One file, `server.mjs`, wraps three API calls. It runs two ways:

| Mode | Cost per request | Use when |
|------|------------------|----------|
| CLI: `node server.mjs get /items/42` | 0 schema tokens | Default. Any agent with a shell can call it. |
| MCP over stdio | about 100 tokens of schema, every request | The host has no shell, or you want typed tool calls. |

## Use it as a CLI (recommended)

```sh
export API_BASE_URL=https://api.example.com API_KEY=...
node examples/api-mcp/server.mjs search "red shoes"
```

To keep raw payloads out of the main thread, copy `owner-agent.md` to `.claude/agents/api.md`.
The orchestrator then asks the `api` micro model, which returns only the fields needed.

## Use it as an MCP server

Register it per project in `.mcp.json`, not globally. Keys come from the environment:

```json
{
  "mcpServers": {
    "api": {
      "command": "node",
      "args": ["examples/api-mcp/server.mjs"],
      "env": { "API_BASE_URL": "${API_BASE_URL}", "API_KEY": "${API_KEY}" }
    }
  }
}
```

## Adapt it

1. List the calls you use. Not the whole API.
2. Edit `CALLS` in `server.mjs`: one short description, one input schema, one handler each.
3. Record it in `.zeus/memory/stack.md` with the micro model that owns it.

Test: `sh tests/api-mcp-test.sh` (from the repo root).
