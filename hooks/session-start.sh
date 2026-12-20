#!/bin/sh
# Zeus SessionStart hook.
# Prints core/ZEUS.md (always-on rules) so it lands in context once per session.
# Then prints the project's memory index if the project has one.
# Pure POSIX sh, no dependencies, exits 0 on any failure so it never blocks a session.

ROOT="${CLAUDE_PLUGIN_ROOT:-$(dirname "$0")/..}"
CORE="$ROOT/core/ZEUS.md"
MEM=".zeus/memory/MEMORY.md"

[ -r "$CORE" ] && cat "$CORE"

# Zeus paths (models/, micro-models/, scripts/, templates/) are relative to the plugin root, not the project.
printf '\nZeus plugin root: %s\n' "$ROOT"

if [ -r "$MEM" ]; then
  printf '\nProject memory index (.zeus/memory/):\n'
  # Cap at 60 lines: the index points to files, it never holds the facts. Drop its own title and blank lines.
  head -n 60 "$MEM" | grep -v -e '^# ' -e '^[[:space:]]*$'
fi

exit 0
