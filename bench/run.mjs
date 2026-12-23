// Zeus token benchmark. Runs each task in bench/tasks.json twice, in fresh copies of bench/fixture:
// once with plain Claude Code ("base") and once with the Zeus plugin loaded ("zeus").
// Records tokens, cost, turns, time and pass/fail, then prints a markdown table.
//
// Usage: node bench/run.mjs [--model haiku] [--runs 1] [--only bugfix,review] [--tag v1] [--slash] [--arms base,zeus]
// --slash: the zeus arm types `/zeus <prompt>`, as a person would.
// Needs the `claude` CLI, signed in. It spends real tokens: start with --model haiku.
// User settings and their plugins are skipped (--setting-sources project) so the
// only difference between the two arms is Zeus.
// Each run works in its own folder under the OS temp dir; the OS clears those.

import { execSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ZEUS = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const model = opt('model', 'haiku');
const runs = Number(opt('runs', '1'));
const only = opt('only', '');
const tag = opt('tag', '');
const arms = opt('arms', 'base,zeus').split(',');
const slash = args.includes('--slash');
const tasks = JSON.parse(readFileSync(join(ZEUS, 'bench/tasks.json'), 'utf8'))
  .filter((t) => !only || only.split(',').includes(t.id));

const TOOLS = 'Read,Edit,Write,Glob,Grep,Agent,Skill,Bash(node *),Bash(git *),Bash(npm *),Bash(grep *),Bash(sed *),Bash(cat *),Bash(ls *)';
const GIT = 'git -c user.email=bench@example.com -c user.name=bench';

function prepare(arm) {
  const dir = mkdtempSync(join(tmpdir(), `zeus-bench-${arm}-`));
  cpSync(join(ZEUS, 'bench/fixture'), dir, { recursive: true });
  const sh = (c) => execSync(c, { cwd: dir, stdio: 'ignore' });
  sh(`git init -q && git add -A && ${GIT} commit -qm init`);
  if (arm === 'zeus') {
    sh(`sh "${join(ZEUS, 'scripts/zeus-init.sh')}" .`);
    sh(`git add -A && ${GIT} commit -qm zeus`);
  }
  return dir;
}

function runOne(task, arm) {
  const dir = prepare(arm);
  if (task.setup) execSync(task.setup, { cwd: dir, stdio: 'ignore' });
  const prompt = slash && arm === 'zeus' ? `/zeus ${task.prompt}` : task.prompt;
  const cli = ['-p', prompt, '--model', model, '--output-format', 'json',
    '--setting-sources', 'project', '--allowedTools', TOOLS];
  if (arm === 'zeus') cli.push('--plugin-dir', ZEUS);
  const t0 = Date.now();
  const r = spawnSync('claude', cli, { cwd: dir, encoding: 'utf8', timeout: 600000, maxBuffer: 64 << 20 });
  let out;
  try { out = JSON.parse(r.stdout); } catch { out = { result: '', is_error: true }; }
  const pass = task.check
    ? spawnSync('sh', ['-c', task.check], { cwd: dir }).status === 0
    : new RegExp(task.check_output, 'im').test(out.result || '');
  const u = out.usage || {};
  return {
    task: task.id, arm, model, pass: pass && !out.is_error,
    input: u.input_tokens || 0, cache_write: u.cache_creation_input_tokens || 0,
    cache_read: u.cache_read_input_tokens || 0, output: u.output_tokens || 0,
    cost_usd: out.total_cost_usd || 0, turns: out.num_turns || 0,
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

const rows = [];
for (const task of tasks) for (let n = 0; n < runs; n++) for (const arm of arms) {
  const row = runOne(task, arm);
  rows.push(row);
  console.error(`${row.task} ${row.arm} ${row.pass ? 'pass' : 'FAIL'} $${row.cost_usd.toFixed(4)} out=${row.output}`);
}

mkdirSync(join(ZEUS, 'bench/results'), { recursive: true });
const stamp = new Date().toISOString().slice(0, 10);
const rel = `bench/results/${stamp}-${model}${tag ? '-' + tag : ''}.jsonl`;
writeFileSync(join(ZEUS, rel), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');

// Summary: mean per task and arm.
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const lines = ['| task | arm | pass | input+cache | output | cost USD | turns | s |', '|---|---|---|---|---|---|---|---|'];
const totals = { base: 0, zeus: 0 };
for (const task of tasks) for (const arm of arms) {
  const rs = rows.filter((r) => r.task === task.id && r.arm === arm);
  const cost = mean(rs.map((r) => r.cost_usd));
  totals[arm] += cost;
  lines.push(`| ${task.id} | ${arm} | ${rs.filter((r) => r.pass).length}/${rs.length} | ${Math.round(mean(rs.map((r) => r.input + r.cache_write + r.cache_read)))} | ${Math.round(mean(rs.map((r) => r.output)))} | ${cost.toFixed(4)} | ${mean(rs.map((r) => r.turns)).toFixed(1)} | ${mean(rs.map((r) => r.seconds)).toFixed(1)} |`);
}
const delta = totals.base ? ((totals.zeus - totals.base) / totals.base) * 100 : 0;
lines.push('', `Total cost: base $${totals.base.toFixed(4)}, zeus $${totals.zeus.toFixed(4)} (${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%). Raw rows: ${rel}`);
console.log(lines.join('\n'));
