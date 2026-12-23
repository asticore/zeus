#!/bin/sh
# Check .zeus/memory health (T0). Usage: sh memory-check.sh [project-dir]
# Reports: files over 4 KB, now.md lines past 7 days, files not in MEMORY.md, index links to missing files, duplicate entries.
# Exit 1 when anything needs a fix.
DIR="${1:-.}"
MEM="$DIR/.zeus/memory"
[ -d "$MEM" ] || { echo "no $MEM (run /zeus:init)"; exit 0; }
IDX="$MEM/MEMORY.md"
problems=0

for f in "$MEM"/*.md; do
  [ -e "$f" ] || continue
  name=$(basename "$f")
  size=$(wc -c < "$f" | tr -d ' ')
  if [ "$size" -gt 4096 ]; then echo "big      $name ($size bytes): compact or split"; problems=$((problems + 1)); fi
  if [ "$name" != "MEMORY.md" ] && ! grep -q "$name" "$IDX" 2>/dev/null; then
    echo "unlisted $name: add a line to MEMORY.md"; problems=$((problems + 1))
  fi
done

# Index entries look like "- name.md: ..." or "- [name.md](name.md) - ...".
if [ -r "$IDX" ]; then
  # Matches contain no spaces (see the pattern), so word splitting is safe here.
  # shellcheck disable=SC2013
  for ref in $(grep -oE '[A-Za-z0-9_.-]+\.md' "$IDX" | sort -u); do
    [ "$ref" = "MEMORY.md" ] && continue
    [ "$ref" = "now.md" ] && continue   # short-term, git-ignored: missing on a fresh clone
    [ -e "$MEM/$ref" ] && continue
    echo "dangling MEMORY.md points to $ref, which does not exist"; problems=$((problems + 1))
  done
fi

# Short-term entries older than 7 days: finish, move or drop them. GNU date, then BSD date.
WEEK=$(date -d '7 days ago' +%Y%m%d 2>/dev/null || date -v-7d +%Y%m%d)
if [ -r "$MEM/now.md" ]; then
  old=$(grep -oE '^(- )?[0-9]{4}-[0-9]{2}-[0-9]{2} ' "$MEM/now.md" | tr -d ' -' | awk -v w="$WEEK" '$1 < w' | wc -l | tr -d ' ')
  if [ "$old" -gt 0 ]; then echo "old      now.md: $old lines past 7 days"; problems=$((problems + 1)); fi
fi

# Same entry text twice, ignoring the date and source.
dups=$(cat "$MEM"/*.md | grep -E '^(- )?[0-9]{4}-[0-9]{2}-[0-9]{2} ' | sed -E 's/^(- )?[0-9-]+ //; s/ \([^)]*\)$//' | sort | uniq -d)
if [ -n "$dups" ]; then
  echo "$dups" | while read -r d; do echo "duplicate \"$d\""; done
  problems=$((problems + 1))
fi

[ "$problems" -eq 0 ] && echo "memory ok" && exit 0
exit 1
