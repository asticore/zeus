#!/bin/sh
# Measure Zeus's fixed context overhead: input tokens for a one-word prompt, with and without the plugin.
# Usage: sh bench/overhead.sh [model]   (default haiku; spends a few cents of real tokens)
MODEL="${1:-haiku}"
ROOT=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
cd "$T" || exit 1
count() {
  # shellcheck disable=SC2086
  claude -p $1 --model "$MODEL" --setting-sources project --output-format json "hi" < /dev/null \
    | python3 -c 'import json,sys; u=json.load(sys.stdin)["usage"]; print(u.get("input_tokens",0)+u.get("cache_read_input_tokens",0)+u.get("cache_creation_input_tokens",0))'
}
BASE=$(count "")
ZEUS=$(count "--plugin-dir $ROOT")
sh "$ROOT/scripts/zeus-init.sh" . >/dev/null 2>&1
INIT=$(count "--plugin-dir $ROOT")
echo "base $BASE | plugin $ZEUS (+$((ZEUS - BASE))) | plugin + init'd project $INIT (+$((INIT - BASE)))"
rm -rf "$T"
