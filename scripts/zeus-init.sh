#!/bin/sh
# Add Zeus to a project. Safe to re-run.
# Usage: sh zeus-init.sh [--claude-md] [project-dir]   (default: current directory)
# The rules block goes into AGENTS.md (read by Codex, Cursor, Gemini CLI and others).
# Claude Code users get the rules from the plugin, so CLAUDE.md is left alone unless --claude-md is given
# (for teammates who use Claude Code without the plugin). Each line in CLAUDE.md costs tokens on every request.
set -eu

ZEUS="$(cd "$(dirname "$0")/.." && pwd)"
TARGETS="AGENTS.md"
if [ "${1:-}" = "--claude-md" ]; then TARGETS="CLAUDE.md AGENTS.md"; shift; fi
DIR="${1:-.}"
cd "$DIR"

# 1. Memory and saved-scripts folders: copy templates, never overwrite existing files.
for sub in memory scripts; do
  mkdir -p ".zeus/$sub"
  for f in "$ZEUS"/templates/project/.zeus/"$sub"/*.md; do
    dest=".zeus/$sub/$(basename "$f")"
    [ -e "$dest" ] || cp "$f" "$dest"
  done
done

# 2. Zeus block: append once, or replace between markers.
BLOCK="$ZEUS/templates/project/AGENTS.md"
for target in $TARGETS; do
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

# 3. Ignore visual output, command logs and personal settings.
touch .gitignore
for ignore in .zeus/visual/out/ .zeus/logs/ .zeus/bolt .zeus/checkin .zeus/next .zeus/lean.json .zeus/memory/now.md .zeus/memory.db; do
  grep -qx "$ignore" .gitignore || printf '%s\n' "$ignore" >> .gitignore
done

echo "Zeus added to $(pwd). Next: run /zeus:init in Claude Code to detect the stack."
