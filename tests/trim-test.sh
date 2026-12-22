#!/bin/sh
# Test scripts/trim-hook.mjs: folds repeated long lines, keeps rare lines and code, saves the full output, never breaks.
ROOT=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
mkdir "$T/.zeus"
fail() { echo "FAIL: $1" >&2; exit 1; }

# hook <file with the command output>: runs the hook, prints the stdout the model would see, or nothing.
hook() {
  node -e '
    const fs = require("fs");
    const out = { stdout: fs.readFileSync(process.argv[1], "utf8"), stderr: "", interrupted: false };
    console.log(JSON.stringify({ cwd: process.argv[2], tool_use_id: "toolu_test1234", tool_response: out }));
  ' "$1" "$T" | node "$ROOT/scripts/trim-hook.mjs" | node -e '
    const s = require("fs").readFileSync(0, "utf8");
    if (s) { const r = JSON.parse(s).hookSpecificOutput.updatedToolOutput; if (r.interrupted !== false) process.exit(1); console.log(r.stdout); }
  '
}

i=0
while [ $i -lt 200 ]; do
  echo "2026-01-01T10:00:$i INFO api req=a1b2c3d$i GET /products status=200 ms=$i"
  [ $i -eq 120 ] && echo "2026-01-01T10:02:00 INFO config reloaded: pool.max 20 -> 2"
  i=$((i + 1))
done > "$T/log"
OUT=$(hook "$T/log")
echo "$OUT" | grep -q 'pool.max 20 -> 2' || fail "rare line lost"
echo "$OUT" | grep -q '+197 lines like the next one' || fail "no count"
echo "$OUT" | grep -q 'ms=199' || fail "last line lost"
[ "$(echo "$OUT" | wc -l)" -le 8 ] || fail "not folded"
[ "$(wc -l < "$T/.zeus/logs/out-test1234.log")" -eq 201 ] || fail "full output not saved"

[ -z "$(hook "$ROOT/scripts/quiet.mjs")" ] || fail "code was changed"
head -5 "$T/log" > "$T/short"
[ -z "$(hook "$T/short")" ] || fail "short output was changed"
[ -z "$(ZEUS_TRIM=off hook "$T/log")" ] || fail "ZEUS_TRIM=off ignored"
# Test output: passes are counted, the failure and the summary stay.
i=0
while [ $i -lt 60 ]; do printf '# Subtest: case %s\nok %s - case %s\n  ---\n  duration_ms: 1.5\n  ...\n' $i $i $i; i=$((i + 1)); done > "$T/tap"
printf '# Subtest: broken\nnot ok 61 - broken\n  ---\n  expected: 270\n  ...\n# fail 1\n' >> "$T/tap"
OUT=$(hook "$T/tap")
echo "$OUT" | grep -q 'hid 60 passing' || fail "passes not counted"
echo "$OUT" | grep -q 'not ok 61 - broken' || fail "failure lost"
echo "$OUT" | grep -q 'expected: 270' || fail "failure detail lost"
echo "$OUT" | grep -q '# fail 1' || fail "summary lost"
echo "$OUT" | grep -q 'duration_ms' && fail "pass detail shown"

# Big JSON list.
node -e 'console.log(JSON.stringify({rows:[...Array(200)].map((_,i)=>({id:i,name:"item "+i,ok:true}))},null,2))' > "$T/data.json"
OUT=$(hook "$T/data.json")
echo "$OUT" | grep -q '196 more items' || fail "json list not folded"
echo "$OUT" | grep -q '"item 199"' || fail "json last item lost"

# Read: data files are shortened, code files and ranged reads are not.
read_hook() {
  node -e '
    const content = require("fs").readFileSync(process.argv[1], "utf8");
    console.log(JSON.stringify({ tool_name: "Read", tool_input: JSON.parse(process.argv[2]), tool_response: { type: "text", file: { content } } }));
  ' "$T/log" "$1" | node "$ROOT/scripts/trim-hook.mjs"
}
read_hook '{"file_path":"/x/app.log"}' | grep -q 'zeus shortened this view' || fail "Read of a log not shortened"
[ -z "$(read_hook '{"file_path":"/x/app.js"}')" ] || fail "Read of code was changed"
[ -z "$(read_hook '{"file_path":"/x/app.log","offset":10}')" ] || fail "ranged Read was changed"

echo 'not json' | node "$ROOT/scripts/trim-hook.mjs" || fail "bad input must exit 0"
echo "trim test ok"
