# Install Zeus

## Claude Code (plugin, recommended)

```
/plugin marketplace add asticore/zeus
/plugin install zeus@asticore
```

Restart Claude Code. A session start now loads `core/ZEUS.md`. Check with `/zeus:zeus`.

Local copy instead of GitHub:

```
git clone https://github.com/asticore/zeus ~/zeus
/plugin marketplace add ~/zeus
/plugin install zeus@asticore
```

## Windows

Claude Code runs hook commands in Git Bash when it is installed, so the plugin works as is. Git for Windows (https://git-scm.com) includes Git Bash.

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

Existing project: open it in Claude Code and run `/zeus:init`. Or from a shell:

```
sh ~/zeus/scripts/zeus-init.sh /path/to/project
```

This creates `.zeus/memory/`, and appends a short Zeus block to `CLAUDE.md` and `AGENTS.md` between `<!-- zeus:start -->` markers. It never overwrites your text. Re-running updates only the block.

New project: run `/zeus:init` in an empty folder. Zeus asks what you are building, with options, then scaffolds it.

## Other agents (Cursor, Codex, Gemini CLI, others)

They do not load Claude Code plugins. Run `scripts/zeus-init.sh` in the project: the `AGENTS.md` block gives them the same five rules and the memory folder. Micro model routing is Claude Code only for now (see `docs/TASKS.md`).

## Local micro models (optional, zero paid tokens)

See `micro-models/local/README.md`. Install Ollama, pull a small model, done. Zeus falls back to a hosted small model when it is not running.

## Save tokens on MCP

Read `skills/mcp-offload/SKILL.md`. Short version: prefer CLIs and API scripts over MCP servers, put heavy MCP servers behind a micro model, register MCP per project in `.mcp.json` with keys from environment variables.

## Uninstall

```
/plugin uninstall zeus@asticore
```

Remove the block between the `zeus` markers in `CLAUDE.md` and `AGENTS.md`. Keep or delete `.zeus/`.
