#!/bin/sh
# Ask a local micro model (T1). Usage: ask.sh [-t task] "<prompt>" [model]
#   -t task   prepend prompts/<task>.md (triage, commit, summarise). "-" as prompt reads stdin.
#   Example:  git diff --staged | sh ask.sh -t commit -
# Needs Ollama on localhost:11434. Exits 2 if it is not reachable, so callers can fall back to T2.
HERE=$(cd "$(dirname "$0")" && pwd)
TASK=""
if [ "${1:-}" = "-t" ]; then TASK="$2"; shift 2; fi
PROMPT="${1:-}"
[ "$PROMPT" = "-" ] && PROMPT=$(cat)
MODEL="${2:-${ZEUS_LOCAL_MODEL:-qwen2.5-coder:1.5b}}"
URL="${ZEUS_LOCAL_URL:-http://localhost:11434}"

[ -z "$PROMPT" ] && { echo "usage: ask.sh [-t task] \"<prompt>\" [model]" >&2; exit 1; }
if [ -n "$TASK" ]; then
  [ -r "$HERE/prompts/$TASK.md" ] || { echo "no prompt: $HERE/prompts/$TASK.md" >&2; exit 1; }
  PROMPT="$(cat "$HERE/prompts/$TASK.md")
$PROMPT"
fi
curl -sf "$URL/api/tags" >/dev/null 2>&1 || { echo "local model not reachable at $URL" >&2; exit 2; }

# Build JSON safely with python3 if present, else jq.
if command -v python3 >/dev/null 2>&1; then
  BODY=$(python3 -c 'import json,sys; print(json.dumps({"model":sys.argv[1],"prompt":sys.argv[2],"stream":False}))' "$MODEL" "$PROMPT")
  curl -sf "$URL/api/generate" -d "$BODY" | python3 -c 'import json,sys; print(json.load(sys.stdin)["response"])'
elif command -v jq >/dev/null 2>&1; then
  jq -n --arg m "$MODEL" --arg p "$PROMPT" '{model:$m,prompt:$p,stream:false}' \
    | curl -sf "$URL/api/generate" -d @- | jq -r .response
else
  echo "need python3 or jq" >&2; exit 1
fi
