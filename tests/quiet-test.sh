#!/bin/sh
# Test scripts/quiet.mjs: keeps failure lines and the tail, hides the rest, saves the full log, passes the exit code.
# The commands under test are passed in single quotes on purpose: quiet.mjs runs them in its own shell.
# shellcheck disable=SC2016
ROOT=$(cd "$(dirname "$0")/.." && pwd)
Q="$ROOT/scripts/quiet.mjs"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
cd "$T" || exit 1
mkdir .zeus
fail() { echo "FAIL: $1" >&2; exit 1; }

# 500 noise lines, one failure in the middle, a summary at the end; exit 1.
out=$(node "$Q" -- 'for i in $(seq 1 250); do echo "ok $i"; done; echo "FAIL src/cart.test.js"; echo "  expected 270, received 220"; for i in $(seq 251 500); do echo "ok $i"; done; echo "tests 501, failed 1"; exit 1')
code=$?
[ "$code" -eq 1 ] || fail "exit code $code"
echo "$out" | grep -q 'FAIL src/cart.test.js' || fail "failure line"
echo "$out" | grep -q 'expected 270, received 220' || fail "line after failure"
echo "$out" | grep -q 'tests 501, failed 1' || fail "tail"
echo "$out" | grep -q 'ok 100$' && fail "noise shown"
[ "$(echo "$out" | wc -l)" -le 30 ] || fail "too long: $(echo "$out" | wc -l) lines"
grep -q 'ok 100$' .zeus/logs/last.log || fail "full log not saved"

# Success: short output, "0 failed" is not a failure line.
out=$(node "$Q" -- 'for i in $(seq 1 100); do echo "pass $i"; done; echo "0 failed"') || fail "success exit"
[ "$(echo "$out" | wc -l)" -le 7 ] || fail "success output too long"

# --grep adds lines.
node "$Q" --grep 'pass 50$' -- 'for i in $(seq 1 100); do echo "pass $i"; done' | grep -q 'pass 50$' || fail "--grep"
echo "quiet test ok"
