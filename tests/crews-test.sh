#!/bin/sh
# Test models/crews.md: every agent and skill file it names exists.
cd "$(dirname "$0")/.." || exit 1
fail() { echo "FAIL: $1" >&2; exit 1; }
rows=$(grep -E '^\| [a-z]+ \|' models/crews.md)
[ "$(echo "$rows" | wc -l)" -ge 10 ] || fail "too few rows"
crews=$(echo "$rows" | cut -d'|' -f3)
for a in $(echo "$crews" | sed 's/\[[^]]*\]//g; s/:[a-z]*//g' | tr -d '*>+'); do
  [ "$a" = main ] || [ -r "micro-models/agents/$a.md" ] || fail "no agent: $a"
done
for s in $(echo "$crews" | grep -o '\[[^]]*\]' | tr -d '[],'); do
  [ -r "skills/$s.md" ] || [ -r "skills/$s/SKILL.md" ] || fail "no skill: $s"
done
echo "crews test ok"
