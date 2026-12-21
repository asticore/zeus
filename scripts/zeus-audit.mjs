#!/usr/bin/env node
// Zeus token audit (T0). Usage: node scripts/zeus-audit.mjs [project-dir]
// Estimates the tokens each always-loaded source adds to a request (about 4 chars per token).
// Exact numbers: /context in Claude Code. No dependencies.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const dir = process.argv[2] || '.';
const home = homedir();
const tok = (s) => Math.round(s.length / 4);
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return null; } };
const rows = [];
const add = (source, tokens, note = '') => { if (tokens) rows.push({ source, tokens, note }); };

for (const f of ['CLAUDE.md', 'AGENTS.md', 'CLAUDE.local.md', '.claude/CLAUDE.md']) {
  const s = read(join(dir, f));
  if (s) add(f, tok(s), `${s.split('\n').length} lines`);
}
const userRules = read(join(home, '.claude', 'CLAUDE.md'));
if (userRules) add('~/.claude/CLAUDE.md', tok(userRules), 'every project');

const memDir = join(dir, '.zeus', 'memory');
const idx = read(join(memDir, 'MEMORY.md'));
if (idx) add('.zeus/memory/MEMORY.md', tok(idx.split('\n').slice(0, 60).join('\n')), 'index, loaded each session');
if (existsSync(memDir)) {
  for (const f of readdirSync(memDir)) {
    const size = statSync(join(memDir, f)).size;
    if (size > 4096) rows.push({ source: `.zeus/memory/${f}`, tokens: 0, note: `over 4 KB (${size} bytes): compact` });
  }
}

// MCP servers: each one adds its tool schemas unless the host defers them.
const servers = new Set();
for (const p of [join(dir, '.mcp.json'), join(home, '.claude.json'), join(dir, '.claude', 'settings.json'), join(home, '.claude', 'settings.json')]) {
  const s = read(p);
  if (!s) continue;
  try { for (const k of Object.keys(JSON.parse(s).mcpServers || {})) servers.add(k); } catch { /* not JSON */ }
}
if (servers.size) rows.push({ source: `MCP servers (${servers.size})`, tokens: 0, note: `${[...servers].join(', ')}: run /context for schema cost` });

// Skills: the description of each model-invocable skill is listed in context.
const skillDirs = [join(dir, '.claude', 'skills'), join(home, '.claude', 'skills')];
let listed = 0, chars = 0, hidden = 0;
for (const d of skillDirs) {
  if (!existsSync(d)) continue;
  for (const name of readdirSync(d)) {
    const s = read(join(d, name, 'SKILL.md'));
    if (!s) continue;
    if (/^disable-model-invocation:\s*true/m.test(s)) { hidden++; continue; }
    const m = /^description:\s*(.*)$/m.exec(s);
    listed++; chars += (m ? m[1].length : 0) + name.length + 10;
  }
}
if (listed) add(`skills listed (${listed})`, Math.round(chars / 4), `${hidden} hidden with disable-model-invocation`);

const agentDir = join(dir, '.claude', 'agents');
if (existsSync(agentDir)) {
  let n = 0, c = 0;
  for (const f of readdirSync(agentDir)) {
    const m = /^description:\s*(.*)$/m.exec(read(join(agentDir, f)) || '');
    if (m) { n++; c += m[1].length + f.length + 10; }
  }
  add(`agents listed (${n})`, Math.round(c / 4));
}

// Plugins that overlap with Zeus. Who owns what: refs/integrations.md.
const KNOWN = ['caveman', 'superpowers', 'andrej-karpathy-skills', 'token-optimizer', 'claude-security'];
const found = new Set();
const scan = (d, depth) => {
  if (depth > 3 || !existsSync(d)) return;
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    let isDir = false;
    try { isDir = statSync(p).isDirectory(); } catch { continue; }
    if (!isDir) continue;
    const hit = KNOWN.find((k) => name === k || name.startsWith(`${k}-`) || name.startsWith(`${k}@`));
    if (hit) found.add(hit); else scan(p, depth + 1);
  }
};
scan(join(home, '.claude', 'plugins'), 0);
const apis = existsSync(join(dir, '.zeus', 'apis')) ? readdirSync(join(dir, '.zeus', 'apis')).filter((f) => f.endsWith('.json')).length : 0;

rows.sort((a, b) => b.tokens - a.tokens);
const total = rows.reduce((t, r) => t + r.tokens, 0);
for (const r of rows) console.log(`${String(r.tokens).padStart(6)}  ${r.source.padEnd(30)} ${r.note}`);
console.log(`${String(total).padStart(6)}  total estimated (plugins and built-in tools not counted)`);
if (found.size) console.log(`overlap: ${[...found].join(', ')} installed. Who owns what: refs/integrations.md`);
console.log(`saved APIs: ${apis} in .zeus/apis (0 schema tokens). MCP servers cost their schemas every request.`);
