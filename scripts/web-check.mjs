#!/usr/bin/env node
// Zeus web check (T0). Usage: node scripts/web-check.mjs <url> [--desktop-only|--phone-only]
// Checks a page against Google's guidance (see skills/web/SKILL.md):
//   lab LCP and CLS, long tasks (INP risk), status, HTTPS, title, description, lang, viewport,
//   canonical, noindex, h1, image alt and size, link text, JSON-LD, small tap targets, console errors.
// Runs axe-core too when the project has it installed.
// Output: [size] fail|warn|ok  check  detail. Exit 1 on any fail.
// Needs Playwright: npm i -D playwright (or a global install).
import { createRequire } from 'node:module';

const url = process.argv[2];
if (!url || url.startsWith('--')) { console.error('usage: web-check.mjs <url> [--desktop-only|--phone-only]'); process.exit(1); }
const flags = new Set(process.argv.slice(3));

const require = createRequire(`${process.cwd()}/`);
let pw;
try { pw = require('playwright'); } catch { pw = await import('playwright'); }
const { chromium, devices } = pw;

let axeSource = null;
try { axeSource = require('axe-core').source; } catch { /* optional */ }

// Same thresholds as web.dev. Lab values only.
const LCP_GOOD = 2500, LCP_POOR = 4000, CLS_GOOD = 0.1, CLS_POOR = 0.25, LONG_TASK_WARN = 200;

const sizes = [
  { name: 'phone', options: devices['Pixel 7'] },
  { name: 'desktop', options: { viewport: { width: 1440, height: 900 } } },
].filter((s) => !(flags.has('--desktop-only') && s.name === 'phone') && !(flags.has('--phone-only') && s.name === 'desktop'));

// Collected in the page from the first byte.
const observe = () => {
  window.__zeus = { lcp: 0, cls: 0, longTasks: 0, longTaskTotal: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__zeus.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__zeus.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__zeus.longTasks++; window.__zeus.longTaskTotal += e.duration - 50; } }).observe({ type: 'longtask', buffered: true });
};

// Runs in the page after load. Returns plain data.
const audit = (phone) => {
  const $$ = (s) => [...document.querySelectorAll(s)];
  const meta = (n) => document.querySelector(`meta[name="${n}"]`)?.getAttribute('content') ?? null;
  const vague = /^(click here|here|read more|more|learn more|link|this)$/i;
  const jsonLd = $$('script[type="application/ld+json"]').map((s) => { try { JSON.parse(s.textContent); return true; } catch { return false; } });
  const imgs = $$('img');
  const small = phone ? $$('a[href], button, input, select, textarea, [role="button"]').filter((el) => {
    const r = el.getBoundingClientRect();
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li');
    return r.width > 0 && r.height > 0 && !inline && (r.width < 24 || r.height < 24);
  }).length : 0;
  return {
    title: document.title.trim(),
    description: meta('description'),
    robots: meta('robots'),
    viewport: meta('viewport'),
    lang: document.documentElement.getAttribute('lang'),
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
    h1: $$('h1').length,
    imgNoAlt: imgs.filter((i) => !i.hasAttribute('alt')).length,
    imgNoSize: imgs.filter((i) => !(i.getAttribute('width') && i.getAttribute('height')) && getComputedStyle(i).aspectRatio === 'auto').length,
    lazyLcpRisk: imgs.filter((i) => i.loading === 'lazy' && i.getBoundingClientRect().top < innerHeight).length,
    vagueLinks: $$('a').filter((a) => vague.test(a.textContent.trim()) && !a.getAttribute('aria-label')).length,
    jsonLdBad: jsonLd.filter((ok) => !ok).length,
    jsonLd: jsonLd.length,
    smallTargets: small,
    textLen: document.body?.innerText.trim().length ?? 0,
  };
};

const browser = await chromium.launch();
let fails = 0;
const say = (size, level, check, detail) => {
  if (level === 'fail') fails++;
  console.log(`[${size}] ${level.padEnd(4)}  ${check.padEnd(12)} ${detail}`);
};

