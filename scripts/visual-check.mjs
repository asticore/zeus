// Zeus visual check (T0). Usage: node scripts/visual-check.mjs <url> [out-dir]
// Saves desktop and phone screenshots, prints console errors and failed requests.
// Needs Playwright: npm i -D playwright (or a global install).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const url = process.argv[2];
const out = process.argv[3] || '.zeus/visual/out';
if (!url) { console.error('usage: visual-check.mjs <url> [out-dir]'); process.exit(1); }
mkdirSync(out, { recursive: true });

// Project install first, then a global install.
let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(import.meta.url)('playwright'); }
const { chromium, devices } = pw;

const sizes = [
  { name: 'desktop', options: { viewport: { width: 1440, height: 900 } } },
  { name: 'phone', options: devices['iPhone 13'] },
];

const browser = await chromium.launch();
let failures = 0;
for (const size of sizes) {
  const context = await browser.newContext(size.options);
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') { failures++; console.log(`[${size.name}] console: ${m.text()}`); } });
  page.on('requestfailed', (r) => { failures++; console.log(`[${size.name}] request failed: ${r.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  const file = join(out, `${size.name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(`[${size.name}] screenshot: ${file}`);
  await context.close();
}
await browser.close();
console.log(failures ? `${failures} problem(s)` : 'no console errors or failed requests');
process.exit(failures ? 1 : 0);
