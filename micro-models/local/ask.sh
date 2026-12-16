#!/bin/sh
# Ask a local micro model (T1). Usage: ask.sh "<prompt>" [model]
# Needs Ollama on localhost:11434. Exits 2 if it is not reachable, so callers can fall back to T2.
PROMPT="$1"
MODEL="${2:-${ZEUS_LOCAL_MODEL:-qwen2.5-coder:1.5b}}"
URL="${ZEUS_LOCAL_URL:-http://localhost:11434}"

[ -z "$PROMPT" ] && { echo "usage: ask.sh \"<prompt>\" [model]" >&2; exit 1; }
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
