#!/bin/sh
# Zeus SessionStart hook.
# Prints core/ZEUS.md (always-on rules), the bolt voice rules for the chosen level,
# the plugin root, then the project's memory index if the project has one.
# Pure POSIX sh, no dependencies, exits 0 on any failure so it never blocks a session.

ROOT="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
CORE="$ROOT/core/ZEUS.md"
BOLT="$ROOT/core/BOLT.md"
MEM=".zeus/memory/MEMORY.md"

[ -r "$CORE" ] && cat "$CORE"

# Voice level: ZEUS_BOLT, then .zeus/bolt (project), then ~/.zeus/bolt (user), else full.
LEVEL="${ZEUS_BOLT:-}"
for f in .zeus/bolt "${ZEUS_HOME:-$HOME/.zeus}/bolt"; do
  [ -z "$LEVEL" ] && [ -r "$f" ] && LEVEL=$(tr -d ' \r\n' < "$f")
done
case "$LEVEL" in lite|full|ultra|off) ;; *) LEVEL=full ;; esac
if [ "$LEVEL" != off ] && [ -r "$BOLT" ]; then
  printf '\n'
  # Keep shared lines and the line for this level; drop the other levels' lines.
  awk -v lvl="$LEVEL" '
    /^(lite|full|ultra): / { split($0, p, ": "); if (p[1] == lvl) print "- Level " lvl ": " substr($0, length(p[1]) + 3); next }
    { print }
  ' "$BOLT"
fi

# Zeus paths (models/, micro-models/, scripts/, templates/) are relative to the plugin root, not the project.
printf '\nZeus root (paths above are under it): %s\n' "$ROOT"

if [ -r "$MEM" ]; then
  printf '\nProject memory index (.zeus/memory/):\n'
  # Cap at 60 lines: the index points to files, it never holds the facts. Drop its own title and blank lines.
  head -n 60 "$MEM" | grep -v -e '^# ' -e '^[[:space:]]*$'
fi

exit 0
