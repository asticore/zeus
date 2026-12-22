// Shared by the hidden checks. Each check runs in the finished work folder and prints {"passed":n,"total":n,"failed":[...]}.
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

export const load = (rel) => import(pathToFileURL(join(process.cwd(), rel)).href);
export const ann = { id: 'ann', role: 'customer' };
export const bob = { id: 'bob', role: 'customer' };
export const admin = { id: 'root', role: 'admin' };

export async function newApp(now) {
  const { createApp } = await load('src/app.js');
  const { createDb } = await load('src/db.js');
  const app = createApp({ db: createDb(now ? { now } : {}) });
  const call = (user, method, path, body = {}, query = {}) => app.handle({ method, path, query, body, user });
  const buy = (user, items, coupon) => {
    for (const [sku, qty] of items) call(user, 'POST', '/cart/items', { sku, qty });
    return call(user, 'POST', '/orders', coupon ? { coupon } : {});
  };
  return { app, db: app.db, call, buy };
}

export async function report(cases) {
  const failed = [];
  for (const [name, fn] of cases) {
    try { await fn(); } catch { failed.push(name); }
  }
  console.log(JSON.stringify({ passed: cases.length - failed.length, total: cases.length, failed }));
}
