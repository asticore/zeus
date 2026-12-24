#!/bin/sh
# Checks scripts/zeus-init.sh on a temp project: keeps user text, adds one Zeus block, is safe to re-run.
set -eu
ZEUS="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"
trap 'rm -r "$T"' EXIT
printf '# My project\nkeep me\n' > "$T/CLAUDE.md"

sh "$ZEUS/scripts/zeus-init.sh" "$T" >/dev/null
grep -q 'zeus:start' "$T/CLAUDE.md" && { echo "FAIL: CLAUDE.md changed without --claude-md" >&2; exit 1; }
sh "$ZEUS/scripts/zeus-init.sh" --claude-md "$T" >/dev/null
sh "$ZEUS/scripts/zeus-init.sh" --claude-md "$T" >/dev/null

fail() { echo "FAIL: $1" >&2; exit 1; }
grep -q 'keep me' "$T/CLAUDE.md" || fail "user text lost"
[ "$(grep -c 'zeus:start' "$T/CLAUDE.md")" -eq 1 ] || fail "CLAUDE.md block count"
[ "$(grep -c 'zeus:start' "$T/AGENTS.md")" -eq 1 ] || fail "AGENTS.md block count"
for f in MEMORY decisions preferences stack gotchas; do
  [ -f "$T/.zeus/memory/$f.md" ] || fail "missing $f.md"
done
[ "$(grep -cx '.zeus/visual/out/' "$T/.gitignore")" -eq 1 ] || fail ".gitignore entry"
[ -f "$T/.zeus/scripts/INDEX.md" ] || fail "missing scripts index"

# Hook prints core rules and the memory index from inside the project.
OUT="$(cd "$T" && CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh")"
echo "$OUT" | grep -q '^# Zeus' || fail "hook: core rules"
echo "$OUT" | grep -q 'Project memory index' && fail "hook: index lists empty memory files"
echo '- 2026-01-01 use tabs. (Ann)' >> "$T/.zeus/memory/preferences.md"
OUT="$(cd "$T" && CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh")"
echo "$OUT" | grep -q '^- preferences.md' || fail "hook: memory index"
echo "$OUT" | grep -q '^- gotchas.md' && fail "hook: index lists an empty memory file"
echo "$OUT" | grep -q '^- Level full: ' || fail "hook: default bolt level"
[ "$(cd "$T" && ZEUS_BOLT=off CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh" | grep -c 'Voice: bolt')" -eq 0 ] || fail "hook: bolt off"
(cd "$T" && printf 'ultra\n' > .zeus/bolt && CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh" | grep -q '^- Level ultra: ') || fail "hook: project bolt level"
rm -f "$T/.zeus/bolt"

# Check-in rule: asks by default, one line per mode, nothing when off. A project file beats the default.
hook() { (cd "$T" && CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh"); }
echo "$OUT" | grep -q '^7\. .*Check in with you' || fail "hook: check-in default"
[ "$(ZEUS_CHECKIN=off hook | grep -c '^7\. ')" -eq 0 ] || fail "hook: check-in off"
printf 'on\n' > "$T/.zeus/checkin"
hook | grep -q '^7\. .*show plain steps, wait' || fail "hook: project check-in mode"
rm -f "$T/.zeus/checkin"

# Next-task rule: on by default, nothing when off. The environment beats a project file.
echo "$OUT" | grep -q '^8\. .*Next:.*Schedule:' || fail "hook: next-task default"
printf 'off\n' > "$T/.zeus/next"
[ "$(hook | grep -c '^8\. ')" -eq 0 ] || fail "hook: next-task off"
ZEUS_NEXT=on hook | grep -q '^8\. ' || fail "hook: next-task environment"
hook | grep -q "^6\. .*until the user approves" || fail "hook: approval rule missing with next off"
rm -f "$T/.zeus/next"

# PowerShell hook (Windows without Git Bash) must print the same as the sh hook.
if command -v pwsh >/dev/null 2>&1; then
  PS_OUT="$(cd "$T" && CLAUDE_PLUGIN_ROOT="$ZEUS" pwsh -NoProfile -ExecutionPolicy Bypass -File "$ZEUS/hooks/session-start.ps1")"
  [ "$OUT" = "$PS_OUT" ] || fail "ps1 hook output differs from sh hook"
  echo "ps1 hook matches sh hook"
else
  echo "pwsh not installed: ps1 hook not checked"
fi

# memory-check: fresh memory passes, a dangling index line fails.
sh "$ZEUS/scripts/memory-check.sh" "$T" >/dev/null || fail "memory-check on fresh memory"
echo "- ghost.md: gone" >> "$T/.zeus/memory/MEMORY.md"
sh "$ZEUS/scripts/memory-check.sh" "$T" >/dev/null && fail "memory-check missed a dangling index line"

echo "init test passed"
