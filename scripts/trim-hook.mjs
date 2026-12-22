#!/usr/bin/env node
// Zeus trim hook (T0): PostToolUse for Bash and Read. Shrinks noisy output before the model reads it.
//   1. Test runs: passing tests are counted, not listed. Failures and summaries stay.
//   2. Big JSON lists: the first 3 and last 1 items of any list over 20, the rest counted.
//   3. Repeated lines: lines that differ only in numbers, ids and times share a shape. For a shape seen 8 or
//      more times it keeps the first 2 lines and the last one, and counts the rest.
// Source code is never shortened: a Read is touched only for data files (.log .json .jsonl .csv .tsv .out),
// and not when the model asked for a range. The full text stays on disk and the note says where.
// Output under the size limit, or that would shrink by less than 30%, is left alone. ZEUS_TRIM=off turns it off.
// Any error leaves the output unchanged. No dependencies.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const MIN_CHARS = 4000, MIN_TEST_CHARS = 1500, MIN_PASSES = 8, MIN_LIST = 20, MIN_REPEAT = 8, MIN_LINE = 40, MIN_SAVED = 0.3;

const shape = (line) => line.replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{6,}\b/gi, '#').replace(/\d+/g, '#');

export function fold(text) {
  const lines = text.split('\n');
  const shapes = lines.map((l) => (l.length >= MIN_LINE ? shape(l) : null));
  const count = new Map(), last = new Map(), seen = new Map();
  shapes.forEach((s, i) => { if (s) { count.set(s, (count.get(s) || 0) + 1); last.set(s, i); } });
  const out = [];
  lines.forEach((line, i) => {
    const s = shapes[i];
    if (!s || count.get(s) < MIN_REPEAT) { out.push(line); return; }
    const n = (seen.get(s) || 0) + 1;
    seen.set(s, n);
    if (n <= 2) out.push(line);
    else if (i === last.get(s)) out.push(`[+${count.get(s) - 3} lines like the next one]`, line);
  });
  return out.join('\n');
}

// Passing test lines: TAP "ok 1 - x", node "✔ x", pytest "x PASSED", jest "✓ x".
const PASS = /^\s*(ok \d+\b(?!.*# (todo|skip))|[✔✓] |\S+::\S+ PASSED\b)/i;

export function foldTests(text) {
  const lines = text.split('\n');
  if (lines.filter((l) => PASS.test(l)).length < MIN_PASSES) return text;
  const out = [];
  let hidden = 0;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*# Subtest: /.test(lines[i]) && PASS.test(lines[i + 1] || '')) continue;
    if (!PASS.test(lines[i])) { out.push(lines[i]); continue; }
    hidden++;
    // TAP puts a "---" ... "..." detail block under each result.
    if (/^\s*---\s*$/.test(lines[i + 1] || '')) {
      while (++i < lines.length && !/^\s*\.\.\.\s*$/.test(lines[i]));
    }
  }
  out.push(`[zeus hid ${hidden} passing test lines]`);
  return out.join('\n');
}

export function foldJson(text) {
  if (!/^\s*[[{]/.test(text)) return text;
  let data;
  try { data = JSON.parse(text); } catch { return text; }
  const cut = (v) => {
    if (Array.isArray(v)) {
      const items = v.length > MIN_LIST ? [...v.slice(0, 3), `[zeus: ${v.length - 4} more items]`, v.at(-1)] : v;
      return items.map(cut);
    }
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cut(x)]));
    return v;
  };
  return JSON.stringify(cut(data));
}

// Returns the shorter text, or null to leave the output alone.
export function shrink(text) {
  let short = text;
  if (text.length >= MIN_TEST_CHARS) short = foldTests(short);
  if (text.length >= MIN_CHARS) {
    const json = foldJson(short);
    short = json !== short && json.length < short.length ? json : fold(short);
  }
  return short.length <= text.length * (1 - MIN_SAVED) ? short : null;
}

const DATA_FILE = /\.(log|jsonl?|csv|tsv|out)$/i;

function main() {
  const event = JSON.parse(readFileSync(0, 'utf8'));
  const response = event.tool_response;
  if (process.env.ZEUS_TRIM === 'off' || !response) return;
  const emit = (updatedToolOutput) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', updatedToolOutput } }));

  if (event.tool_name === 'Read') {
    const { file_path: path = '', offset, limit } = event.tool_input || {};
    const content = response.file && response.file.content;
    if (offset || limit || !DATA_FILE.test(path) || typeof content !== 'string') return;
    const short = shrink(content);
    if (short === null) return;
    const note = `[zeus shortened this view of ${path}: line numbers above do not match the file. Grep it, or Read with offset and limit]`;
    const text = `${short}\n${note}`;
    emit({ ...response, file: { ...response.file, content: text, numLines: text.split('\n').length } });
    return;
  }

  const text = response.stdout;
  if (typeof text !== 'string') return;
  const short = shrink(text);
  if (short === null) return;
  const cwd = event.cwd || '.';
  const dir = existsSync(join(cwd, '.zeus')) ? join(cwd, '.zeus', 'logs') : join(tmpdir(), 'zeus-logs');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `out-${String(event.tool_use_id || Date.now()).slice(-8)}.log`);
  writeFileSync(file, text);
  emit({ ...response, stdout: `${short}\n[zeus shortened this output: all ${text.split('\n').length} lines are in ${file}]` });
}

if (process.argv[1] && process.argv[1].endsWith('trim-hook.mjs')) {
  try { main(); } catch { /* leave the output unchanged */ }
}
