#!/bin/sh
# Test scripts/lean.mjs: adds denied tools, keeps the user's settings, undoes only its own entries.
ROOT=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
cd "$T" || exit 1
fail() { echo "FAIL: $1" >&2; exit 1; }
L="$ROOT/scripts/lean.mjs"
S=.claude/settings.local.json
mkdir .claude
printf '{\n  "model": "sonnet",\n  "permissions": {\n    "deny": [\n      "NotebookEdit"\n    ]\n  }\n}\n' > $S
cp $S before.json

node "$L" on --keep Workflow >/dev/null || fail "on"
grep -q '"CronCreate"' $S || fail "tool not denied"
grep -q '"Workflow"' $S && fail "--keep ignored"
grep -q '"model": "sonnet"' $S || fail "user setting lost"
node "$L" on | grep -q 'already on' || fail "second on"
node "$L" status | grep -q 'is on' || fail "status"
node "$L" off >/dev/null || fail "off"
cmp -s $S before.json || fail "off did not restore the settings"
node "$L" status | grep -q 'is off' || fail "status after off"
node "$L" on --project >/dev/null || fail "--project"
grep -q '"Workflow"' .claude/settings.json || fail "--project settings"
echo "lean test ok"
