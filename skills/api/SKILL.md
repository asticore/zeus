---
name: api
description: Save, list or call an API as a spec file run by one CLI, instead of an MCP server.
argument-hint: "[add <name> <docs-url> | list | <name> <call> key=value]"
disable-model-invocation: true
---

# Saved APIs

An API saved as a spec costs no tokens until a call runs. An MCP server costs its tool
schemas on every request. So Zeus saves APIs as specs and runs them with `scripts/api.mjs`.

| Where | Holds | Use for |
|-------|-------|---------|
| `.zeus/apis/<name>.json` | one project's APIs | APIs only this project calls. Commit it: no secrets in it. |
| `~/.zeus/apis/<name>.json` | your APIs for every project | APIs you call from many projects |
| `.zeus/apis/INDEX.md` | the reference table | read this, not the docs, to see what is saved |

## Call

```
node <plugin-root>/scripts/api.mjs list
node <plugin-root>/scripts/api.mjs <api> --help
node <plugin-root>/scripts/api.mjs <api> <call> key=value --pick id,items[].name
```

`--pick` keeps only the fields the task needs: always use it on big responses.
Writes need `--yes` (POST, PUT, PATCH) or `--force` (DELETE). Ask the user before you add either.

## Add an API (`/zeus:api add <name> <docs-url>`)

1. Check `api.mjs list` and `.zeus/memory/stack.md` first. Never add one twice.
2. If a maintained CLI exists (`gh`, `stripe`, `aws`), record it in `stack.md` and stop: it already costs nothing.
3. Read the docs once. Copy `<plugin-root>/templates/apis/example.json` to `.zeus/apis/<name>.json`.
4. Add only the calls this project uses, 3 to 8. For each: method, path (`{id}` for path params),
   params (`name!` = required), a one-line description and a default `pick`.
5. Auth: the env var name, header and scheme. Never the key itself. Set `checked` to today.
6. Run one read call to prove it works. Then `api.mjs index` to update `INDEX.md`.
7. Used in many projects? Move the file to `~/.zeus/apis/`.

## When an MCP server is still right

The host has no shell, the API needs OAuth per user, or the tools run on most prompts.
Then serve the same spec: `node api.mjs --mcp <name>` (see `skills/mcp-offload`).
