#!/bin/sh
# Checks scripts/zeus-init.sh on a temp project: keeps user text, adds one Zeus block, is safe to re-run.
set -eu
ZEUS="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"
printf '# My project\nkeep me\n' > "$T/CLAUDE.md"

sh "$ZEUS/scripts/zeus-init.sh" "$T" >/dev/null
sh "$ZEUS/scripts/zeus-init.sh" "$T" >/dev/null

fail() { echo "FAIL: $1" >&2; exit 1; }
grep -q 'keep me' "$T/CLAUDE.md" || fail "user text lost"
[ "$(grep -c 'zeus:start' "$T/CLAUDE.md")" -eq 1 ] || fail "CLAUDE.md block count"
[ "$(grep -c 'zeus:start' "$T/AGENTS.md")" -eq 1 ] || fail "AGENTS.md block count"
for f in MEMORY decisions preferences stack gotchas; do
  [ -f "$T/.zeus/memory/$f.md" ] || fail "missing $f.md"
done
[ "$(grep -cx '.zeus/visual/out/' "$T/.gitignore")" -eq 1 ] || fail ".gitignore entry"

# Hook prints core rules and the memory index from inside the project.
OUT="$(cd "$T" && CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh")"
echo "$OUT" | grep -q '# Zeus is active' || fail "hook: core rules"
echo "$OUT" | grep -q 'Project memory index' || fail "hook: memory index"

rm -rf "$T"
echo "init test passed"
