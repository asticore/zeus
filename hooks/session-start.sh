#!/bin/sh
# Zeus SessionStart hook.
# Prints core/ZEUS.md (always-on rules), the check-in rule, the bolt voice rules for the chosen level,
# the plugin root, then the project's memory index if the project has one.
# Pure POSIX sh, no dependencies, exits 0 on any failure so it never blocks a session.

ROOT="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
CORE="$ROOT/core/ZEUS.md"
BOLT="$ROOT/core/BOLT.md"
CHECKIN="$ROOT/core/CHECKIN.md"
MEM=".zeus/memory/MEMORY.md"

# setting <env value> <file name>: the env value, then .zeus/<name> (project), then ~/.zeus/<name> (user).
setting() {
  val="$1"
  for f in ".zeus/$2" "${ZEUS_HOME:-$HOME/.zeus}/$2"; do
    [ -z "$val" ] && [ -r "$f" ] && val=$(tr -d ' \r\n' < "$f")
  done
  printf '%s' "$val"
}

[ -r "$CORE" ] && cat "$CORE"

# Check-in mode: ask (default) | on | off. Prints the one line for the mode, nothing when off.
MODE=$(setting "${ZEUS_CHECKIN:-}" checkin)
case "$MODE" in ask|on|off) ;; *) MODE=ask ;; esac
[ -r "$CHECKIN" ] && sed -n "s/^$MODE: /7. /p" "$CHECKIN"

# Voice level, default full.
LEVEL=$(setting "${ZEUS_BOLT:-}" bolt)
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
printf '\nZeus root (paths above): %s\n' "$ROOT"

if [ -r "$MEM" ]; then
  printf '\nProject memory index (.zeus/memory/):\n'
  # Cap at 60 lines: the index points to files, it never holds the facts. Drop its own title and blank lines.
  head -n 60 "$MEM" | grep -v -e '^# ' -e '^[[:space:]]*$'
fi

exit 0
