# Install Zeus

Steps for each platform are in the [README](README.md#install). This page has the extras.

## Update

- Claude Code: `claude plugin marketplace update asticore`, then `claude plugin update zeus@asticore`. To update automatically, type `/plugin`, open **Marketplaces**, pick `asticore` and turn auto-update on.
- Gemini CLI: `gemini extensions update zeus`
- Codex: `codex plugin marketplace upgrade asticore`, then `codex plugin add zeus@asticore`

## Local copy instead of GitHub (Claude Code)

```
git clone https://github.com/asticore/zeus ~/zeus
claude plugin marketplace add ~/zeus
claude plugin install zeus@asticore
```

## Windows without Git Bash

Claude Code runs hook commands in Git Bash when it is installed, so the plugin works as is. Git for Windows (<https://git-scm.com>) includes Git Bash.

Without Git Bash, Claude Code runs hooks in PowerShell and the plugin's `sh` hook cannot start. Zeus ships `hooks/session-start.ps1` for this case. Clone Zeus, then add this to `%USERPROFILE%\.claude\settings.json`:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|clear|compact",
        "hooks": [
          {
            "type": "command",
            "shell": "powershell",
            "command": "powershell -NoProfile -ExecutionPolicy Bypass -File \"$env:USERPROFILE\\zeus\\hooks\\session-start.ps1\""
          }
        ]
      }
    ]
  }
}
```

Change the path if you cloned Zeus somewhere else. The PowerShell hook prints the same text as the `sh` hook (CI checks this).

## Add Zeus to a project

Existing project: open it in Claude Code and type `/zeus set up this project`. Or from a shell:

```
sh ~/zeus/scripts/zeus-init.sh /path/to/project
```

This creates `.zeus/memory/`, and appends a short Zeus block to `AGENTS.md` between `<!-- zeus:start -->` markers. It never overwrites your text. Re-running updates only the block.

`CLAUDE.md` is left alone: the plugin already gives Claude Code the rules, and every line in `CLAUDE.md` costs tokens on every request. If teammates use Claude Code without the plugin, add `--claude-md` to put the block in `CLAUDE.md` too.

New project: type `/zeus set up this project` in an empty folder. Zeus asks what you are building, with options, then scaffolds it.

## What each agent gets

| Agent | Rules | Skills | Starts with | Agents and cheapest model |
|-------|-------|--------|-------------|---------------------------|
| Claude Code | Yes | Yes | `/zeus` | Yes |
| Gemini CLI | Yes | Yes | `/zeus` | No |
| Codex | With `zeus-init.sh` | Yes | `$zeus` | No |
| Cursor and others that read `AGENTS.md` | With `zeus-init.sh` | No | | No |

## Local micro models (optional, zero paid tokens)

See `micro-models/local/README.md`. Install Ollama, pull a small model, done. Zeus falls back to a hosted small model when it is not running.

## Save tokens on MCP

Read `skills/mcp-offload/SKILL.md`. Short version: prefer CLIs and API scripts over MCP servers, put heavy MCP servers behind a micro model, register MCP per project in `.mcp.json` with keys from environment variables.

## Uninstall

- Claude Code: `claude plugin uninstall zeus@asticore`
- Gemini CLI: `gemini extensions uninstall zeus`
- Codex: `codex plugin remove zeus@asticore`

Remove the block between the `zeus` markers in `AGENTS.md` (and `CLAUDE.md` if you used `--claude-md`). Keep or delete `.zeus/`.
