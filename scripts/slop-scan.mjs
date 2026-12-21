#!/usr/bin/env node
// zeus-slop-ignore-file
// Zeus slop scanner (T0). Flags AI slop patterns in code, UI and prose. No dependencies.
// Usage:
//   node slop-scan.mjs                 scan lines added since HEAD, plus untracked files
//   node slop-scan.mjs --base main     scan lines added since a ref
//   node slop-scan.mjs <paths...>      scan whole files or folders
//   --warn-only                        always exit 0
// Output: path:line  fail|warn  ID  message. Exit 1 on any fail finding.
// Rule ids match skills/slop/{code,ui,prose}.md. A line containing "zeus-slop-ignore" is skipped.
// A file with "zeus-slop-ignore-file" in its first 10 lines is skipped.
// console.log is not flagged in CLI scripts (shebang, or under scripts/, bin/, cli/, bench/).
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';

const CODE = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py', '.go', '.rb', '.java', '.kt', '.rs', '.php', '.cs', '.swift', '.vue', '.svelte', '.sh']);
const UI = new Set(['.html', '.htm', '.css', '.scss', '.sass', '.less', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const PROSE = new Set(['.md', '.mdx', '.txt', '.rst']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', 'vendor', '.next', '.venv', 'venv', '__pycache__', '.zeus']);

// [id, level, regex, message]. Each regex runs on one line.
const codeRules = [
  ['C1', 'warn', /^\s*(\/\/|#)\s*(this (function|method|class|code)\b|(function|method) (to|that)\b|import(s|ing)? (the )?\w+$|initiali[sz]e (the )?\w+$|increment\b|loop (through|over)\b|(return|get|set)s? the \w+$|create(s)? an? (new )?\w+$)/i, 'comment repeats the code'],
  ['C2', 'fail', /\b(TODO|FIXME|XXX)\b.*\b(implement|add (logic|code)|finish|later)\b|your (code|logic|implementation) here|\.\.\.\s*(rest|remaining|existing) (of )?(the )?(code|logic|implementation)|\bnot (yet )?implemented\b/i, 'placeholder left in'],
  ['C3', 'fail', /catch\s*(\([^)]*\))?\s*\{\s*\}|except(\s+[\w.]+(\s+as\s+\w+)?)?\s*:\s*pass\b|\.catch\(\s*\(\s*\)\s*=>\s*\{?\s*\}?\s*\)/, 'error swallowed'],
  ['C7', 'warn', /\bconsole\.(log|debug)\(|^\s*debugger;?\s*$|^\s*(breakpoint|pdb\.set_trace)\(\)/, 'debug leftover'],
  ['C8', 'warn', /\b(const|let|var|def|function|func)\s+(data|result|temp|tmp|info|foo|bar|stuff|thing|handleStuff|processData|doStuff|myFunction)\d*\b/, 'generic name'],
  ['C11', 'fail', /\b(it|test|describe)\.only\(|\b(xit|xdescribe|xtest)\(|\b(it|test|describe)\.skip\(|@pytest\.mark\.skip\b|expect\(true\)\.toBe\(true\)|assert True\b/, 'weak or disabled test'],
  ['C12', 'warn', /@ts-ignore|@ts-nocheck|:\s*any\b(?!\s*\/\/)|\bas any\b|\bas unknown as\b|#\s*type:\s*ignore(?!.*#)|eslint-disable(?!.*--)/, 'type escape hatch without a reason'],
  ['C14', 'warn', /(console\.\w+|print|log(ger)?\.\w+)\(.*[\u{1F300}-\u{1FAFF}\u{2705}\u{274C}\u{1F680}]/u, 'emoji in log'],
];

const uiRules = [
  ['U1', 'fail', /gradient\([^)]*#(6366f1|818cf8|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|c084fc|d946ef|ec4899|f472b6)\b|\bfrom-(indigo|violet|purple|fuchsia)-\d{3}\b.*\bto-(pink|purple|fuchsia|violet|rose)-\d{3}\b/i, 'default AI gradient'],
  ['U1', 'warn', /bg-clip-text.*text-transparent|text-transparent.*bg-clip-text|background-clip:\s*text/, 'gradient text'],
  ['U3', 'fail', /<(h[1-6]|button|a|li|nav|span|p|label)\b[^>]*>[^<]*\p{Extended_Pictographic}/u, 'emoji used as icon or decoration'],
  ['U5', 'warn', /backdrop-(filter|blur)|backdrop-blur-|glassmorphism/, 'glass effect'],
  ['U6', 'fail', /lorem ipsum|\bJohn Doe\b|\bJane Doe\b|\bAcme( Corp| Inc)?\b|\b\d{1,3}(,\d{3})+\+ (happy |satisfied )?(users|customers|clients)\b/i, 'fake content'],
  ['U9', 'fail', /<div\b[^>]*\bonClick=|<img\b(?![^>]*\balt=)[^>]*>/, 'not accessible (div button or img without alt)'],
  ['U9', 'warn', /outline:\s*(none|0)\b|\boutline-none\b(?!.*focus-visible)/, 'focus outline removed'],
  ['U11', 'fail', /\b(unlock (the|your)|supercharge|revolutioni[sz]e|seamless(ly)?|elevate your|empower(s|ing)? (you|your)|next-level|game-chang\w+|cutting-edge)\b/i, 'hype copy'],
];

const proseWords = 'delve|delves|delving|tapestry|testament|realm|leverage|leverages|leveraging|utilize|utilizes|utilizing|robust|seamless|seamlessly|cutting-edge|game-changer|game-changing|unlock|unlocks|empower|empowers|elevate|elevates|embark|crucial|pivotal|vibrant|meticulous|meticulously|intricate|foster|fosters|underscore|underscores|showcase|showcases|boasts|holistic|synergy';
const proseRules = [
  ['P1', 'fail', new RegExp(`\\b(${proseWords})\\b`, 'i'), 'AI vocabulary'],
  ['P2', 'fail', /it'?s worth noting|it is (important|worth) (to note|noting)|in today'?s (fast-paced|digital|ever-changing)|plays? an? (crucial|pivotal|vital|key) role|a testament to|not only\b.*\bbut also\b/i, 'stock phrase'],
  ['P3', 'fail', /^\W*(great question|certainly!|absolutely!|let'?s dive in|in conclusion|i hope this helps|feel free to reach out)/i, 'filler opener or closer'],
  ['P4', 'warn', /\u2014/, 'em dash'],
  ['P5', 'warn', /\b(may|might|could) (potentially|possibly)\b|\bseems to suggest\b/i, 'stacked hedge'],
  ['P6', 'warn', /\b(industry-leading|world-class|best-in-class|state-of-the-art)\b|\bexperts (say|agree)\b/i, 'puffery'],
  ['P7', 'warn', /^\s*[-*]\s*\p{Extended_Pictographic}/u, 'emoji bullet'],
  ['P9', 'warn', /,\s*(highlighting|underscoring|showcasing|emphasizing|reflecting|ensuring) (the|its|their|a|how)\b/i, 'empty -ing tail'],
];

function rulesFor(file) {
  const ext = extname(file).toLowerCase();
  const out = [];
  if (CODE.has(ext)) out.push(...codeRules);
  if (UI.has(ext)) out.push(...uiRules);
  if (PROSE.has(ext)) out.push(...proseRules);
  // Comments in code are prose too: check only the obvious AI words there.
  if (CODE.has(ext)) out.push(['P1', 'warn', new RegExp(`(//|#|/\\*|\\*).*\\b(${proseWords})\\b`, 'i'), 'AI vocabulary in comment']);
  return out;
}

function walk(path, acc) {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) if (!SKIP_DIRS.has(name)) walk(join(path, name), acc);
  } else if (rulesFor(path).length) acc.push(path);
  return acc;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

// Map of file -> Set of added line numbers (null = whole file).
function targetsFromDiff(base) {
  const targets = new Map();
  const diff = git(['diff', '-U0', '--no-color', base, '--']);
  let file = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.slice(4) === '/dev/null' ? null : line.slice(6);
      if (file && !targets.has(file)) targets.set(file, new Set());
    } else if (file && line.startsWith('@@')) {
      const m = /\+(\d+)(?:,(\d+))?/.exec(line);
      const start = Number(m[1]);
      const count = m[2] === undefined ? 1 : Number(m[2]);
      for (let i = 0; i < count; i++) targets.get(file).add(start + i);
    }
  }
  for (const f of git(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)) targets.set(f, null);
  return targets;
}

const args = process.argv.slice(2);
const warnOnly = args.includes('--warn-only');
const baseIdx = args.indexOf('--base');
const base = baseIdx >= 0 ? args[baseIdx + 1] : 'HEAD';
const paths = args.filter((a, i) => !a.startsWith('--') && (baseIdx < 0 || i !== baseIdx + 1));

let targets;
if (paths.length) {
  targets = new Map();
  for (const p of paths) for (const f of walk(p, [])) targets.set(f, null);
} else {
  try { targets = targetsFromDiff(base); } catch (e) { console.error(`slop-scan: git diff failed: ${e.message.split('\n')[0]}`); process.exit(2); }
}

let fails = 0, warns = 0;
for (const [file, lines] of targets) {
  const rules = rulesFor(file);
  if (!rules.length || !existsSync(file) || statSync(file).isDirectory()) continue;
  const text = readFileSync(file, 'utf8').split('\n');
  if (text.slice(0, 10).some((l) => l.includes('zeus-slop-ignore-file'))) continue;
  const isProse = PROSE.has(extname(file).toLowerCase());
  const isCli = text[0].startsWith('#!') || /(^|\/)(scripts|bin|cli|bench)\//.test(file);
  let inFence = false;
  text.forEach((line, i) => {
    const n = i + 1;
    if (isProse && /^\s*(```|~~~)/.test(line)) { inFence = !inFence; return; }
    if (lines && !lines.has(n)) return;
    if (line.includes('zeus-slop-ignore')) return;
    // Code inside markdown fences and inline code spans is payload, not prose.
    const subject = isProse ? (inFence ? null : line.replace(/`[^`]*`/g, '``')) : line;
    if (subject === null) return;
    const seen = new Set();
    for (const [id, level, re, msg] of rules) {
      if (seen.has(id) || (isCli && id === 'C7') || !re.test(subject)) continue;
      seen.add(id);
      level === 'fail' ? fails++ : warns++;
      console.log(`${file}:${n}  ${level}  ${id}  ${msg}: ${line.trim().slice(0, 90)}`);
    }
    // C3 across two lines: Python "except ...:" followed by a bare "pass".
    if (!seen.has('C3') && /^\s*except\b.*:\s*$/.test(line) && /^\s*pass\s*$/.test(text[i + 1] || '') && rules.includes(codeRules[2])) {
      fails++;
      console.log(`${file}:${n}  fail  C3  error swallowed: ${line.trim()} pass`);
    }
  });
}

console.log(`slop: ${fails} fail, ${warns} warn`);
process.exit(fails && !warnOnly ? 1 : 0);
