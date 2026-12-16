#!/bin/sh
# Add Zeus to a project. Safe to re-run.
# Usage: sh zeus-init.sh [project-dir]   (default: current directory)
set -eu

ZEUS="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${1:-.}"
cd "$DIR"

# 1. Memory folder: copy templates, never overwrite existing files.
mkdir -p .zeus/memory
for f in "$ZEUS"/templates/project/.zeus/memory/*.md; do
  dest=".zeus/memory/$(basename "$f")"
  [ -e "$dest" ] || cp "$f" "$dest"
done

# 2. Zeus block into CLAUDE.md and AGENTS.md: append once, or replace between markers.
BLOCK="$ZEUS/templates/project/CLAUDE.md"
for target in CLAUDE.md AGENTS.md; do
  if [ -f "$target" ] && grep -q '<!-- zeus:start -->' "$target"; then
    awk -v blockfile="$BLOCK" '
      /<!-- zeus:start -->/ { while ((getline line < blockfile) > 0) print line; skip=1; next }
      /<!-- zeus:end -->/   { skip=0; next }
      !skip { print }
    ' "$target" > "$target.zeus.tmp" && mv "$target.zeus.tmp" "$target"
  else
    [ -s "$target" ] && printf '\n' >> "$target"
    cat "$BLOCK" >> "$target"
  fi
done

# 3. Ignore visual output.
touch .gitignore
grep -qx '.zeus/visual/out/' .gitignore || printf '.zeus/visual/out/\n' >> .gitignore

echo "Zeus added to $(pwd). Next: run /zeus:init in Claude Code to detect the stack."
