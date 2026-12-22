#!/usr/bin/env node
// Zeus trim hook (T0): PostToolUse for Bash. Folds repeated lines in long command output before the model reads it.
// Lines that differ only in numbers, ids and times share a shape. For a shape seen 8 or more times it keeps
// the first 2 lines and the last one, and counts the rest. Everything else stays as it was, in order.
// The full output goes to .zeus/logs/ (or the temp folder), and the last line says where.
// Output under 4,000 characters, or that would shrink by less than 30%, is left alone. ZEUS_TRIM=off turns it off.
// Any error leaves the output unchanged. No dependencies.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const MIN_CHARS = 4000, MIN_REPEAT = 8, MIN_LINE = 40, MIN_SAVED = 0.3;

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

if (process.argv[1] && process.argv[1].endsWith('trim-hook.mjs')) {
  try {
    const event = JSON.parse(readFileSync(0, 'utf8'));
    const response = event.tool_response;
    const text = response && response.stdout;
    if (process.env.ZEUS_TRIM !== 'off' && typeof text === 'string' && text.length >= MIN_CHARS) {
      const short = fold(text);
      if (short.length <= text.length * (1 - MIN_SAVED)) {
        const cwd = event.cwd || '.';
        const dir = existsSync(join(cwd, '.zeus')) ? join(cwd, '.zeus', 'logs') : join(tmpdir(), 'zeus-logs');
        mkdirSync(dir, { recursive: true });
        const file = join(dir, `out-${String(event.tool_use_id || Date.now()).slice(-8)}.log`);
        writeFileSync(file, text);
        const stdout = `${short}\n[zeus folded repeated lines: ${text.split('\n').length} lines in full at ${file}]`;
        console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', updatedToolOutput: { ...response, stdout } } }));
      }
    }
  } catch { /* leave the output unchanged */ }
}
