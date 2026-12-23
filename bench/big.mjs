// Zeus benchmark for big work: large tasks and a 22-prompt session (bench/big-tasks.json).
// Arms: base (plain Claude Code), zeus (this repo at HEAD), zeus+lean (with scripts/lean.mjs on), and any other plugin, for example caveman.
// Each run drives one live `claude` process per arm, sending the next prompt when the last one is answered.
// A hidden check then scores the finished folder. Cost covers the main model and every micro model.
//
// Usage: node bench/big.mjs [--model sonnet] [--runs 3] [--only session] [--tag v1] [--jobs 2] [--logs dir]
//                           [--arms base,zeus] [--rival caveman=/path/to/plugin]
//                           [--slash]  the zeus arms type `/zeus <prompt>` for every prompt
//        node bench/big.mjs --report <results.jsonl>
// It spends real tokens, far more than run.mjs. Rows are appended as they finish.
// - One warm-up call per arm fills the shared prompt cache, so the first arm to run does not pay for both.
// - Zeus runs from a copy without bench/, so it cannot read the checks.
// - All Bash commands are allowed, because a refused command costs a turn and hides the real difference.
//   Run it in a container or on a machine you can throw away.
// - A run that hits a usage limit or API error is reported, left out of the results, and stops the queue.

import { execSync, spawn, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BENCH = dirname(fileURLToPath(import.meta.url));
const ZEUS = join(BENCH, '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const TOOLS = 'Read,Edit,Write,Glob,Grep,Task,Agent,Skill,Bash';
const GIT = 'git -c user.email=bench@example.com -c user.name=bench';

function report(rows) {
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
  const arms = [...new Set(rows.map((r) => r.arm))].sort((a, b) => (b === 'base') - (a === 'base') || a.localeCompare(b));
  const out = ['| task | arm | checks passed | cost USD (each run) | mean cost | vs base | all tokens | output | cache write | main turns |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const task of [...new Set(rows.map((r) => r.task))]) {
    let base = 0;
    for (const arm of arms) {
      const rs = rows.filter((r) => r.task === task && r.arm === arm);
      if (!rs.length) continue;
      const m = (f) => Math.round(mean(rs.map(f))).toLocaleString('en-US');
      const cost = mean(rs.map((r) => r.cost_usd));
      if (arm === 'base') base = cost;
      const d = base ? (cost / base - 1) * 100 : NaN;
      out.push(`| ${task} | ${arm} | ${rs.map((r) => `${r.passed}/${r.total}`).join(', ')} | ${rs.map((r) => r.cost_usd.toFixed(3)).join(', ')} | ${cost.toFixed(3)} | ${arm === 'base' || !base ? '' : `${d >= 0 ? '+' : ''}${d.toFixed(1)}%`} | ${m((r) => r.input + r.cache_write + r.cache_read + r.output)} | ${m((r) => r.output)} | ${m((r) => r.cache_write)} | ${m((r) => r.turns)} |`);
    }
  }
  return out.join('\n');
}

const saved = opt('report', '');
if (saved) {
  console.log(report(readFileSync(saved, 'utf8').trim().split('\n').map((l) => JSON.parse(l))));
  process.exit(0);
}

const model = opt('model', 'sonnet');
const runs = Number(opt('runs', '1'));
const only = opt('only', '');
const tag = opt('tag', '');
const jobs = Number(opt('jobs', '2'));
const logs = opt('logs', '');
const slash = args.includes('--slash');
const arms = opt('arms', 'base,zeus').split(',');
const plugins = {};
if (opt('rival', '')) { const [name, dir] = opt('rival').split('='); plugins[name] = dir; arms.push(name); }
const tasks = JSON.parse(readFileSync(join(BENCH, 'big-tasks.json'), 'utf8')).filter((t) => !only || only.split(',').includes(t.id));
if (logs) mkdirSync(logs, { recursive: true });

const plugin = mkdtempSync(join(tmpdir(), 'zeus-plugin-'));
execSync(`git -C "${ZEUS}" archive HEAD -- . ":!bench" ":!.zeus" | tar -x -C "${plugin}"`);
plugins.zeus = plugin;
plugins['zeus+lean'] = plugin;

function prepare(task, arm) {
  const dir = mkdtempSync(join(tmpdir(), 'shop-'));
  cpSync(join(BENCH, task.fixture), dir, { recursive: true });
  if (task.setup) execSync(`node "${join(BENCH, task.setup)}" "${join(dir, 'app.log')}"`);
  const sh = (c) => execSync(c, { cwd: dir, stdio: 'ignore' });
  if (arm.startsWith('zeus')) sh(`sh "${join(plugin, 'scripts/zeus-init.sh')}" .`);
  if (arm === 'zeus+lean') sh(`node "${join(plugin, 'scripts/lean.mjs')}" on --project`);
  sh(`git init -q && git add -A && ${GIT} commit -qm init`);
  return dir;
}

// Sends the prompts one by one. Resolves with the last result event and the cost after each prompt.
function drive(dir, arm, prompts, logFile) {
  return new Promise((resolve) => {
    const cli = ['-p', '--model', model, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose',
      '--setting-sources', 'project', '--allowedTools', TOOLS];
    if (plugins[arm]) cli.push('--plugin-dir', plugins[arm]);
    const p = spawn('claude', cli, { cwd: dir, env: { ...process.env, CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: '1' } });
    const steps = [], tools = {};
    let last = null, buf = '', next = 0, turns = 0, denied = 0;
    const send = () => {
      if (next < prompts.length) p.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: prompts[next++] } }) + '\n');
      else p.stdin.end();
    };
    const timer = setTimeout(() => p.kill(), 60 * 60000);
    p.stdout.on('data', (d) => {
      buf += d;
      for (let k; (k = buf.indexOf('\n')) >= 0;) {
        const line = buf.slice(0, k);
        buf = buf.slice(k + 1);
        let e;
        try { e = JSON.parse(line); } catch { continue; }
        if (logFile && e.type !== 'stream_event') appendFileSync(logFile, line + '\n');
        if (e.type === 'assistant') for (const c of e.message.content) if (c.type === 'tool_use') tools[c.name] = (tools[c.name] || 0) + 1;
        if (e.type !== 'result') continue;
        last = e;
        turns += e.num_turns || 0;
        denied += (e.permission_denials || []).length;
        steps.push(Number(e.total_cost_usd.toFixed(5)));
        if (e.is_error) p.stdin.end(); else send();
      }
    });
    p.on('close', () => { clearTimeout(timer); resolve({ last, steps, turns, tools, denied }); });
    send();
  });
}

