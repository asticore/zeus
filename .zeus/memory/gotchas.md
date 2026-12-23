# Gotchas

- 2026-12-16 A skill and a command with the same name collide. The menu lives in skill `zeus`.
- 2026-12-16 plugin.json `agents` must list files one by one; the validator rejects a folder path.
- 2026-12-20 Claude Code reads AGENTS.md when a project has no CLAUDE.md (~240 tokens for the Zeus block).
- 2026-12-20 `claude -p ... --allowedTools Bash "<prompt>"` reads the prompt as a tool name. Use `--allowedTools=Bash`.
- 2026-12-20 Evals that only check "no file changed" pass when the run fails. The runner marks a run that returns no JSON as failed.
- 2026-12-20 markdownlint --fix renumbers a list split by a code block. Indent the block under the item.
- 2026-12-20 The slop scanner skips files with `zeus-slop-ignore-file` in the first 10 lines; rule files need it.
- 2026-12-23 A command that inlines a plugin file with a `cat` shell line fails outside the plugin folder. Use `allowed-tools: Read` and tell the model to read it.
- 2026-12-23 In a turn with a skill's `model:` override, a background agent's answer starts a new turn on the session's model. Use the foreground. (benchmark)
- 2026-12-23 A full crew cost 3 times one Sonnet agent on a 5-file feature, same 12 of 12 checks. Crews are for many files, parallel parts or costly mistakes. (benchmark)
