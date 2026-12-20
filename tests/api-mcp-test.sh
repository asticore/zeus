#!/bin/sh
# Test examples/api-mcp/server.mjs: MCP handshake and tool list over stdio, a tool call and the CLI against a local stub API.
set -e
DIR=$(cd "$(dirname "$0")/.." && pwd)
SERVER="$DIR/examples/api-mcp/server.mjs"

out=$(printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"t","version":"1"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' | node "$SERVER")
echo "$out" | grep -q '"serverInfo"' || { echo "no initialize result"; echo "$out"; exit 1; }
for t in get search create; do echo "$out" | grep -q "\"name\":\"$t\"" || { echo "tool missing: $t"; exit 1; }; done

# Stub API on a free port.
PORT_FILE=$(mktemp)
node -e "
const s=require('http').createServer((q,r)=>{r.setHeader('content-type','application/json');r.end(JSON.stringify({url:q.url,auth:q.headers.authorization||null}))});
s.listen(0,()=>{require('fs').writeFileSync('$PORT_FILE',String(s.address().port))});
setTimeout(()=>s.close(),15000);" &
STUB=$!
i=0; while [ ! -s "$PORT_FILE" ] && [ $i -lt 50 ]; do sleep 0.1; i=$((i + 1)); done
PORT=$(cat "$PORT_FILE"); rm -f "$PORT_FILE"
export API_BASE_URL="http://127.0.0.1:$PORT" API_KEY=k

node "$SERVER" search "red shoes" | grep -q '/search?q=red%20shoes' || { echo "CLI search failed"; kill $STUB; exit 1; }
call=$(printf '%s\n' '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get","arguments":{"path":"/items/42"}}}' | node "$SERVER")
if ! echo "$call" | grep -q 'items/42' || ! echo "$call" | grep -q 'Bearer k'; then
  echo "MCP tools/call failed: $call"; kill $STUB; exit 1
fi
kill $STUB 2>/dev/null || true
echo "api-mcp test ok"
