#!/usr/bin/env node
// Zeus API runner (T0). Saved API specs instead of MCP servers: zero schema tokens until used.
// Specs are JSON files in .zeus/apis/ (project) and ~/.zeus/apis/ (every project). Project wins.
//
//   node api.mjs list                          table of saved APIs and calls
//   node api.mjs <api> --help                  calls, params, auth for one API
//   node api.mjs <api> <call> key=value ...    run a call; prints JSON
//        --pick a.b,c[].d   keep only these fields (cuts tokens)
//        --yes              allow POST, PUT, PATCH        --force   allow DELETE
//        body=@file.json    send a file as the JSON body   json='{"a":1}'  send inline JSON
//   node api.mjs index                         write .zeus/apis/INDEX.md (the reference table)
//   node api.mjs --mcp <api>                   serve one API as an MCP server on stdio
//
// Spec format: see templates/apis/example.json. Secrets come only from environment variables
// named in the spec; a spec never holds a key. No dependencies.
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';
import { createInterface } from 'node:readline';

const DIRS = [join(process.cwd(), '.zeus', 'apis'), join(homedir(), '.zeus', 'apis')];

function loadAll() {
  const apis = new Map();
  for (const dir of DIRS) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const name = basename(f, '.json');
      if (apis.has(name)) continue;
      try { apis.set(name, { ...JSON.parse(readFileSync(join(dir, f), 'utf8')), name, file: join(dir, f) }); }
      catch (e) { console.error(`skip ${join(dir, f)}: ${e.message}`); }
    }
  }
  return apis;
}

// In MCP mode a failed call must not stop the server, so errors throw instead of exiting.
let mcpMode = false;
const die = (msg, code = 1) => {
  if (mcpMode) throw new Error(msg);
  console.error(msg);
  process.exit(code);
};

function authHeaders(api) {
  const a = api.auth;
  if (!a) return {};
  const value = process.env[a.env];
  if (!value) die(`${api.name}: set ${a.env} (see ${api.docs || api.file})`, 2);
  if (a.query) return {};
  return { [a.header || 'authorization']: a.scheme ? `${a.scheme} ${value}` : value };
}

