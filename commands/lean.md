---
description: Turn off Claude Code tools you rarely use, to save about 7,000 tokens per request - on, off or status
argument-hint: "[on|off|status] [--project] [--keep Tool,Tool]"
disable-model-invocation: true
---
Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/lean.mjs $ARGUMENTS` (no arguments: `status`). Tell the user which features are off, that it starts next session, and how to undo it.
