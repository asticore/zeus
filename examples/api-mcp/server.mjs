#!/usr/bin/env node
// Lean API bridge: one file, no dependencies, three calls. Two ways to use the same code:
//   CLI (T0, zero schema tokens):  node server.mjs get /items/42
//                                  node server.mjs search "red shoes"
//                                  node server.mjs create '{"name":"x"}'
//   MCP server over stdio:         node server.mjs        (register in .mcp.json, see README.md)
// Config from the environment only: API_BASE_URL (required), API_KEY (optional, sent as a Bearer token).
// Adapt the three calls in CALLS to your API. Keep it to the calls you use.
import { createInterface } from 'node:readline';

const BASE = process.env.API_BASE_URL;
const KEY = process.env.API_KEY;

async function request(method, path, body) {
  if (!BASE) throw new Error('API_BASE_URL is not set');
  const res = await fetch(new URL(path, BASE), {
    method,
    headers: { 'content-type': 'application/json', ...(KEY ? { authorization: `Bearer ${KEY}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} -> HTTP ${res.status}: ${text.slice(0, 200)}`);
  return text;
}

// Each call: a one-line description, a JSON schema for its input, and the handler.
// Short descriptions keep the MCP schema cost low.
const CALLS = {
  get: {
    description: 'GET a resource by path, e.g. /items/42',
    schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
    run: ({ path }) => request('GET', path),
  },
  search: {
    description: 'Search items by text',
    schema: { type: 'object', properties: { q: { type: 'string' } }, required: ['q'] },
    run: ({ q }) => request('GET', `/search?q=${encodeURIComponent(q)}`),
  },
  create: {
    description: 'Create an item from a JSON object',
    schema: { type: 'object', properties: { item: { type: 'object' } }, required: ['item'] },
    run: ({ item }) => request('POST', '/items', item),
  },
};

// CLI mode.
const [cmd, arg] = process.argv.slice(2);
if (cmd) {
  const input = cmd === 'get' ? { path: arg } : cmd === 'search' ? { q: arg } : cmd === 'create' ? { item: JSON.parse(arg || '{}') } : null;
  if (!input) { console.error('usage: server.mjs [get <path> | search <text> | create <json>]'); process.exit(1); }
  try { console.log(await CALLS[cmd].run(input)); } catch (e) { console.error(e.message); process.exit(1); }
} else {
  // MCP mode: JSON-RPC 2.0, one message per line on stdin and stdout.
  const send = (msg) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...msg })}\n`);
  const rl = createInterface({ input: process.stdin });
  rl.on('line', async (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'parse error' } }); }
    const { id, method, params } = msg;
    if (id === undefined) return; // notification, e.g. notifications/initialized
    if (method === 'initialize') {
      return send({ id, result: { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'api', version: '1.0.0' } } });
    }
    if (method === 'ping') return send({ id, result: {} });
    if (method === 'tools/list') {
      return send({ id, result: { tools: Object.entries(CALLS).map(([name, c]) => ({ name, description: c.description, inputSchema: c.schema })) } });
    }
    if (method === 'tools/call') {
      const call = CALLS[params?.name];
      if (!call) return send({ id, error: { code: -32602, message: `unknown tool: ${params?.name}` } });
      try {
        return send({ id, result: { content: [{ type: 'text', text: await call.run(params.arguments || {}) }] } });
      } catch (e) {
        return send({ id, result: { content: [{ type: 'text', text: e.message }], isError: true } });
      }
    }
    send({ id, error: { code: -32601, message: `method not found: ${method}` } });
  });
}