for (const size of sizes) {
  const context = await browser.newContext(size.options);
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(observe);
  const res = await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const n = size.name;

  const status = res?.status() ?? 0;
  say(n, status === 200 ? 'ok' : 'fail', 'status', String(status));
  const u = new URL(page.url());
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) || u.protocol === 'file:';
  if (!local) say(n, u.protocol === 'https:' ? 'ok' : 'fail', 'https', u.protocol);

  const v = await page.evaluate(() => window.__zeus);
  const lcpLevel = v.lcp === 0 ? 'warn' : v.lcp <= LCP_GOOD ? 'ok' : v.lcp <= LCP_POOR ? 'warn' : 'fail';
  say(n, lcpLevel, 'LCP', v.lcp ? `${(v.lcp / 1000).toFixed(2)} s (good <= 2.5 s, lab)` : 'not measured');
  say(n, v.cls <= CLS_GOOD ? 'ok' : v.cls <= CLS_POOR ? 'warn' : 'fail', 'CLS', `${v.cls.toFixed(3)} (good <= 0.1, lab)`);
  say(n, v.longTaskTotal <= LONG_TASK_WARN ? 'ok' : 'warn', 'long tasks', `${v.longTasks} tasks, ${Math.round(v.longTaskTotal)} ms blocking (INP risk over ${LONG_TASK_WARN} ms)`);

  const a = await page.evaluate(audit, n === 'phone');
  say(n, a.title ? (a.title.length <= 65 ? 'ok' : 'warn') : 'fail', 'title', a.title ? `${a.title.length} chars` : 'missing');
  say(n, a.description ? 'ok' : 'warn', 'description', a.description ? `${a.description.length} chars` : 'missing meta description');
  say(n, a.lang ? 'ok' : 'fail', 'lang', a.lang || 'missing <html lang>');
  say(n, a.viewport && /width=device-width/.test(a.viewport) ? 'ok' : 'fail', 'viewport', a.viewport || 'missing');
  say(n, a.canonical ? 'ok' : 'warn', 'canonical', a.canonical || 'missing rel=canonical');
  if (a.robots && /noindex/i.test(a.robots)) say(n, 'warn', 'robots', `noindex set: ${a.robots}`);
  say(n, a.h1 >= 1 ? 'ok' : 'warn', 'h1', `${a.h1}`);
  say(n, a.imgNoAlt ? 'fail' : 'ok', 'img alt', `${a.imgNoAlt} without alt`);
  say(n, a.imgNoSize ? 'warn' : 'ok', 'img size', `${a.imgNoSize} without width/height (CLS risk)`);
  if (a.lazyLcpRisk) say(n, 'warn', 'lazy image', `${a.lazyLcpRisk} above the fold with loading=lazy (LCP risk)`);
  say(n, a.vagueLinks ? 'warn' : 'ok', 'link text', `${a.vagueLinks} vague ("click here", "read more")`);
  if (a.jsonLd) say(n, a.jsonLdBad ? 'fail' : 'ok', 'json-ld', `${a.jsonLd} blocks, ${a.jsonLdBad} do not parse`);
  if (n === 'phone') say(n, a.smallTargets ? 'warn' : 'ok', 'tap targets', `${a.smallTargets} under 24x24 px`);
  if (a.textLen < 200) say(n, 'warn', 'content', `${a.textLen} chars of visible text`);
  say(n, errors.length ? 'fail' : 'ok', 'console', errors.length ? errors.slice(0, 3).join(' | ') : 'no errors');

  if (axeSource) {
    await page.addScriptTag({ content: axeSource });
    const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] })).violations.map((x) => `${x.impact}:${x.id}`));
    const serious = r.filter((x) => /^(serious|critical)/.test(x));
    say(n, serious.length ? 'fail' : r.length ? 'warn' : 'ok', 'axe', r.length ? r.slice(0, 6).join(', ') : 'no violations');
  } else if (n === 'phone') {
    say(n, 'warn', 'axe', 'not run: npm i -D axe-core for a full accessibility check');
  }
  await context.close();
}
await browser.close();
console.log(`web: ${fails} fail`);
process.exit(fails ? 1 : 0);
