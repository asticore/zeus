---
description: Show which agents, skills and models handle each kind of task, or pick them for a task and run it
argument-hint: "[task]"
allowed-tools: Read
disable-model-invocation: true
---
Task: $ARGUMENTS

No task above: show the table in `${CLAUDE_PLUGIN_ROOT}/models/crews.md` as it is and stop.
Else run skill `zeus:zeus` with its `flow.md` in full for it, naming the crew before it starts.
