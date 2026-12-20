#!/usr/bin/env node
// Run a micro model's eval set. Usage: node micro-models/evals/run.mjs <agent> [--model <alias>]
// Each case runs headless in a fresh copy of bench/fixture with the Zeus plugin, as agent zeus:<agent>.
// Case fields: id, prompt, setup (sh, optional), expect / reject (regex on the answer), check (sh, exit 0 = pass).
// Regex flags: a leading (?i) means case-insensitive; (?s) and (?m) work the same way.
// Spends real tokens. Prints one line per case and the pass count; exit 1 if any case fails.
import { readFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const agent = process.argv[2];
const mi = process.argv.indexOf('--model');
const model = mi > 0 ? process.argv[mi + 1] : null;
if (!agent) { console.error('usage: run.mjs <agent> [--model <alias>]'); process.exit(1); }

const toRegex = (src) => {
  let flags = 'u';
  const m = /^\(\?([ism]+)\)/.exec(src);
  if (m) { flags += m[1]; src = src.slice(m[0].length); }
  return new RegExp(src, flags);
};

const cases = JSON.parse(readFileSync(join(here, `${agent}.json`), 'utf8'));
let pass = 0, cost = 0;
for (const c of cases) {
  const dir = mkdtempSync(join(tmpdir(), `zeus-eval-${agent}-`));
  cpSync(join(root, 'bench', 'fixture'), dir, { recursive: true });
  if (c.setup) spawnSync('sh', ['-c', c.setup], { cwd: dir });
  const cli = ['-p', '--plugin-dir', root, '--agent', `zeus:${agent}`, '--setting-sources', 'project',
    '--output-format', 'json', '--permission-mode', 'acceptEdits', '--allowedTools=Bash', c.prompt];
  if (model) cli.splice(1, 0, '--model', model);
  const r = spawnSync('claude', cli, { cwd: dir, encoding: 'utf8', timeout: 600000, maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  const why = [];
  try { const d = JSON.parse(r.stdout); out = d.result || ''; cost += d.total_cost_usd || 0; } catch { out = r.stdout || r.stderr || ''; why.push('run failed'); }
  if (c.expect && !toRegex(c.expect).test(out)) why.push('expect not met');
  if (c.reject && toRegex(c.reject).test(out)) why.push('reject matched');
  if (c.check && spawnSync('sh', ['-c', c.check], { cwd: dir }).status !== 0) why.push('check failed');
  if (!why.length) pass++;
  console.log(`${why.length ? 'FAIL' : 'pass'}  ${agent}/${c.id}${why.length ? `  ${why.join(', ')}: ${out.replace(/\s+/g, ' ').slice(0, 120)}` : ''}`);
  rmSync(dir, { recursive: true, force: true });
}
console.log(`${agent}: ${pass}/${cases.length} passed, $${cost.toFixed(4)}`);
process.exit(pass === cases.length ? 0 : 1);
