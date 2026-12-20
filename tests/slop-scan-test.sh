#!/bin/sh
# Test scripts/slop-scan.mjs against fixtures: bad files must fail with the expected ids, good files must pass.
set -e
DIR=$(cd "$(dirname "$0")" && pwd)
SCAN="$DIR/../scripts/slop-scan.mjs"
F="$DIR/fixtures/slop"

out=$(node "$SCAN" "$F/bad.ts" "$F/bad.py" "$F/bad.html" "$F/bad.md" || true)
for id in C1 C2 C3 C7 C8 C11 C12 C14 U1 U3 U6 U9 U11 P1 P2 P3 P4; do
  echo "$out" | grep -q "  $id  " || { echo "missing $id"; echo "$out"; exit 1; }
done
echo "$out" | grep -q 'bad.py:4  fail  C3' || { echo "missing two-line except/pass"; exit 1; }
if echo "$out" | grep -q 'bad.md:7'; then echo "scanned inside a code fence"; exit 1; fi
node "$SCAN" "$F/bad.ts" >/dev/null && { echo "bad file should exit 1"; exit 1; }

node "$SCAN" "$F/good.ts" "$F/good.md" >/dev/null || { echo "good files should pass"; node "$SCAN" "$F/good.ts" "$F/good.md"; exit 1; }
node "$SCAN" --warn-only "$F/bad.ts" >/dev/null || { echo "--warn-only should exit 0"; exit 1; }

# Diff mode: only added lines count.
T=$(mktemp -d)
cd "$T"
git init -q && git config user.email t@t && git config user.name t
printf 'const x = 1;\n' > a.js && git add a.js && git commit -qm init
printf 'const x = 1;\ntry { go(); } catch (e) {}\n' > a.js
out=$(node "$SCAN" || true)
echo "$out" | grep -q 'a.js:2  fail  C3' || { echo "diff mode missed added line"; echo "$out"; exit 1; }
rm -rf "$T"
echo "slop-scan test ok"