function buildRequest(api, callName, args) {
  const call = api.calls?.[callName];
  if (!call) die(`${api.name}: no call "${callName}". Calls: ${Object.keys(api.calls || {}).join(', ')}`);
  const params = { ...args };
  const missing = (call.params || []).filter((p) => p.endsWith('!') && params[p.slice(0, -1)] === undefined).map((p) => p.slice(0, -1));
  if (missing.length) die(`${api.name} ${callName}: missing ${missing.join(', ')}`);
  let path = call.path.replace(/\{(\w+)\}/g, (_, k) => {
    if (params[k] === undefined) die(`${api.name} ${callName}: missing ${k}`);
    const v = encodeURIComponent(params[k]);
    delete params[k];
    return v;
  });
  const url = new URL(path.replace(/^\//, ''), api.base_url.endsWith('/') ? api.base_url : `${api.base_url}/`);
  let body;
  if (params.json !== undefined) { body = params.json; delete params.json; }
  else if (params.body !== undefined) { body = String(params.body).startsWith('@') ? readFileSync(params.body.slice(1), 'utf8') : params.body; delete params.body; }
  const method = (call.method || 'GET').toUpperCase();
  const queryKeys = method === 'GET' || method === 'DELETE' ? Object.keys(params) : (call.query || []).filter((k) => k in params);
  for (const k of queryKeys) { url.searchParams.set(k, params[k]); delete params[k]; }
  if (body === undefined && Object.keys(params).length) body = JSON.stringify(params);
  if (api.auth?.query) url.searchParams.set(api.auth.query, process.env[api.auth.env] || '');
  return { method, url, body, call };
}

// "--pick a.b,items[].id": keep only those paths. Works on objects and arrays.
function pick(data, spec) {
  const get = (obj, parts) => {
    if (!parts.length || obj === undefined || obj === null) return obj;
    const [head, ...rest] = parts;
    if (head.endsWith('[]')) {
      const arr = obj[head.slice(0, -2)];
      return Array.isArray(arr) ? arr.map((x) => get(x, rest)) : undefined;
    }
    return get(obj[head], rest);
  };
  const paths = spec.split(',').map((s) => s.trim()).filter(Boolean);
  const one = (obj) => (paths.length === 1 ? get(obj, paths[0].split('.')) : Object.fromEntries(paths.map((p) => [p, get(obj, p.split('.'))])));
  return Array.isArray(data) ? data.map(one) : one(data);
}

async function run(api, callName, args, flags) {
  const { method, url, body, call } = buildRequest(api, callName, args);
  if (['POST', 'PUT', 'PATCH'].includes(method) && !flags.yes) die(`${api.name} ${callName}: ${method} changes data. Re-run with --yes.`, 3);
  if (method === 'DELETE' && !flags.force) die(`${api.name} ${callName}: DELETE. Re-run with --force.`, 3);
  const res = await fetch(url, {
    method,
    headers: { accept: 'application/json', ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(api.headers || {}), ...authHeaders(api) },
    body,
  });
  const text = await res.text();
  if (!res.ok) die(`${method} ${url.pathname} -> HTTP ${res.status}: ${text.slice(0, 300)}`, 4);
  let parsed;
  try { parsed = JSON.parse(text); } catch { return text; }
  const pickSpec = flags.pick || call.pick;
  return JSON.stringify(pickSpec ? pick(parsed, pickSpec) : parsed, null, flags.pretty ? 2 : 0);
}

function help(api) {
  const lines = [`${api.name}: ${api.description || ''}`, `base: ${api.base_url}`];
  if (api.auth) lines.push(`auth: env ${api.auth.env}${api.auth.query ? ` as ?${api.auth.query}=` : ` in ${api.auth.header || 'authorization'}`}`);
  if (api.docs) lines.push(`docs: ${api.docs}`);
  for (const [n, c] of Object.entries(api.calls || {})) {
    lines.push(`  ${n.padEnd(14)} ${(c.method || 'GET').padEnd(6)} ${c.path}  ${(c.params || []).join(' ')}  # ${c.description || ''}`);
  }
  lines.push(`example: node api.mjs ${api.name} ${Object.keys(api.calls || {})[0] || '<call>'} key=value --pick field`);
  return lines.join('\n');
}

function table(apis) {
  const rows = ['| API | Calls | Auth env | Spec | Checked |', '|-----|-------|----------|------|---------|'];
  for (const a of apis.values()) {
    rows.push(`| ${a.name} | ${Object.keys(a.calls || {}).join(', ')} | ${a.auth?.env || 'none'} | ${a.file.replace(homedir(), '~')} | ${a.checked || '?'} |`);
  }
  return rows.join('\n');
}

function serveMcp(api) {
  const send = (msg) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...msg })}\n`);
  const schema = (c) => {
    const props = {};
    const required = [];
    for (const p of c.params || []) {
      const name = p.replace(/!$/, '');
      props[name] = { type: 'string' };
      if (p.endsWith('!')) required.push(name);
    }
    if (!['GET', 'DELETE'].includes((c.method || 'GET').toUpperCase())) props.json = { type: 'string', description: 'JSON body' };
    return { type: 'object', properties: props, required };
  };
  createInterface({ input: process.stdin }).on('line', async (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'parse error' } }); }
    const { id, method, params } = msg;
    if (id === undefined) return;
    if (method === 'initialize') return send({ id, result: { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: api.name, version: '1.0.0' } } });
    if (method === 'ping') return send({ id, result: {} });
    if (method === 'tools/list') return send({ id, result: { tools: Object.entries(api.calls || {}).map(([n, c]) => ({ name: n, description: c.description || n, inputSchema: schema(c) })) } });
    if (method === 'tools/call') {
      try {
        // MCP clients ask the user before a tool call, so writes are allowed here.
        const text = await run(api, params?.name, params?.arguments || {}, { yes: true, force: false });
        return send({ id, result: { content: [{ type: 'text', text }] } });
      } catch (e) {
        return send({ id, result: { content: [{ type: 'text', text: e.message }], isError: true } });
      }
    }
    send({ id, error: { code: -32601, message: `method not found: ${method}` } });
  });
}

const argv = process.argv.slice(2);
const apis = loadAll();
const cmd = argv[0];

if (!cmd || cmd === '--help' || cmd === '-h') {
  console.log('usage: api.mjs list | index | <api> --help | <api> <call> key=value ... [--pick a.b] [--yes] [--force] | --mcp <api>');
} else if (cmd === 'list') {
  console.log(apis.size ? table(apis) : `no saved APIs in ${DIRS.join(' or ')}`);
} else if (cmd === 'index') {
  mkdirSync(DIRS[0], { recursive: true });
  const out = join(DIRS[0], 'INDEX.md');
  writeFileSync(out, `# Saved APIs\n\nGenerated by \`node scripts/api.mjs index\`. Run a call: \`node <plugin-root>/scripts/api.mjs <api> <call> key=value\`.\n\n${table(apis)}\n`);
  console.log(`wrote ${out}`);
} else if (cmd === '--mcp') {
  const api = apis.get(argv[1]) || die(`no API "${argv[1]}"`);
  mcpMode = true;
  serveMcp(api);
} else {
  const api = apis.get(cmd) || die(`no API "${cmd}". Saved: ${[...apis.keys()].join(', ') || 'none'} (node api.mjs list)`);
  if (!argv[1] || argv[1] === '--help') {
    console.log(help(api));
  } else {
    const args = {}, flags = {};
    for (let i = 2; i < argv.length; i++) {
      const a = argv[i];
      if (a === '--yes' || a === '--force' || a === '--pretty') flags[a.slice(2)] = true;
      else if (a === '--pick') flags.pick = argv[++i];
      else if (a.includes('=')) { const k = a.slice(0, a.indexOf('=')); args[k] = a.slice(k.length + 1); }
      else die(`bad argument "${a}": use key=value`);
    }
    console.log(await run(api, argv[1], args, flags));
  }
}
