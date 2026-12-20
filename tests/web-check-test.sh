#!/bin/sh
# Test scripts/web-check.mjs: the good page passes, the bad page fails on the expected checks.
# Needs Playwright with Chromium. Skips (exit 0) when Playwright is missing.
DIR=$(cd "$(dirname "$0")" && pwd)
CHECK="$DIR/../scripts/web-check.mjs"
F="$DIR/fixtures/web"
node -e "require('playwright')" 2>/dev/null || { echo "web-check test skipped: no playwright"; exit 0; }

node "$CHECK" "file://$F/good.html" > /tmp/zeus-web-good.txt || { echo "good page should pass"; cat /tmp/zeus-web-good.txt; exit 1; }
out=$(node "$CHECK" "file://$F/bad.html")
[ $? -eq 1 ] || { echo "bad page should exit 1"; echo "$out"; exit 1; }
for check in title lang viewport 'img alt' json-ld console; do
  echo "$out" | grep -q "fail  $check" || { echo "missing fail: $check"; echo "$out"; exit 1; }
done
echo "web-check test ok"
