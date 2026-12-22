#!/usr/bin/env node
// Zeus YouTube reader (T0): find videos and read their captions without loading a whole transcript into context.
// Usage: node youtube.mjs search "<query>" [--n 5]
//        node youtube.mjs <url|video id> [--grep <regex>] [--lang en] [--max 4000]
//        node youtube.mjs --vtt <file.vtt> [--grep <regex>] [--max 4000]
//   Transcripts are saved to .zeus/logs/youtube-<id>.txt, one "[m:ss] text" line per 30 seconds.
//   With --grep, prints only matching lines. Without it, prints the first --max characters.
// Needs yt-dlp on the PATH, except with --vtt. No npm dependencies.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const BLOCK_SECONDS = 30;
const die = (msg, code = 1) => { throw Object.assign(new Error(msg), { code }); };
process.on('uncaughtException', (e) => { console.error(e.message); process.exit(Number.isInteger(e.code) ? e.code : 1); });
const USAGE = 'usage: youtube.mjs search "<query>" [--n 5] | <url|id> [--grep regex] [--lang en] [--max 4000] | --vtt <file>';

const opts = { n: '5', lang: 'en', max: '4000', grep: null, vtt: null };
const words = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const name = argv[i].startsWith('--') ? argv[i].slice(2) : null;
  if (name === null) words.push(argv[i]);
  else if (name in opts && i + 1 < argv.length) opts[name] = argv[++i];
  else die(USAGE, 2);
}
const count = Number(opts.n);
const max = Number(opts.max);
if (!Number.isInteger(count) || count < 1 || !Number.isInteger(max) || max < 1) die(USAGE, 2);
if (!/^[A-Za-z-]+$/.test(opts.lang)) die(USAGE, 2);

function ytdlp(args) {
  const r = spawnSync('yt-dlp', ['--ignore-config', '--no-warnings', ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error?.code === 'ENOENT') die('yt-dlp not found. Install: pipx install yt-dlp (or brew, winget).', 3);
  if (/confirm you(.| a)re not a bot/.test(r.stderr || '')) die('YouTube refuses this machine (bot check, common on cloud servers). Run it on your own computer, or use web sources.', 4);
  if (r.error || r.status !== 0) die(`yt-dlp failed: ${(r.stderr || String(r.error)).trim().split('\n').pop()}`);
  return r.stdout;
}

const clock = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  const sec = String(Math.floor(s % 60)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

function videoId(input) {
  if (/^[\w-]{11}$/.test(input)) return input;
  let url;
  try { url = new URL(input); } catch { return null; }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  const id = host === 'youtu.be' ? url.pathname.slice(1)
    : host === 'youtube.com' ? url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]
      : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

// Auto captions repeat each line as it scrolls: keep a line only when it differs from the one before.
function vttToLines(vtt) {
  const blocks = [];
  let start = 0;
  let last = '';
  for (const raw of vtt.split(/\r?\n/)) {
    const cue = raw.match(/^(?:(\d+):)?(\d{2}):(\d{2})\.\d{3} -->/);
    if (cue) { start = Number(cue[1] || 0) * 3600 + Number(cue[2]) * 60 + Number(cue[3]); continue; }
    if (/^(WEBVTT|Kind:|Language:|NOTE|STYLE)/.test(raw)) continue;
    const text = raw.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    if (!text || text === last) continue;
    last = text;
    const block = blocks.at(-1);
    if (block && start - block.start < BLOCK_SECONDS) block.text += ` ${text}`;
    else blocks.push({ start, text });
  }
  return blocks.map((b) => `[${clock(b.start)}] ${b.text}`);
}

function search(query) {
  const rows = ytdlp(['--flat-playlist', '--dump-json', '--', `ytsearch${count}:${query}`]).split('\n').filter(Boolean);
  for (const row of rows) {
    const v = JSON.parse(row);
    const date = v.timestamp ? new Date(v.timestamp * 1000).toISOString().slice(0, 10) : 'undated';
    console.log([date, clock(v.duration || 0), `${v.view_count ?? '?'} views`, v.channel, v.title, `https://youtu.be/${v.id}`].join(' | '));
  }
  if (!rows.length) console.log('no match');
}

function captions(id) {
  const dir = mkdtempSync(join(tmpdir(), 'zeus-youtube-'));
  try {
    ytdlp(['--skip-download', '--write-subs', '--write-auto-subs', '--sub-format', 'vtt', '--sub-langs', opts.lang,
      '-o', join(dir, '%(id)s.%(ext)s'), '--', `https://www.youtube.com/watch?v=${id}`]);
    const file = readdirSync(dir).find((f) => f.endsWith('.vtt'));
    if (!file) die(`no ${opts.lang} captions for ${id}`);
    return readFileSync(join(dir, file), 'utf8');
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function show(id, vtt) {
  const lines = vttToLines(vtt);
  if (!lines.length) die(`empty captions for ${id}`);
  mkdirSync('.zeus/logs', { recursive: true });
  const path = `.zeus/logs/youtube-${id}.txt`;
  writeFileSync(path, `${lines.join('\n')}\n`);
  let shown = lines;
  if (opts.grep) {
    const re = new RegExp(opts.grep, 'i');
    shown = lines.filter((l) => re.test(l));
  }
  const text = shown.join('\n');
  console.log(`${id}: ${lines.length} lines saved to ${path}${opts.grep ? `, ${shown.length} match` : ''}`);
  if (text) console.log(text.length > max ? `${text.slice(0, max)}\n(cut at ${max} characters: grep ${path} for more)` : text);
}

if (opts.vtt) show(basename(opts.vtt).replace(/\..*$/, ''), readFileSync(opts.vtt, 'utf8'));
else if (words[0] === 'search' && words[1]) search(words.slice(1).join(' '));
else if (words.length === 1) {
  const id = videoId(words[0]);
  if (!id) die(`not a YouTube link or video id: ${words[0]}`, 2);
  show(id, captions(id));
} else die(USAGE, 2);
