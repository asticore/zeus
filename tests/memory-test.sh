#!/bin/sh
# Test the memory pieces: indexes in the hook, short-term notes, the checker, the SQL table, and the files /zeus points to.
set -eu
ZEUS="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"
trap 'rm -rf "$T"' EXIT
fail() { echo "FAIL: $1" >&2; exit 1; }
hook() { (cd "$T/app" && ZEUS_HOME="$T/home" CLAUDE_PLUGIN_ROOT="$ZEUS" sh "$ZEUS/hooks/session-start.sh"); }
mkdir -p "$T/app" "$T/home"
sh "$ZEUS/scripts/zeus-init.sh" "$T/app" >/dev/null

# Short-term notes are git-ignored, listed only when they hold something, and may be missing on a fresh clone.
grep -qx '.zeus/memory/now.md' "$T/app/.gitignore" || fail "now.md not ignored"
hook | grep -q 'now.md' && fail "empty now.md listed"
echo "- $(date +%Y-%m-%d) login page half done" >> "$T/app/.zeus/memory/now.md"
hook | grep -q '^- now.md' || fail "now.md not listed"
sh "$ZEUS/scripts/memory-check.sh" "$T/app" >/dev/null || fail "fresh short-term note reported"
echo '- 2020-01-01 forgotten' >> "$T/app/.zeus/memory/now.md"
sh "$ZEUS/scripts/memory-check.sh" "$T/app" | grep -q 'now.md: 1 lines past 7 days' || fail "old note not reported"
rm "$T/app/.zeus/memory/now.md"
sh "$ZEUS/scripts/memory-check.sh" "$T/app" >/dev/null || fail "missing now.md reported"
hook | grep -q 'now.md' && fail "missing now.md listed"

# Memory for every project is printed only when there is some.
hook | grep -q 'every project' && fail "user memory printed when there is none"
mkdir -p "$T/home/memory"
echo '- preferences.md: how I work' > "$T/home/memory/MEMORY.md"
echo '- 2026-01-01 Australian spelling. (me)' > "$T/home/memory/preferences.md"
hook | grep -A1 'every project' | grep -q '^- preferences.md' || fail "user memory not printed"
if command -v pwsh >/dev/null 2>&1; then
  (cd "$T/app" && ZEUS_HOME="$T/home" CLAUDE_PLUGIN_ROOT="$ZEUS" pwsh -NoProfile -File "$ZEUS/hooks/session-start.ps1") > "$T/ps.txt"
  hook > "$T/sh.txt"
  diff "$T/sh.txt" "$T/ps.txt" >&2 || fail "ps1 hook output differs from sh hook"
fi

# The SQL table: runs twice, finds text, hides expired notes.
python3 - "$ZEUS/templates/memory.sql" <<'PY' || fail "memory.sql"
import sqlite3, sys
db = sqlite3.connect(":memory:")
sql = open(sys.argv[1]).read()
db.executescript(sql)
db.executescript(sql)
db.execute("INSERT INTO notes (project, kind, text) VALUES ('shop', 'long', 'Prices include GST')")
db.execute("INSERT INTO notes (project, kind, text, expires) VALUES ('shop', 'short', 'GST page half done', '2020-01-01')")
find = "SELECT text FROM live_notes WHERE id IN (SELECT rowid FROM notes_fts WHERE notes_fts MATCH 'gst')"
assert db.execute(find).fetchall() == [("Prices include GST",)]
db.execute("DELETE FROM notes")
assert db.execute("SELECT count(*) FROM notes_fts WHERE notes_fts MATCH 'gst'").fetchone() == (0,)
PY

# Every file that /zeus sends work to exists.
for f in $(grep -oE '`(skills|models|scripts)/[a-z/-]+\.(md|mjs)' "$ZEUS/skills/zeus/SKILL.md" | tr -d '`') \
  skills/security/SKILL.md skills/slop/SKILL.md skills/web/SKILL.md skills/visual/SKILL.md; do
  [ -r "$ZEUS/$f" ] || fail "/zeus points to a missing file: $f"
done
echo "memory test ok"