async function runOne(task, arm, n) {
  const dir = prepare(task, arm);
  const t0 = Date.now();
  const r = await drive(dir, arm, slash && arm.startsWith('zeus') ? task.prompts.map((p) => `/zeus ${p}`) : task.prompts, logs && join(logs, `${model}-${task.id}-${arm}-${n}.jsonl`));
  if (!r.last || r.last.is_error || r.steps.length !== task.prompts.length) {
    console.error(`${task.id} ${arm} #${n} ERROR, not recorded: ${(r.last && (r.last.result || r.last.subtype)) || 'no result'}`);
    return null;
  }
  const seconds = Math.round((Date.now() - t0) / 1000);
  let score = { passed: 0, total: 0, failed: ['check crashed'] };
  try { score = JSON.parse(spawnSync('node', [join(BENCH, task.check)], { cwd: dir, encoding: 'utf8', timeout: 120000 }).stdout); } catch { /* keep the crash score */ }
  const usage = Object.entries(r.last.modelUsage);
  const sum = (k) => usage.reduce((a, [, u]) => a + (u[k] || 0), 0);
  return {
    task: task.id, arm, model, run: n, ...score,
    cost_usd: r.last.total_cost_usd, turns: r.turns, seconds,
    input: sum('inputTokens'), cache_write: sum('cacheCreationInputTokens'), cache_read: sum('cacheReadInputTokens'), output: sum('outputTokens'),
    by_model: Object.fromEntries(usage.map(([k, u]) => [k, Number(u.costUSD.toFixed(5))])),
    tools: r.tools, denied: r.denied, cost_after_prompt: r.steps,
  };
}

for (const arm of arms) await drive(prepare(tasks[0], arm), arm, ['Say hi.'], '');

const rel = `bench/results/${new Date().toISOString().slice(0, 10)}-big-${model}${tag ? '-' + tag : ''}.jsonl`;
const rows = [];
const queue = [];
for (let n = 1; n <= runs; n++) for (const task of tasks) for (const arm of n % 2 ? arms : [...arms].reverse()) queue.push([task, arm, n]);
writeFileSync(join(ZEUS, rel), '', { flag: 'a' });
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let job; (job = queue.shift());) {
    const row = await runOne(...job);
    if (!row) { queue.length = 0; continue; } // likely a usage limit: do not burn through the queue
    rows.push(row);
    appendFileSync(join(ZEUS, rel), JSON.stringify(row) + '\n');
    console.error(`${row.task} ${row.arm} #${row.run} ${row.passed}/${row.total} $${row.cost_usd.toFixed(3)} turns=${row.turns} ${row.seconds}s ${row.failed.join('; ')}`);
  }
}));
console.log(`${report(rows)}\n\nRaw rows: ${rel} (${basename(plugin)})`);
