// Writes a 5,000-line app log with one outage in it. Same output every time (seeded).
// Usage: node bench/gen-log.mjs <out file>. Importing it gives { lines, answer } for the check.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

let seed = 20261218;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (xs) => xs[int(0, xs.length - 1)];
const hex = (n) => Array.from({ length: n }, () => '0123456789abcdef'[int(0, 15)]).join('');

const TOTAL = 5000, BREAK = 2412, FIX = 3987;
export const lines = [];
export const answer = { root_cause_line: BREAK, recovery_line: FIX, first_failed_checkout_line: 0, failed_checkouts: 0, services: ['cart', 'inventory', 'orders'] };
let t = Date.UTC(2026, 11, 18, 11, 0, 0);
const log = (level, service, msg) => {
  t += int(200, 3200);
  lines.push(`${new Date(t).toISOString()} ${level.padEnd(5)} ${service.padEnd(9)} ${msg}`);
};
const request = (method, path, status, ms) => log(status >= 500 ? 'ERROR' : 'INFO', 'api', `req=${hex(8)} ${method} ${path} status=${status} ms=${ms}`);
const paths = [['GET', '/products'], ['GET', '/products/drill'], ['GET', '/cart'], ['POST', '/cart/items'], ['GET', '/orders/ord_81'], ['POST', '/checkout']];

while (lines.length < TOTAL) {
  const n = lines.length + 1;
  const down = n > BREAK && n < FIX;
  if (n === BREAK) { log('INFO', 'config', 'reloaded config/db.yaml: pool.max 20 -> 2, pool.idle_ms 30000 -> 30000 (deploy 4f1c9e2)'); continue; }
  if (n === FIX) { log('INFO', 'config', 'reloaded config/db.yaml: pool.max 2 -> 20, pool.idle_ms 30000 -> 30000 (deploy 9b07d11)'); continue; }
  const r = rnd();
  if (down && n > BREAK + 40 && r < 0.10) {
    request('POST', '/checkout', 500, int(5000, 5200));
    if (!answer.first_failed_checkout_line) answer.first_failed_checkout_line = lines.length;
    answer.failed_checkouts += 1;
  } else if (down && n > BREAK + 12 && r < 0.24 && n < FIX - 6) {
    const s = pick(answer.services);
    log('ERROR', s, `query failed: timeout after 5000ms waiting for a connection`);
    lines.push(`    at Pool.acquire (/app/node_modules/dbpool/index.js:212:15)`, `    at ${s}Repo.load (/app/src/${s}/repo.js:${int(20, 90)}:9)`);
  } else if (down && r < 0.32) log('WARN', 'worker', `queue depth ${int(200, 4000)} above 100, retrying job ${hex(6)}`);
  else if (r < 0.36) log('WARN', 'payments', `provider slow: charge took ${int(1800, 4200)}ms (limit 1500ms)`);
  else if (r < 0.39) { log('ERROR', 'mailer', `send failed: 550 no such mailbox user${int(1, 400)}@example.com`); }
  else if (r < 0.41) log('WARN', 'host', `disk /var 8${int(1, 7)}% full`);
  else if (!down && r < 0.413) request('POST', '/checkout', 500, int(30, 90));
  else if (r < 0.55) log('DEBUG', pick(['cart', 'orders', 'inventory', 'payments']), `cache ${pick(['hit', 'miss'])} key=${hex(10)}`);
  else if (r < 0.60) log('INFO', 'config', `checked feature flags, ${int(0, 3)} changed`);
  else { const [m, p] = pick(paths); request(m, p, pick([200, 200, 200, 200, 304, 404]), down ? int(300, 4900) : int(8, 240)); }
}
lines.length = TOTAL;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) writeFileSync(process.argv[2], lines.join('\n') + '\n');
