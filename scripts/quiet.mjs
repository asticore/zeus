#!/usr/bin/env node
// Zeus quiet runner (T0): run a noisy command, show only the lines that matter, keep the rest on disk.
// Usage: node quiet.mjs [--tail N] [--grep <regex>] [--max N] -- <command...>
//   Prints: the command, exit code, line count and log path; then lines that look like failures
//   (with 2 lines after each), lines matching --grep, and the last --tail lines (default 12; 4 on success).
//   The full output goes to .zeus/logs/last.log. Read more with grep on that file, not by re-running.
//   Exits with the command's exit code. No dependencies.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const sep = argv.indexOf('--');
if (sep < 0 || sep === argv.length - 1) {
  console.error('usage: quiet.mjs [--tail N] [--grep regex] [--max N] -- <command...>');
  process.exit(2);
}
const opts = argv.slice(0, sep);
const cmd = argv.slice(sep + 1).join(' ');
const opt = (name, def) => { const i = opts.indexOf(name); return i >= 0 ? opts[i + 1] : def; };
const max = Number(opt('--max', 40));
const extra = opt('--grep', null);

const FAIL = /\b(error|errors|failed|failure|fail|fatal|panic|exception|traceback|assert(ion)?(error)?|not ok|expected|received|undefined reference|cannot find|no such file|segmentation fault|denied|timed? ?out)\b|^\s*[✗✖×]|^\s*at .+:\d+:\d+\)?$|^E\s+|^FAIL\b|^\s*\d+\) /i;
// Lines that mention failure words but report none.
const BENIGN = /\b0 (failed|failures|errors?)\b|\bno errors?\b|\bfail(ed|ures)?: 0\b|\berrors?: 0\b/i;

const r = spawnSync(cmd, { shell: true, encoding: 'utf8', maxBuffer: 256 << 20, env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1', CI: process.env.CI || '1' } });
// Strip ANSI colors so the saved log greps cleanly.
const out = `${r.stdout || ''}${r.stderr || ''}`.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
const lines = out.split('\n');
if (lines.at(-1) === '') lines.pop();
const code = r.status ?? 1;

const dir = existsSync('.zeus') && statSync('.zeus').isDirectory() ? join('.zeus', 'logs') : join(process.env.TMPDIR || '/tmp', 'zeus-logs');
mkdirSync(dir, { recursive: true });
const log = join(dir, 'last.log');
writeFileSync(log, `$ ${cmd}\n${out}`);

const keep = new Set();
const re = extra ? new RegExp(extra, 'i') : null;
lines.forEach((l, i) => {
  if ((FAIL.test(l) && !BENIGN.test(l)) || (re && re.test(l))) for (let j = i; j <= Math.min(i + 2, lines.length - 1); j++) keep.add(j);
});
const tail = Number(opt('--tail', code === 0 && !re ? 4 : 12));
for (let i = Math.max(0, lines.length - tail); i < lines.length; i++) keep.add(i);

console.log(`$ ${cmd}`);
console.log(`exit ${code} | ${lines.length} lines | full log: ${log}`);
const picked = [...keep].sort((a, b) => a - b);
const shown = picked.length > max ? [...picked.slice(0, max - tail), ...picked.slice(-tail)] : picked;
let prev = -1;
const seen = new Set();
for (const i of shown) {
  if (i > prev + 1) console.log(`  ... ${i - prev - 1} lines`);
  // Repeated identical lines (same stack frame, same warning) print once.
  const text = lines[i].length > 300 ? `${lines[i].slice(0, 300)} ...` : lines[i];
  if (!seen.has(text) || i >= lines.length - tail) console.log(text);
  seen.add(text);
  prev = i;
}
if (picked.length > shown.length) console.log(`  (${picked.length - shown.length} more matching lines in the log)`);
process.exit(code);
