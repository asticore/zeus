#!/bin/sh
# Zeus SessionStart hook.
# Prints core/ZEUS.md (always-on rules), the check-in and next-task rules, the bolt voice rules for the chosen level,
# the plugin root, then the memory indexes of the project and of the user, if they exist.
# Pure POSIX sh, no dependencies, exits 0 on any failure so it never blocks a session.

ROOT="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
CORE="$ROOT/core/ZEUS.md"
BOLT="$ROOT/core/BOLT.md"
CHECKIN="$ROOT/core/CHECKIN.md"
NEXT="$ROOT/core/NEXT.md"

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

# Next-task suggestions: on (default) | off.
MODE=$(setting "${ZEUS_NEXT:-}" next)
[ "$MODE" != off ] && [ -r "$NEXT" ] && sed -n 's/^on: /8. /p' "$NEXT"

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

# Memory index, without its title, blank lines and files that are still the empty template:
# reading a file with no facts costs a call. Capped at 60 lines: the index points to files, it never holds the facts.
# print_index <folder> <title>
print_index() {
  [ -r "$1/MEMORY.md" ] || return 0
  INDEX=$(head -n 60 "$1/MEMORY.md" | grep -v -e '^# ' -e '^[[:space:]]*$' | while IFS= read -r line; do
    f=$(printf '%s' "$line" | sed -n 's/^- \([A-Za-z0-9_.-]*\.md\).*/\1/p')
    [ "$f" = now.md ] && [ ! -e "$1/now.md" ] && continue
    if [ -n "$f" ] && cmp -s "$1/$f" "$ROOT/templates/project/.zeus/memory/$f"; then continue; fi
    printf '%s\n' "$line"
  done)
  [ -n "$INDEX" ] && printf '\n%s:\n%s\n' "$2" "$INDEX"
}
print_index .zeus/memory 'Project memory index (.zeus/memory/)'
print_index "${ZEUS_HOME:-$HOME/.zeus}/memory" "Memory for every project (${ZEUS_HOME:-$HOME/.zeus}/memory/)"

exit 0
