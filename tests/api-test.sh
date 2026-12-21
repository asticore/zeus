#!/bin/sh
# Test scripts/api.mjs against a local stub API: list, help, GET with --pick, write guards, auth, index, MCP mode.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
API="$ROOT/scripts/api.mjs"
T=$(mktemp -d)
trap 'kill "$STUB" 2>/dev/null; rm -rf "$T"' EXIT
fail() { echo "FAIL: $1" >&2; exit 1; }

# Stub API: echoes method, path, query and auth header; /items/7 returns a nested object.
PORT_FILE="$T/port"
node -e "
const s=require('http').createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{
  r.setHeader('content-type','application/json');
  if(q.url.startsWith('/v1/items/7')) return r.end(JSON.stringify({id:7,name:'lamp',price:{cents:1999},secret:'x'}));
  r.end(JSON.stringify({method:q.method,url:q.url,auth:q.headers.authorization||null,body:b}));});});
s.listen(0,()=>require('fs').writeFileSync('$PORT_FILE',String(s.address().port)));
setTimeout(()=>s.close(),20000);" &
STUB=$!
i=0; while [ ! -s "$PORT_FILE" ] && [ $i -lt 50 ]; do sleep 0.1; i=$((i + 1)); done
PORT=$(cat "$PORT_FILE")

mkdir -p "$T/.zeus/apis"
sed "s#https://api.example.com/v1#http://127.0.0.1:$PORT/v1#" "$ROOT/templates/apis/example.json" > "$T/.zeus/apis/shop.json"
cd "$T"
export HOME="$T/home"

node "$API" list | grep -q '| shop | get_item, search, create_item, delete_item | SHOP_API_KEY |' || fail "list"
node "$API" shop --help | grep -q 'get_item' || fail "help"
node "$API" shop get_item id=7 2>/dev/null && fail "missing key should fail"
export SHOP_API_KEY=k
out=$(node "$API" shop get_item id=7)
[ "$out" = '{"id":7,"name":"lamp","price":{"cents":1999}}' ] || fail "spec pick: $out"
out=$(node "$API" shop get_item id=7 --pick price.cents)
[ "$out" = '1999' ] || fail "flag pick: $out"
node "$API" shop search q="red shoes" --pick url | grep -q 'q=red+shoes' || fail "query string"
node "$API" shop search q=x --pick auth | grep -q 'Bearer k' || fail "auth header"
node "$API" shop create_item json='{"name":"cup"}' 2>/dev/null && fail "POST without --yes should fail"
node "$API" shop create_item json='{"name":"cup"}' --yes --pick body | grep -q 'cup' || fail "POST body"
node "$API" shop delete_item id=1 --yes 2>/dev/null && fail "DELETE without --force should fail"
node "$API" shop delete_item id=1 --force --pick method | grep -q DELETE || fail "DELETE"
node "$API" index >/dev/null
grep -q '| shop |' .zeus/apis/INDEX.md || fail "index"

mcp=$(printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_item","arguments":{"id":"7"}}}' \
  '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_item","arguments":{}}}' | node "$API" --mcp shop)
echo "$mcp" | grep -q '"name":"search"' || fail "mcp tools/list"
echo "$mcp" | grep -q 'lamp' || fail "mcp tools/call"
echo "$mcp" | grep -q '"isError":true' || fail "mcp error stays in server"
echo "api test ok"
